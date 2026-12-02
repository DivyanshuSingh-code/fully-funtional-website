"use strict";
const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");

const dbPath = process.env.DB_PATH || path.join(__dirname, "database.sqlite");
let db = null;

// Atomic write: a crash mid-write can no longer leave a half-written database file.
function persist() {
  if (!db) return;
  const tmpPath = dbPath + ".tmp";
  fs.writeFileSync(tmpPath, Buffer.from(db.export()), { mode: 0o600 });
  fs.renameSync(tmpPath, dbPath);
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    return rows;
  } finally {
    stmt.free();
  }
}

function queryOne(sql, params = []) {
  return queryAll(sql, params)[0] || null;
}

function runStmt(sql, params = []) {
  db.run(sql, params);
  persist();
}

function addColumnIfMissing(table, column, ddl) {
  const cols = queryAll(`PRAGMA table_info(${table})`).map((c) => c.name);
  if (!cols.includes(column)) db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
}

async function initDb() {
  if (db) return;
  const SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    db = new SQL.Database(new Uint8Array(fs.readFileSync(dbPath)));
  } else {
    db = new SQL.Database();
  }

  // Migration: older versions stored raw session tokens. Drop them so every old token is dead.
  const sessionCols = queryAll("PRAGMA table_info(sessions)").map((c) => c.name);
  if (sessionCols.length > 0 && !sessionCols.includes("token_hash")) {
    db.run("DROP TABLE sessions");
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      email TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      created_ms INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_email ON sessions(email);

    CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      course_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      paid INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      email TEXT NOT NULL,
      course_id TEXT NOT NULL,
      enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (email, course_id)
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at DATETIME DEFAULT CURRENT_TIMESTAMP,
      event TEXT NOT NULL,
      email TEXT,
      ip TEXT
    );
  `);

  addColumnIfMissing("orders", "gateway_order_id", "TEXT");
  addColumnIfMissing("orders", "payment_id", "TEXT");
  addColumnIfMissing("orders", "payment_method", "TEXT");
  addColumnIfMissing("orders", "paid_at", "DATETIME");
  db.run("CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_payment_id ON orders(payment_id)");

  persist();
}

module.exports = {
  initDb,

  /* users */
  getUser: (email) =>
    queryOne("SELECT email, password_hash, salt FROM users WHERE email = ?", [email]),
  createUser: (email, passwordHash, salt) =>
    runStmt("INSERT INTO users (email, password_hash, salt) VALUES (?, ?, ?)", [email, passwordHash, salt]),

  /* sessions (only the SHA-256 of the token is stored) */
  createSession: (tokenHash, email, expiresAt) =>
    runStmt("INSERT INTO sessions (token_hash, email, created_ms, expires_at) VALUES (?, ?, ?, ?)", [
      tokenHash,
      email,
      Date.now(),
      expiresAt
    ]),
  getSession: (tokenHash) =>
    queryOne("SELECT email, expires_at FROM sessions WHERE token_hash = ?", [tokenHash]),
  deleteSession: (tokenHash) => runStmt("DELETE FROM sessions WHERE token_hash = ?", [tokenHash]),
  pruneUserSessions: (email, keep) =>
    runStmt(
      `DELETE FROM sessions WHERE email = ? AND token_hash NOT IN
         (SELECT token_hash FROM sessions WHERE email = ? ORDER BY created_ms DESC LIMIT ?)`,
      [email, email, keep]
    ),
  cleanup: () => {
    db.run("DELETE FROM sessions WHERE expires_at <= ?", [Date.now()]);
    db.run("DELETE FROM audit_log WHERE id <= (SELECT COALESCE(MAX(id), 0) FROM audit_log) - 5000");
    persist();
  },

  /* enrollments & orders */
  getEnrolledCourseIds: (email) =>
    queryAll("SELECT course_id FROM enrollments WHERE email = ?", [email]).map((r) => r.course_id),
  createOrder: (orderId, email, courseId, amount, gatewayOrderId = null) =>
    runStmt(
      "INSERT INTO orders (order_id, email, course_id, amount, paid, gateway_order_id) VALUES (?, ?, ?, ?, 0, ?)",
      [orderId, email, courseId, amount, gatewayOrderId]
    ),
  getOrder: (orderId) =>
    queryOne(
      "SELECT order_id, email, course_id, amount, paid, gateway_order_id FROM orders WHERE order_id = ?",
      [orderId]
    ),

  // Returns true if this call completed the purchase, false if the order was already paid.
  completePurchase: (orderId, email, courseId, paymentId, method) => {
    db.run("BEGIN TRANSACTION");
    try {
      db.run(
        "UPDATE orders SET paid = 1, payment_id = ?, payment_method = ?, paid_at = CURRENT_TIMESTAMP WHERE order_id = ? AND paid = 0",
        [paymentId, method, orderId]
      );
      const changed = db.getRowsModified() > 0;
      if (changed) {
        db.run("INSERT OR IGNORE INTO enrollments (email, course_id) VALUES (?, ?)", [email, courseId]);
      }
      db.run("COMMIT");
      persist();
      return changed;
    } catch (err) {
      try {
        db.run("ROLLBACK");
      } catch {
        /* nothing to roll back */
      }
      throw err;
    }
  },

  /* audit trail */
  audit: (event, email, ip) =>
    runStmt("INSERT INTO audit_log (event, email, ip) VALUES (?, ?, ?)", [event, email || null, ip || null])
};
