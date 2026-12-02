"use strict";
const crypto = require("crypto");

const IS_PROD = process.env.NODE_ENV === "production";
const SESSION_COOKIE = IS_PROD ? "__Host-sid" : "sid";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days, absolute
const CSRF_HEADER_VALUE = "learnstack";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function newToken() {
  return crypto.randomBytes(32).toString("base64url");
}

/* ---------- cookies ---------- */

function parseCookies(header) {
  const out = Object.create(null);
  if (typeof header !== "string") return out;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const key = part.slice(0, i).trim();
    if (!key || key in out) continue;
    try {
      out[key] = decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      /* ignore malformed cookie */
    }
  }
  return out;
}

function buildCookie(name, value, maxAgeSeconds) {
  return (
    `${name}=${value}; Max-Age=${maxAgeSeconds}; Path=/; HttpOnly; SameSite=Strict` +
    (IS_PROD ? "; Secure" : "")
  );
}

/* ---------- headers ---------- */

function buildCsp(razorpay) {
  const d = {
    "default-src": ["'self'"],
    "script-src": ["'self'"],
    "style-src": ["'self'", "https://fonts.googleapis.com"],
    "img-src": ["'self'", "data:"],
    "font-src": ["'self'", "https://fonts.gstatic.com"],
    "connect-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "frame-src": ["'none'"]
  };
  if (razorpay) {
    d["script-src"].push("https://checkout.razorpay.com");
    d["frame-src"] = ["https://api.razorpay.com", "https://checkout.razorpay.com"];
    d["connect-src"].push("https://lumberjack.razorpay.com", "https://api.razorpay.com");
  }
  return (
    Object.entries(d)
      .map(([k, v]) => `${k} ${v.join(" ")}`)
      .join("; ") + (IS_PROD ? "; upgrade-insecure-requests" : "")
  );
}

function securityHeaders({ razorpay = false } = {}) {
  const csp = buildCsp(razorpay);
  return (_req, res, next) => {
    res.setHeader("Content-Security-Policy", csp);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (IS_PROD) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  };
}

function noStore(_req, res, next) {
  res.setHeader("Cache-Control", "no-store");
  next();
}

function httpsOnly(req, res, next) {
  if (!IS_PROD || req.secure) return next();
  const host = process.env.PUBLIC_HOST || req.headers.host || "";
  return res.redirect(308, `https://${host}${req.originalUrl}`);
}

/* ---------- CSRF ---------- */
// Cookies are SameSite=Strict, and every state-changing request must also carry a
// custom header (which a cross-site page cannot send without a CORS preflight, and
// this server sends no CORS headers) plus a matching Origin when one is present.
function csrfGuard(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  if (req.get("x-requested-with") !== CSRF_HEADER_VALUE) {
    return res.status(403).json({ error: "Request blocked" });
  }
  const origin = req.get("origin");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      /* fall through */
    }
    if (originHost !== req.get("host")) {
      return res.status(403).json({ error: "Request blocked" });
    }
  }
  return next();
}

/* ---------- rate limiting (in-memory, single process) ---------- */

class RateLimiter {
  constructor({ windowMs, max, maxKeys = 50000 }) {
    this.windowMs = windowMs;
    this.max = max;
    this.maxKeys = maxKeys;
    this.hits = new Map();
    this.timer = setInterval(() => this.sweep(), Math.min(windowMs, 60000));
    this.timer.unref();
  }

  _entry(key, now) {
    let e = this.hits.get(key);
    if (!e || e.resetAt <= now) {
      if (this.hits.size >= this.maxKeys) {
        this.sweep(now);
        if (this.hits.size >= this.maxKeys) {
          this.hits.delete(this.hits.keys().next().value); // evict oldest
        }
      }
      e = { count: 0, resetAt: now + this.windowMs };
      this.hits.set(key, e);
    }
    return e;
  }

  consume(key, now = Date.now()) {
    const e = this._entry(key, now);
    e.count += 1;
    return {
      allowed: e.count <= this.max,
      retryAfterSec: Math.max(1, Math.ceil((e.resetAt - now) / 1000))
    };
  }

  isBlocked(key, now = Date.now()) {
    const e = this.hits.get(key);
    return Boolean(e && e.resetAt > now && e.count >= this.max);
  }

  retryAfterSec(key, now = Date.now()) {
    const e = this.hits.get(key);
    return e ? Math.max(1, Math.ceil((e.resetAt - now) / 1000)) : 1;
  }

  reset(key) {
    this.hits.delete(key);
  }

  sweep(now = Date.now()) {
    for (const [k, e] of this.hits) {
      if (e.resetAt <= now) this.hits.delete(k);
    }
  }
}

function rateLimit(limiter, { keyFn = (req) => req.ip, message = "Too many requests. Try again later." } = {}) {
  return (req, res, next) => {
    const result = limiter.consume(keyFn(req));
    if (!result.allowed) {
      res.setHeader("Retry-After", String(result.retryAfterSec));
      return res.status(429).json({ error: message });
    }
    return next();
  };
}

module.exports = {
  IS_PROD,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  CSRF_HEADER_VALUE,
  sha256,
  newToken,
  parseCookies,
  buildCookie,
  buildCsp,
  securityHeaders,
  noStore,
  httpsOnly,
  csrfGuard,
  RateLimiter,
  rateLimit
};
