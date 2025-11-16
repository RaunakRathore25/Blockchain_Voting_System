const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const User = require("./models/User");

const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/voting-system";

async function seedAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Check if admin exists
    const existingAdmin = await User.findOne({ email: "admin@voting.com" });
    if (existingAdmin) {
      console.log("🗑️ Deleting old admin...");
      await User.deleteMany({});
    }

    // Create fresh admin
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const admin = new User({
      username: "admin",
      email: "admin@voting.com",
      password: hashedPassword,
      role: "admin",
    });

    await admin.save();
    console.log("🎉 Admin user created successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding admin:", err);
    process.exit(1);
  }
}

seedAdmin();
