/**
 * Seed script: create default admin user for demo/hackathon.
 * Run from backend folder: node scripts/seedAdmin.js
 * Requires: MONGO_URI in .env
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const DEFAULT_ADMIN = {
  username: process.env.ADMIN_USERNAME || "admin",
  password: process.env.ADMIN_PASSWORD || "admin123"
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = await Admin.findOne({ username: DEFAULT_ADMIN.username });
    if (existing) {
      console.log("Admin user already exists.");
      process.exit(0);
      return;
    }
    await Admin.create(DEFAULT_ADMIN);
    console.log("Default admin created:", DEFAULT_ADMIN.username);
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
