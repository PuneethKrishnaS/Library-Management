import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createAdminUser = async () => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ email: "admin@library.com" });

    if (adminExists) {
      console.log("✅ Admin user already exists");
      await mongoose.connection.close();
      return;
    }

    // Create admin user
    const adminUser = new User({
      username: "admin",
      email: "admin@library.com",
      password: "admin123", // Will be hashed by pre-save hook
      role: "admin",
    });

    await adminUser.save();
    console.log("🎉 Admin user created successfully");

    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error creating admin user:", error);
    await mongoose.connection.close();
  }
};

createAdminUser();
