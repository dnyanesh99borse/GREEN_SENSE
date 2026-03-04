/* ═══════════════════════════════════════════
   GreenSense — User Model
   models/User.js
═══════════════════════════════════════════ */

const db = require("../config/database");

/* ═══ CREATE USER ═══ */
async function createUser(name, email, hashedPassword) {
  const sql = `
    INSERT INTO users (full_name, email, password, total_points, daily_points)
    VALUES (?, ?, ?, 0, 0)
  `;

  const [result] = await db.query(sql, [name, email, hashedPassword]);
  return result.insertId;
}

/* ═══ FIND BY EMAIL ═══ */
async function findUserByEmail(email) {
  const sql = "SELECT * FROM users WHERE email = ?";
  const [rows] = await db.query(sql, [email]);
  return rows[0]; // return single user
}

/* ═══ FIND BY ID ═══ */
async function findUserById(id) {
  const sql = "SELECT * FROM users WHERE id = ?";
  const [rows] = await db.query(sql, [id]);
  return rows[0];
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};