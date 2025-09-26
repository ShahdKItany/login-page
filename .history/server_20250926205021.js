const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// بيانات تسجيل دخول صحيحة (تجريبية)
const CORRECT_EMAIL = "user@example.com";
const CORRECT_PASSWORD = "Password123";

// قاعدة البيانات SQLite
const db = new sqlite3.Database(path.join(__dirname, "logins.db"));
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT,
    password TEXT,
    is_correct INTEGER,
    ip TEXT,
    user_agent TEXT,
    created_at TEXT
  )`);
});

app.use(bodyParser.json());
app.use(express.static(__dirname));

// API تسجيل الدخول
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "";
  const ua = req.get("User-Agent") || "";
  const created_at = new Date().toISOString();

  const is_correct = (email === CORRECT_EMAIL && password === CORRECT_PASSWORD) ? 1 : 0;

  const stmt = db.prepare(
    `INSERT INTO attempts (email, password, is_correct, ip, user_agent, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  stmt.run(email, password, is_correct, ip, ua, created_at, (err) => {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json({ success: false, message: "Database error" });
    }

    if (is_correct) {
      return res.json({ success: true, redirect: "/dashboard.html" });
    } else {
      return res.json({ success: false, message: "البريد أو كلمة المرور غير صحيحة" });
    }
  });
  stmt.finalize();
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
