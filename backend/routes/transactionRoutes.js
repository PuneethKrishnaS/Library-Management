import express from "express";
import * as transactionController from "../controllers/transactionController.js";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";

const router = express.Router();

router.post("/borrow", auth, role(["user", "admin"]), transactionController.borrowBook);
router.post("/return", auth, role(["user", "admin"]), transactionController.returnBook);
router.get("/overdue", auth, role(["admin"]), transactionController.getOverdue);
router.get("/stats", auth, role(["admin"]), transactionController.getTransactionStats);
router.get("/stats/monthly", auth, role(["admin"]), transactionController.getMonthlyTransactions);
router.get("/stats/fines", auth, role(["admin"]), transactionController.getFineStats);
router.get("/my-borrowed", auth, role(["user", "admin"]), transactionController.getMyBorrowedBooks);

export default router;