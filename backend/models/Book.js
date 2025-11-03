import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, required: true, unique: true },
    genre: {
      type: String,
      enum: ["Fiction", "Non-Fiction", "Sci-Fi", "Mystery", "Other"],
      default: "Other",
    },
    publicationYear: { type: Number, min: 1900, max: new Date().getFullYear() },
    quantity: { type: Number, default: 1, min: 1 },
    available: { type: Number, default: 1, min: 0 },
  },
  { timestamps: true }
);

// Compound index for efficient queries
bookSchema.index({ genre: 1, publicationYear: -1 });

const Book = mongoose.model("Book", bookSchema);
export default Book;
