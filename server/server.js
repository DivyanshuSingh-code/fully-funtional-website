"use strict";
const express = require("express");
const crypto = require("crypto");
const path = require("path");
const db = require("./db");
const sec = require("./lib/security");
const pw = require("./lib/passwords");
const payments = require("./lib/payments");

const IS_PROD = sec.IS_PROD;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1"; // loopback only unless you opt in
const MAX_SESSIONS_PER_USER = 5;
const paymentCfg = payments.getPaymentConfig();

// PRICES ARE PLACEHOLDERS: change `price` (in rupees) to your real prices before going live.
// lessonContent is what a buyer sees after paying. Replace it with a download/access link when ready.
const COURSES = new Map([
  [
    "mock-tests",
    {
      id: "mock-tests",
      title: "Full mock test series",
      description: "Timed tests that match the real exam pattern.",
      price: 499,
      lessonContent: "Your purchase is confirmed. Our admin will send your access link on WhatsApp (+91 95278 40966) shortly. Send your registered email and the order confirmation if you do not hear back within a few hours."
    }
  ],
  [
    "question-bank",
    {
      id: "question-bank",
      title: "Chapter-wise question bank",
      description: "Thousands of questions sorted by chapter.",
      price: 399,
      lessonContent: "Your purchase is confirmed. Our admin will send your access link on WhatsApp (+91 95278 40966) shortly. Send your registered email and the order confirmation if you do not hear back within a few hours."
    }
  ],
  [
    "rank-booster",
    {
      id: "rank-booster",
      title: "Rank booster crash course",
      description: "Focused plan for the final weeks before the exam.",
      price: 799,
      lessonContent: "Your purchase is confirmed. Our admin will send your access link on WhatsApp (+91 95278 40966) shortly. Send your registered email and the order confirmation if you do not hear back within a few hours."
    }
  ]
]);

// Map lookup only: "constructor", "__proto__" etc. can never resolve to a course.
function getCourse(id) {
  return typeof id === "string" ? COURSES.get(id) || null : null;
}

/* ---------- limiters ---------- */
const apiLimiter = new sec.RateLimiter({ windowMs: 60 * 1000, max: 300 });
const signupLimiter = new sec.RateLimiter({ windowMs: 60 * 60 * 1000, max: 10 });
const loginFailByIp = new sec.RateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });
const loginFailByEmail = new sec.RateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });
const orderLimiter = new sec.RateLimiter({ windowMs: 10 * 60 * 1000, max: 15 });
const paymentLimiter = new sec.RateLimiter({ windowMs: 10 * 60 * 1000, max: 30 });

/* ---------- helpers ---------- */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function setSessionCookie(res, token) {
  res.append("Set-Cookie", sec.buildCookie(sec.SESSION_COOKIE, token, Math.floor(sec.SESSION_TTL_MS / 1000)));
}

function clearSessionCookie(res) {
  res.append("Set-Cookie", sec.buildCookie(sec.SESSION_COOKIE, "", 0));
}

function startSession(res, email) {
  const token = sec.newToken();
  db.createSession(sec.sha256(token), email, Date.now() + sec.SESSION_TTL_MS);
  db.pruneUserSessions(email, MAX_SESSIONS_PER_USER);
  setSessionCookie(res, token);
}

function requireAuth(req, res, next) {
  const token = sec.parseCookies(req.headers.cookie)[sec.SESSION_COOKIE];
  if (typeof token !== "string" || token.length < 20 || token.length > 100) {
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  const tokenHash = sec.sha256(token);
  const session = db.getSession(tokenHash);
  if (!session) {
    clearSessionCookie(res);
    return res.status(401).json({ error: "Invalid or expired session" });
  }
  if (session.expires_at <= Date.now()) {
    db.deleteSession(tokenHash);
    clearSessionCookie(res);
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  const user = db.getUser(session.email);
  if (!user) {
    db.deleteSession(tokenHash);
    clearSessionCookie(res);
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  req.user = { email: user.email, enrolledCourseIds: db.getEnrolledCourseIds(user.email) };
  req.sessionHash = tokenHash;
  return next();
}

const perUser = (req) => req.user?.email || req.ip;

/* ---------- app ---------- */
const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY) {
  const tp = process.env.TRUST_PROXY;
  app.set("trust proxy", /^\d+$/.test(tp) ? Number(tp) : tp);
}

app.use(sec.httpsOnly);
app.use(sec.securityHeaders({ razorpay: paymentCfg.mode === "razorpay" }));

app.use(
  express.static(path.join(__dirname, "../public"), { dotfiles: "ignore", index: "index.html" })
);

app.use("/api", sec.noStore);
app.use("/api", sec.rateLimit(apiLimiter));
app.use("/api", sec.csrfGuard);
app.use("/api", express.json({ limit: "10kb" }));

/* ---------- auth ---------- */
app.post(
  "/api/signup",
  sec.rateLimit(signupLimiter, { message: "Too many sign-up attempts. Try again later." }),
  asyncHandler(async (req, res) => {
    const email = pw.normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    const problem = pw.validateEmail(email) || pw.validateNewPassword(password, email);
    if (problem) return res.status(400).json({ error: problem });

    if (db.getUser(email)) {
      return res.status(409).json({ error: "Could not create an account with those details" });
    }

    const { salt, hash } = await pw.hashPassword(password);
    try {
      db.createUser(email, hash, salt);
    } catch {
      // Two simultaneous sign-ups for the same email: the primary key rejects the second.
      return res.status(409).json({ error: "Could not create an account with those details" });
    }

    db.audit("signup", email, req.ip);
    startSession(res, email);
    return res.status(201).json({ email, enrolledCourseIds: [] });
  })
);

app.post(
  "/api/login",
  asyncHandler(async (req, res) => {
    const email = pw.normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const emailKey = email.slice(0, 254);

    if (loginFailByIp.isBlocked(req.ip) || loginFailByEmail.isBlocked(emailKey)) {
      const wait = Math.max(loginFailByIp.retryAfterSec(req.ip), loginFailByEmail.retryAfterSec(emailKey));
      res.setHeader("Retry-After", String(wait));
      return res.status(429).json({ error: "Too many failed attempts. Try again in a few minutes." });
    }

    let ok = false;
    const user = email && password && password.length <= pw.MAX_PASSWORD ? db.getUser(email) : null;
    if (user) {
      ok = await pw.verifyPassword(password, user.salt, user.password_hash);
    } else if (password.length <= pw.MAX_PASSWORD) {
      ok = await pw.verifyAgainstDummy(password); // equalise timing for unknown emails
    }

    if (!ok) {
      loginFailByIp.consume(req.ip);
      loginFailByEmail.consume(emailKey);
      db.audit("login_failed", email.slice(0, 254), req.ip);
      return res.status(401).json({ error: "Invalid email or password" });
    }

    loginFailByEmail.reset(emailKey);
    db.audit("login_success", email, req.ip);
    startSession(res, email);
    return res.json({ email, enrolledCourseIds: db.getEnrolledCourseIds(email) });
  })
);

app.post("/api/logout", (req, res) => {
  const token = sec.parseCookies(req.headers.cookie)[sec.SESSION_COOKIE];
  if (typeof token === "string" && token.length <= 100) {
    db.deleteSession(sec.sha256(token));
  }
  clearSessionCookie(res);
  return res.json({ ok: true });
});

app.get("/api/me", requireAuth, (req, res) => res.json(req.user));

app.get("/api/config", (_req, res) => res.json({ demo: paymentCfg.mode === "simulated" }));

/* ---------- catalog ---------- */
app.get("/api/courses", (_req, res) => {
  const catalog = [...COURSES.values()].map(({ lessonContent, ...publicFields }) => publicFields);
  return res.json(catalog);
});

/* ---------- exam updates ---------- */
// ADD NEWS HERE (newest first), then restart the server. Empty list = the site shows "No recent updates".
// category: "exam" (registration, dates, admit card) or "results" (results, CAP rounds).
// Example:
//   { category: "exam", date: "2026-12-01", title: "Admit cards released", text: "Download from the official CET Cell site." }
const UPDATES = [];

app.get("/api/updates", (_req, res) => res.json(UPDATES.slice(0, 50)));

/* ---------- purchase ---------- */
app.post(
  "/api/checkout",
  requireAuth,
  sec.rateLimit(orderLimiter, { keyFn: perUser }),
  asyncHandler(async (req, res) => {
    if (paymentCfg.mode === "disabled") {
      return res.status(503).json({ error: "Payments are not configured yet" });
    }

    const course = getCourse(req.body?.courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });
    if (req.user.enrolledCourseIds.includes(course.id)) {
      return res.status(409).json({ error: "You are already enrolled in this course" });
    }

    const orderId = "ord_" + crypto.randomBytes(9).toString("hex");

    if (paymentCfg.mode === "simulated") {
      db.createOrder(orderId, req.user.email, course.id, course.price, null);
      db.audit("order_created_simulated", req.user.email, req.ip);
      return res.json({ mode: "simulated", orderId, courseTitle: course.title, amount: course.price });
    }

    let gatewayOrderId;
    try {
      gatewayOrderId = await payments.createGatewayOrder({
        keyId: paymentCfg.keyId,
        keySecret: paymentCfg.keySecret,
        amountInr: course.price, // always the server-side price, never client input
        receipt: orderId
      });
    } catch (err) {
      console.error("Payment gateway error:", err.message);
      return res.status(502).json({ error: "Payment provider is unavailable. Try again shortly." });
    }

    db.createOrder(orderId, req.user.email, course.id, course.price, gatewayOrderId);
    db.audit("order_created", req.user.email, req.ip);
    return res.json({
      mode: "razorpay",
      orderId,
      courseTitle: course.title,
      amount: course.price,
      currency: "INR",
      gatewayOrderId,
      keyId: paymentCfg.keyId
    });
  })
);

app.post(
  "/api/confirm-payment",
  requireAuth,
  sec.rateLimit(paymentLimiter, { keyFn: perUser }),
  (req, res) => {
    if (paymentCfg.mode === "disabled") {
      return res.status(503).json({ error: "Payments are not configured yet" });
    }

    const orderId = typeof req.body?.orderId === "string" ? req.body.orderId : "";
    const order = orderId ? db.getOrder(orderId) : null;
    if (!order || order.email !== req.user.email) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.paid) {
      return res.json({ enrolledCourseIds: db.getEnrolledCourseIds(req.user.email) });
    }

    const course = getCourse(order.course_id);
    if (!course) return res.status(404).json({ error: "Course not found" });

    let paymentId = null;
    let method;
    if (paymentCfg.mode === "razorpay") {
      const valid =
        order.gateway_order_id &&
        payments.verifyRazorpaySignature({
          gatewayOrderId: order.gateway_order_id,
          paymentId: req.body?.paymentId,
          signature: req.body?.signature,
          secret: paymentCfg.keySecret
        });
      if (!valid) {
        db.audit("payment_rejected", req.user.email, req.ip);
        return res.status(400).json({ error: "Payment verification failed" });
      }
      paymentId = req.body.paymentId;
      method = "razorpay";
    } else {
      // simulated (development only): refuse orders that belong to a real gateway
      if (order.gateway_order_id) {
        return res.status(400).json({ error: "Payment verification failed" });
      }
      method = "simulated";
    }

    try {
      if (db.completePurchase(order.order_id, req.user.email, order.course_id, paymentId, method)) {
        db.audit("purchase_completed", req.user.email, req.ip);
      }
    } catch (err) {
      console.error("completePurchase failed:", err.message);
      return res.status(409).json({ error: "This payment has already been used" });
    }

    return res.json({ enrolledCourseIds: db.getEnrolledCourseIds(req.user.email) });
  }
);

/* ---------- lessons ---------- */
app.get("/api/courses/:id/lesson", requireAuth, (req, res) => {
  const course = getCourse(req.params.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  if (!req.user.enrolledCourseIds.includes(course.id)) {
    return res.status(403).json({ error: "Purchase this course first to unlock lessons" });
  }
  return res.json({ title: course.title, content: course.lessonContent });
});

/* ---------- fallbacks ---------- */
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request body" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body too large" });
  console.error("Unhandled error:", err); // details stay in the server log, never in the response
  return res.status(500).json({ error: "Something went wrong" });
});

/* ---------- start ---------- */
async function startServer() {
  await db.initDb();
  db.cleanup();
  setInterval(() => {
    try {
      db.cleanup();
    } catch (err) {
      console.error("Cleanup failed:", err.message);
    }
  }, 60 * 60 * 1000).unref();

  const server = app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
    console.log(`Payment mode: ${paymentCfg.mode}`);
    if (paymentCfg.mode === "simulated") {
      console.warn("NOTE: payments are SIMULATED (no real money). Fine for local use and demos. Set RAZORPAY_* keys and remove DEMO_MODE for real payments.");
    }
    if (paymentCfg.mode === "disabled") {
      console.warn("WARNING: no payment keys set in production; checkout is disabled.");
    }
    if (HOST !== "127.0.0.1" && HOST !== "localhost" && !IS_PROD) {
      console.warn(`WARNING: listening on ${HOST}; other devices on your network can reach this server.`);
    }
  });

  const shutdown = () => server.close(() => process.exit(0));
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
