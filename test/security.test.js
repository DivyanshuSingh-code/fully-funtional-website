"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");

const sec = require("../server/lib/security");
const pw = require("../server/lib/passwords");
const payments = require("../server/lib/payments");

/* ---------- rate limiter ---------- */
test("rate limiter blocks after max and recovers after the window", () => {
  const rl = new sec.RateLimiter({ windowMs: 1000, max: 3 });
  const t0 = 1_000_000;
  assert.equal(rl.consume("k", t0).allowed, true);
  assert.equal(rl.consume("k", t0).allowed, true);
  assert.equal(rl.consume("k", t0).allowed, true);
  assert.equal(rl.consume("k", t0).allowed, false);
  assert.equal(rl.isBlocked("k", t0), true);
  assert.equal(rl.consume("k", t0 + 1001).allowed, true);
  assert.equal(rl.isBlocked("k", t0 + 1001), false);
  rl.reset("k");
  assert.equal(rl.isBlocked("k", t0), false);
});

test("rate limiter never grows past maxKeys", () => {
  const rl = new sec.RateLimiter({ windowMs: 60000, max: 5, maxKeys: 100 });
  for (let i = 0; i < 1000; i++) rl.consume(`ip-${i}`);
  assert.ok(rl.hits.size <= 100);
});

/* ---------- cookies ---------- */
test("parseCookies handles normal, malformed and hostile input", () => {
  const c = sec.parseCookies("a=1; sid=abc%20def; bad=%E0%A4%A; __proto__=x");
  assert.equal(c.a, "1");
  assert.equal(c.sid, "abc def");
  assert.equal(c.bad, undefined);
  assert.equal(Object.getPrototypeOf(c), null);
  assert.deepEqual(Object.keys(sec.parseCookies(undefined)), []);
});

test("session cookie is HttpOnly and SameSite=Strict", () => {
  const cookie = sec.buildCookie("sid", "tok", 60);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
});

/* ---------- csrf ---------- */
function run(guard, method, headers) {
  const req = { method, get: (h) => headers[h.toLowerCase()] };
  const res = {
    code: 200,
    status(c) { this.code = c; return this; },
    json(b) { this.body = b; return this; }
  };
  let passed = false;
  guard(req, res, () => { passed = true; });
  return { passed, code: res.code };
}

test("csrfGuard: GET passes, POST needs the custom header and a same-host Origin", () => {
  assert.equal(run(sec.csrfGuard, "GET", {}).passed, true);
  assert.equal(run(sec.csrfGuard, "POST", {}).code, 403);
  assert.equal(run(sec.csrfGuard, "POST", { "x-requested-with": "learnstack", host: "localhost:3000" }).passed, true);
  assert.equal(
    run(sec.csrfGuard, "POST", { "x-requested-with": "learnstack", host: "localhost:3000", origin: "http://localhost:3000" }).passed,
    true
  );
  assert.equal(
    run(sec.csrfGuard, "POST", { "x-requested-with": "learnstack", host: "localhost:3000", origin: "https://evil.example" }).code,
    403
  );
});

/* ---------- headers ---------- */
test("CSP is strict by default and opens Razorpay hosts only when enabled", () => {
  const base = sec.buildCsp(false);
  assert.match(base, /script-src 'self'(;|$)/);
  assert.match(base, /frame-ancestors 'none'/);
  assert.doesNotMatch(base, /razorpay/);
  assert.match(sec.buildCsp(true), /checkout\.razorpay\.com/);
  assert.match(base, /style-src 'self' https:\/\/fonts\.googleapis\.com;/);
  assert.match(base, /font-src 'self' https:\/\/fonts\.gstatic\.com;/);
  assert.doesNotMatch(base, /unsafe-inline/);
});

/* ---------- passwords ---------- */
test("password hash round-trips and rejects wrong passwords", async () => {
  const { salt, hash } = await pw.hashPassword("correct horse battery");
  assert.equal(await pw.verifyPassword("correct horse battery", salt, hash), true);
  assert.equal(await pw.verifyPassword("wrong", salt, hash), false);
  assert.equal(await pw.verifyAgainstDummy("anything"), false);
});

test("existing scryptSync hashes from the old version still verify", async () => {
  const salt = "00112233445566778899aabbccddeeff";
  const legacy = crypto.scryptSync("oldpass1", salt, 64).toString("hex");
  assert.equal(await pw.verifyPassword("oldpass1", salt, legacy), true);
});

test("signup validation", () => {
  assert.equal(pw.validateEmail("a@b.co"), null);
  assert.ok(pw.validateEmail("nope@"));
  assert.ok(pw.validateEmail("a@b"));
  assert.ok(pw.validateEmail("x".repeat(260) + "@b.co"));
  assert.ok(pw.validateNewPassword("short", "a@b.co"));
  assert.ok(pw.validateNewPassword("password123", "a@b.co"));
  assert.ok(pw.validateNewPassword("x".repeat(129), "a@b.co"));
  assert.equal(pw.validateNewPassword("a-long-enough-pass", "a@b.co"), null);
  assert.equal(pw.normalizeEmail("  Foo@Bar.COM "), "foo@bar.com");
  assert.equal(pw.normalizeEmail({ $ne: 1 }), "");
});

/* ---------- payments ---------- */
test("payment mode defaults are safe", () => {
  assert.equal(payments.getPaymentConfig({ NODE_ENV: "production" }).mode, "disabled");
  assert.equal(payments.getPaymentConfig({}).mode, "simulated");
  assert.equal(payments.getPaymentConfig({ NODE_ENV: "production", DEMO_MODE: "true" }).mode, "simulated");
  assert.equal(payments.getPaymentConfig({ NODE_ENV: "production", DEMO_MODE: "yes" }).mode, "disabled");
  assert.equal(payments.getPaymentConfig({ RAZORPAY_KEY_ID: "k", RAZORPAY_KEY_SECRET: "s" }).mode, "razorpay");
  assert.equal(
    payments.getPaymentConfig({ NODE_ENV: "production", RAZORPAY_KEY_ID: "k", RAZORPAY_KEY_SECRET: "s" }).mode,
    "razorpay"
  );
});

test("razorpay signature verification accepts only a correct HMAC", () => {
  const secret = "topsecret";
  const gatewayOrderId = "order_ABC123xyz";
  const paymentId = "pay_ABC123xyz789";
  const good = crypto.createHmac("sha256", secret).update(`${gatewayOrderId}|${paymentId}`).digest("hex");

  assert.equal(payments.verifyRazorpaySignature({ gatewayOrderId, paymentId, signature: good, secret }), true);
  assert.equal(
    payments.verifyRazorpaySignature({ gatewayOrderId, paymentId, signature: good.replace(/^./, "0"), secret }),
    false
  );
  assert.equal(payments.verifyRazorpaySignature({ gatewayOrderId: "order_OTHER", paymentId, signature: good, secret }), false);
  assert.equal(payments.verifyRazorpaySignature({ gatewayOrderId, paymentId, signature: "short", secret }), false);
  assert.equal(payments.verifyRazorpaySignature({ gatewayOrderId, paymentId: { x: 1 }, signature: good, secret }), false);
  assert.equal(payments.verifyRazorpaySignature({ gatewayOrderId, paymentId, signature: undefined, secret }), false);
});
