import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "./models/User.js";

dotenv.config();

async function addUser() {
  await mongoose.connect(process.env.MONGO_URI);

  const hashed = await bcrypt.hash("Password123", 10);
  await User.create({
    email: "user@example.com",
    password: hashed,
    status: "active"
  });

  console.log("✅ User created");
  process.exit();
}

addUser();
