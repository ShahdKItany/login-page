import express from "express";
import mongoose from "mongoose";
import path from "path";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "./models/User.js";
import LoginAttempt from "./models/LoginAttempt.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// الاتصال بقاعدة البيانات MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB error:", err));

app.use(bodyParser.json());
app.use(express.static(path.resolve("./")));

// دالة لإنشاء مستخدم افتراضي (مرة واحدة فقط)
async function createDefaultUser() {
  const exists = await User.findOne({ email: "user@example.com" });
  if (!exists) {
    const hashed = await bcrypt.hash("Password123", 10);
    await User.create({ email: "user@example.com", password: hashed, status: "active" });
    console.log("✅ Default user created: user@example.com / Password123");
  }
}
createDefaultUser();

// تسجيل الدخول
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "";
  const ua = req.get("User-Agent") || "";
  let is_correct = false;

  try {
    const user = await User.findOne({ email });

    if (user && await bcrypt.compare(password, user.password)) {
      if (user.status === "blocked") {
        await LoginAttempt.create({ email, password, is_correct: false, ip, user_agent: ua });
        return res.json({ success: false, message: "الحساب محظور" });
      }
      is_correct = true;
    }

    // تخزين كل المحاولات مهما كانت صحيحة أو خاطئة
    await LoginAttempt.create({ email, password, is_correct, ip, user_agent: ua });

    if (is_correct) {
      return res.json({ success: true, redirect: "/dashboard.html" });
    } else {
      return res.json({ success: false, message: "البريد أو كلمة المرور غير صحيحة" });
    }

  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "خطأ في السيرفر" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
