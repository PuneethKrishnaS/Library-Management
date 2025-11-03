import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import Book from "../models/Book.js";
import User from "../models/User.js";

export const borrowBook = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { bookId } = req.body;
    const userId = req.user.id;

    // Validate bookId
    if (!bookId) {
      throw new Error("bookId is required");
    }
    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      throw new Error("Invalid bookId format");
    }

    // Check if user exists
    const user = await User.findById(userId).session(session);
    if (!user) {
      throw new Error("User not found");
    }

    // Check book availability
    const book = await Book.findById(bookId).session(session);
    if (!book) {
      throw new Error("Book not found");
    }
    if (book.available <= 0) {
      throw new Error("Book is not available for borrowing");
    }

    // Check if user already borrowed this book
    const existingBorrow = await Transaction.findOne({
      user: userId,
      book: bookId,
      status: "borrowed",
    }).session(session);
    if (existingBorrow) {
      throw new Error("You have already borrowed this book");
    }

    const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 2 weeks

    const transaction = new Transaction({ user: userId, book: bookId, dueDate });
    await transaction.save({ session });

    book.available -= 1;
    await book.save({ session });

    user.borrowedBooks.push(transaction._id);
    await user.save({ session });

    await session.commitTransaction();
    res.status(201).json(transaction);
  } catch (err) {
    await session.abortTransaction();
    console.error("Borrow error:", err.message);
    res.status(400).json({ msg: err.message });
  } finally {
    session.endSession();
  }
};

export const returnBook = async (req, res) => {
  const { transactionId } = req.body;
  const userId = req.user.id;

  try {
    if (!transactionId || !mongoose.Types.ObjectId.isValid(transactionId)) {
      return res.status(400).json({ msg: "Valid transactionId is required" });
    }
    const transaction = await Transaction.findById(transactionId).populate("book");
    if (
      !transaction ||
      transaction.user.toString() !== userId ||
      transaction.status === "returned"
    ) {
      return res.status(400).json({ msg: "Invalid transaction" });
    }

    const now = new Date();
    transaction.returnDate = now;
    transaction.status = "returned";

    if (now > transaction.dueDate) {
      const daysOverdue = Math.ceil(
        (now - transaction.dueDate) / (1000 * 60 * 60 * 24)
      );
      transaction.fine = daysOverdue * 1;
    }

    await transaction.save();

    const book = transaction.book;
    book.available += 1;
    await book.save();

    const user = await User.findById(userId);
    user.borrowedBooks = user.borrowedBooks.filter(
      (id) => id.toString() !== transactionId
    );
    await user.save();

    res.json({ msg: "Book returned", fine: transaction.fine });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getOverdue = async (req, res) => {
  try {
    const overdue = await Transaction.find({
      status: "borrowed",
      dueDate: { $lt: new Date() },
    }).populate("user book");
    res.json(overdue);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getTransactionStats = async (req, res) => {
  try {
    const stats = await Transaction.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const formattedStats = {};
    stats.forEach((stat) => {
      formattedStats[stat._id] = stat.count;
    });

    res.json(formattedStats);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getMonthlyTransactions = async (req, res) => {
  try {
    const monthlyStats = await Transaction.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$borrowDate" },
            month: { $month: "$borrowDate" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 },
    ]);

    const formattedStats = monthlyStats.map((stat) => ({
      month: `${stat._id.year}-${stat._id.month}`,
      count: stat.count,
    }));

    res.json(formattedStats);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getFineStats = async (req, res) => {
  try {
    const fineStats = await Transaction.aggregate([
      { $match: { fine: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          totalFines: { $sum: "$fine" },
          count: { $sum: 1 },
        },
      },
    ]);

    const stats =
      fineStats.length > 0
        ? {
            totalFines: fineStats[0].totalFines,
            count: fineStats[0].count,
            averageFine: fineStats[0].totalFines / fineStats[0].count,
          }
        : { totalFines: 0, count: 0, averageFine: 0 };

    res.json(stats);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getMyBorrowedBooks = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactions = await Transaction.find({
      user: userId,
      status: "borrowed",
    })
      .populate("book")
      .sort({ borrowDate: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};