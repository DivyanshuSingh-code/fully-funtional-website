"use strict";
const crypto = require("crypto");

// Modes:
//   razorpay  - real gateway. Enrollment is granted ONLY after the gateway signature is verified.
//   simulated - development, or a public demo with DEMO_MODE=true (no keys). Anyone logged in can "pay"; no real money.
//   disabled  - production without keys. Checkout is refused (safe default).
function getPaymentConfig(env = process.env) {
  const keyId = env.RAZORPAY_KEY_ID || "";
  const keySecret = env.RAZORPAY_KEY_SECRET || "";
  const isProd = env.NODE_ENV === "production";
  const demo = env.DEMO_MODE === "true"; // explicit opt-in for public demo sites: no real money moves
  let mode;
  if (keyId && keySecret) mode = "razorpay";
  else mode = !isProd || demo ? "simulated" : "disabled";
  return { mode, keyId, keySecret };
}

async function createGatewayOrder({ keyId, keySecret, amountInr, receipt }) {
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: Math.round(amountInr * 100), currency: "INR", receipt }),
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) throw new Error(`Gateway order failed with status ${res.status}`);
  const data = await res.json();
  if (!data || typeof data.id !== "string" || !data.id.startsWith("order_")) {
    throw new Error("Gateway returned an unexpected order response");
  }
  return data.id;
}

// Razorpay: signature = HMAC_SHA256(gateway_order_id + "|" + payment_id, key_secret)
function verifyRazorpaySignature({ gatewayOrderId, paymentId, signature, secret }) {
  if (typeof gatewayOrderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string") {
    return false;
  }
  if (!/^pay_[A-Za-z0-9]{6,40}$/.test(paymentId) || !/^[a-f0-9]{64}$/.test(signature)) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${gatewayOrderId}|${paymentId}`).digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

module.exports = { getPaymentConfig, createGatewayOrder, verifyRazorpaySignature };
