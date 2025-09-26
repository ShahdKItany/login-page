const express = require('express');
const path = require('path');

const app = express();
const PORT = 4000;

// لدعم استقبال البيانات من الفورم
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ملفات static (CSS، JS، صور..) موجودة بنفس مجلد المشروع
app.use(express.static(__dirname));

// دالة للتحقق من صحة الإيميل
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// دالة للتحقق من صحة الباسورد (6 أحرف على الأقل)
function isValidPassword(password) {
  return password.length >= 6;
}

// route لتسجيل الدخول
app.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  console.log('Received login attempt:', email, password);

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال الإيميل وكلمة المرور' });
  }

  if (isValidEmail(email) && isValidPassword(password)) {
    // تسجيل دخول ناجح
    return res.json({ success: true, redirect: '/dashboard.html' });
  } else {
    // تسجيل دخول فشل
    return res.status(401).json({ 
      success: false, 
      message: 'تعذر الدخول: تأكد من صحة الإيميل وكلمة المرور' 
    });
  }
});

// route لصفحة dashboard
app.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// route لصفحة الرئيسية (index)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// تشغيل السيرفر
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 3000;

// بيانات تسجيل دخول صحيحة للتجربة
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
  console.log(`Server running at http://localhost:${PORT}`);
});
