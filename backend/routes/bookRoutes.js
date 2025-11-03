import express from "express";
import * as bookController from "../controllers/bookController.js";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";

const router = express.Router();

router.get("/", auth, bookController.getAllBooks);
router.post("/", auth, role(["admin"]), bookController.addBook);
router.get("/:id", auth, bookController.getBookById);
router.get("/:id/history", auth, bookController.getBookHistory);
router.put("/:id", auth, role(["admin"]), bookController.updateBook);
router.delete("/:id", auth, role(["admin"]), bookController.deleteBook);
router.get("/top", auth, role(["admin"]), bookController.getTopBorrowedBooks);
router.get("/stats/genre", auth, role(["admin"]), bookController.getBooksByGenre);
router.get("/stats/availability", auth, role(["admin"]), bookController.getBookAvailabilityStats);
router.get("/stats/monthly", auth, role(["admin"]), bookController.getMonthlyAdditions);

export default router;