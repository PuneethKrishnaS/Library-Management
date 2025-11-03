import express from "express";
import * as notificationController from "../controllers/notificationController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, notificationController.getNotifications);
router.post("/", auth, notificationController.createNotification);
router.put("/:id", auth, notificationController.markNotificationAsRead);
router.delete("/:id", auth, notificationController.deleteNotification);

export default router;