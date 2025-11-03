import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

dotenv.config();

export const register = async (req, res) => {
  const { username, email, password, role = "user" } = req.body;
  try {
    if (!username || !email || !password) {
      return res.status(400).json({ msg: "Please provide username, email, and password" });
    }
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: "User with this email already exists" });

    user = await User.findOne({ username });
    if (user) return res.status(400).json({ msg: "Username already taken" });

    user = new User({ username, email, password, role });
    await user.save();

    const payload = { user: { id: user.id, role: user.role, username: user.username } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ msg: "Please provide email and password" });
    }
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const payload = { user: { id: user.id, role: user.role, username: user.username } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { username, email, role, password } = req.body;
    if (!username && !email && !role && !password) {
      return res.status(400).json({ msg: "At least one field is required to update" });
    }
    const updateData = { username, email, role };

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json({ msg: "User deleted" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getUserActivity = async (req, res) => {
  try {
    const userId = req.params.id;
    const transactions = await Transaction.find({ user: userId })
      .populate("book")
      .sort({ borrowDate: -1 })
      .limit(10);

    const stats = {
      borrowed: await Transaction.countDocuments({ user: userId, status: "borrowed" }),
      returned: await Transaction.countDocuments({ user: userId, status: "returned" }),
      overdue: await Transaction.countDocuments({
        user: userId,
        status: "borrowed",
        dueDate: { $lt: new Date() },
      }),
      totalFines: await Transaction.aggregate([
        { $match: { user: mongoose.Types.ObjectId(userId), fine: { $gt: 0 } } },
        { $group: { _id: null, total: { $sum: "$fine" } } },
      ]).then((result) => (result.length > 0 ? result[0].total : 0)),
    };

    res.json({ transactions, stats });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const borrowedCount = await Transaction.countDocuments({ user: userId, status: "borrowed" });
    const overdueCount = await Transaction.countDocuments({
      user: userId,
      status: "borrowed",
      dueDate: { $lt: new Date() },
    });
    const recentActivity = await Transaction.find({ user: userId })
      .sort({ borrowDate: -1 })
      .limit(5)
      .populate("book");
    res.json({ borrowedCount, overdueCount, recentActivity });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};