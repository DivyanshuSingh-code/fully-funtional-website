"use strict";
const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64; // same parameters as the original scryptSync call, so existing hashes still verify

const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;
const MAX_EMAIL = 254;

const COMMON_PASSWORDS = new Set([
  "password", "password1", "password123", "12345678", "123456789", "1234567890",
  "qwerty123", "qwertyuiop", "iloveyou", "admin123", "welcome1", "letmein123",
  "abc12345", "11111111", "00000000", "passw0rd", "changeme", "football1"
]);

async function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = await scrypt(password, salt, KEY_LENGTH);
  return { salt, hash: derived.toString("hex") };
}

async function verifyPassword(password, salt, expectedHex) {
  const { hash } = await hashPassword(password, salt);
  const actual = Buffer.from(hash, "hex");
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

// Used when the email is unknown so that "no such user" costs the same time as "wrong password".
let dummyPromise = null;
async function verifyAgainstDummy(password) {
  if (!dummyPromise) dummyPromise = hashPassword("learnstack-dummy-password");
  const dummy = await dummyPromise;
  await verifyPassword(password, dummy.salt, dummy.hash);
  return false;
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@.]+(\.[^\s@.]+)+$/;

function validateEmail(email) {
  if (!email || email.length > MAX_EMAIL || !EMAIL_RE.test(email)) {
    return "Enter a valid email address";
  }
  return null;
}

// Signup rules. Login only enforces the upper bound so older, shorter passwords still work.
function validateNewPassword(password, email) {
  if (typeof password !== "string") return "Enter a password";
  if (password.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters`;
  if (password.length > MAX_PASSWORD) return `Password must be at most ${MAX_PASSWORD} characters`;
  if (COMMON_PASSWORDS.has(password.toLowerCase())) return "That password is too common. Choose another";
  if (email && password.toLowerCase() === email) return "Password must not be your email address";
  return null;
}

module.exports = {
  MAX_PASSWORD,
  hashPassword,
  verifyPassword,
  verifyAgainstDummy,
  normalizeEmail,
  validateEmail,
  validateNewPassword
};
