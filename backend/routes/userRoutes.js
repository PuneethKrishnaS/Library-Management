import express from "express";
import * as userController from "../controllers/userController.js";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";

const router = express.Router();

// Public authentication routes
router.post("/register", userController.register);
router.post("/login", userController.login);

// Protected user routes
router.get("/me", auth, userController.getMe);
router.get("/me/stats", auth, userController.getUserStats);

// Admin user management routes
router.get("/", auth, role(["admin"]), userController.getAllUsers);
router.get("/:id", auth, role(["admin"]), userController.getUserById);
router.put("/:id", auth, role(["admin"]), userController.updateUser);
router.delete("/:id", auth, role(["admin"]), userController.deleteUser);
router.get("/:id/activity", auth, role(["admin"]), userController.getUserActivity);

export default router;