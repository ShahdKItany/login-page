import mongoose from "mongoose";

const loginAttemptSchema = new mongoose.Schema({
  email: String,
  password: String,
  is_correct: Boolean,
  ip: String,
  user_agent: String,
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model("LoginAttempt", loginAttemptSchema);
