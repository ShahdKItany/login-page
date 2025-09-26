iimport express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import LoginAttempt from "./models/LoginAttempt.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// __dirname fix for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB error:", err));

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// login route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip;
  const ua = req.headers["user-agent"];
  let is_correct = false; // ما في تحقق - فقط تخزين

  console.log("📩 Login request received:");
  console.log("   📧 Email:", email);
  console.log("   🔑 Password:", password);
  console.log("   🌍 IP:", ip);
  console.log("   🖥️ User-Agent:", ua);

  try {
    const attempt = await LoginAttempt.create({ email, password, is_correct, ip, user_agent: ua });
    console.log("✅ Saved to DB:", attempt);

    return res.json({ success: true, message: "تم تسجيل الدخول (وتم التخزين بقاعدة البيانات)", redirect: "/dashboard.html" });
  } catch (err) {
    console.error("❌ Login error:", err);
    return res.status(500).json({ success: false, message: "خطأ في السيرفر" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
