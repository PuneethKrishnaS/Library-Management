import Notification from "../models/Notification.js";

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const createNotification = async (req, res) => {
  try {
    const { message, type, bookId, userId } = req.body;
    if (!message || !type || !userId) {
      return res.status(400).json({ msg: "Message, type, and userId are required" });
    }
    const newNotification = new Notification({ userId, bookId, message, type });
    const notification = await newNotification.save();
    res.json(notification);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const markNotificationAsRead = async (req, res) => {
  try {
    let notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ msg: "Notification not found" });
    if (notification.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }
    notification = await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ msg: "Notification not found" });
    if (notification.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }
    await notification.deleteOne();
    res.json({ msg: "Notification removed" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};