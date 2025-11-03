import Book from "../models/Book.js";
import Transaction from "../models/Transaction.js";

export const getAllBooks = async (req, res) => {
  const { page = 1, limit = 10, search } = req.query;
  const skip = (page - 1) * limit;

  try {
    let query = {};
    if (search) {
      query.$text = { $search: search };
    }

    const books = await Book.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ title: 1 });

    const total = await Book.countDocuments(query);
    res.json({ books, total, page });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const addBook = async (req, res) => {
  const { title, author, isbn, genre, publicationYear, quantity } = req.body;
  try {
    if (!title || !author || !isbn || !genre || !publicationYear || !quantity) {
      return res.status(400).json({ msg: "All fields are required" });
    }
    const book = new Book({
      title,
      author,
      isbn,
      genre,
      publicationYear,
      quantity,
      available: quantity,
    });
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ msg: "Book not found" });
    }
    res.json(book);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getBookHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ book: req.params.id })
      .populate("user", "username email")
      .sort({ borrowDate: -1 })
      .limit(10);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const updateBook = async (req, res) => {
  try {
    const { title, author, isbn, genre, publicationYear, quantity } = req.body;
    if (!title && !author && !isbn && !genre && !publicationYear && !quantity) {
      return res.status(400).json({ msg: "At least one field is required to update" });
    }
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ msg: "Book not found" });
    res.json(book);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ msg: "Book not found" });
    res.json({ msg: "Book deleted" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getTopBorrowedBooks = async (req, res) => {
  try {
    const topBooks = await Transaction.aggregate([
      {
        $match: { status: "borrowed" },
      },
      {
        $group: {
          _id: "$book",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 5,
      },
      {
        $lookup: {
          from: "books",
          localField: "_id",
          foreignField: "_id",
          as: "book",
        },
      },
      {
        $unwind: "$book",
      },
      {
        $project: {
          _id: "$book._id",
          book: {
            title: "$book.title",
            author: "$book.author",
            genre: "$book.genre",
            publicationYear: "$book.publicationYear",
          },
          count: 1,
        },
      },
    ]);

    res.json(topBooks);
  } catch (err) {
    console.error("Error fetching top borrowed books:", err.message);
    res.status(500).json({ msg: "Server error while fetching top borrowed books" });
  }
};

export const getBooksByGenre = async (req, res) => {
  try {
    const genreStats = await Book.aggregate([
      { $group: { _id: "$genre", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json(genreStats);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getBookAvailabilityStats = async (req, res) => {
  try {
    const totalBooks = await Book.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$quantity" },
          available: { $sum: "$available" },
        },
      },
    ]);

    const stats =
      totalBooks.length > 0
        ? {
            total: totalBooks[0].total,
            available: totalBooks[0].available,
            borrowed: totalBooks[0].total - totalBooks[0].available,
          }
        : { total: 0, available: 0, borrowed: 0 };

    res.json(stats);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getMonthlyAdditions = async (req, res) => {
  try {
    const monthlyStats = await Book.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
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

