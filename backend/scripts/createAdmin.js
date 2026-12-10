require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const createAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  const missing = [];
  if (!ADMIN_NAME || !ADMIN_NAME.trim()) missing.push("ADMIN_NAME");
  if (!ADMIN_EMAIL || !ADMIN_EMAIL.trim()) missing.push("ADMIN_EMAIL");
  if (!ADMIN_PASSWORD) missing.push("ADMIN_PASSWORD");
  if (missing.length) {
    throw new Error(`Missing ${missing.join(", ")} in backend/.env. Add these variables to the actual .env file; .env.example is only a template.`);
  }
  if (ADMIN_PASSWORD.length < 12) {
    throw new Error("ADMIN_PASSWORD in backend/.env must be at least 12 characters.");
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL in backend/.env must be a valid email address.");
  }

  await connectDB();
  if (await User.exists({ email })) {
    throw new Error("An account with ADMIN_EMAIL already exists; no account was changed.");
  }

  await User.create({
    name: ADMIN_NAME.trim(),
    email,
    password: ADMIN_PASSWORD,
    role: "admin"
  });
  console.log(`Administrator created for ${email}.`);
};

createAdmin()
  .catch((error) => {
    console.error(`Admin setup failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
