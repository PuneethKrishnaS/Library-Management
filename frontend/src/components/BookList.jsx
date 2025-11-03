import React, { useState, useEffect, Component } from "react";
import api from "../services/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Heart, Grid, List } from "lucide-react";
import { useDebounce } from "use-debounce";
import { toast } from "sonner";

// Error Boundary Component
class BookListErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Alert variant="destructive">
          <AlertDescription>
            Something went wrong: {this.state.error?.message || "Unknown error"}
            . Please try refreshing the page.
          </AlertDescription>
        </Alert>
      );
    }
    return this.props.children;
  }
}

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const [genreFilter, setGenreFilter] = useState("all"); // Changed default to "all"
  const [yearMin, setYearMin] = useState("");
  const [yearMax, setYearMax] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [sortOrder, setSortOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("table");
  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favorites")) || []
  );
  const [selectedBook, setSelectedBook] = useState(null);
  const limit = 10;

  useEffect(() => {
    fetchBooks();
  }, [page]);

  useEffect(() => {
    let filtered = books;
    if (debouncedSearch) {
      const lowerSearch = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (book) =>
          book.title.toLowerCase().includes(lowerSearch) ||
          book.author.toLowerCase().includes(lowerSearch) ||
          book.genre.toLowerCase().includes(lowerSearch)
      );
    }
    if (genreFilter !== "all") {
      filtered = filtered.filter((book) => book.genre === genreFilter);
    }
    if (yearMin) {
      filtered = filtered.filter(
        (book) => book.publicationYear >= parseInt(yearMin)
      );
    }
    if (yearMax) {
      filtered = filtered.filter(
        (book) => book.publicationYear <= parseInt(yearMax)
      );
    }
    filtered.sort((a, b) => {
      const aValue = a[sortBy] || "";
      const bValue = b[sortBy] || "";
      if (sortBy === "publicationYear" || sortBy === "available") {
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      }
      return sortOrder === "asc"
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    });
    setFilteredBooks(filtered);
  }, [
    debouncedSearch,
    genreFilter,
    yearMin,
    yearMax,
    sortBy,
    sortOrder,
    books,
  ]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/books?page=${page}&limit=${limit}`);
      setBooks(res.data.books || []);
      setFilteredBooks(res.data.books || []);
      setTotal(res.data.total || 0);
      setError("");
    } catch (err) {
      const msg =
        err.response?.status === 500
          ? "Server error. Please check the backend logs."
          : err.response?.data.msg || "Failed to fetch books";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (bookId) => {
    try {
      console.log("Borrowing book with ID:", bookId); // Debug log
      const res = await api.post("/transactions/borrow", { bookId });
      toast.success(res.data.msg || "Book borrowed successfully");
      fetchBooks(); // Refresh book list
    } catch (error) {
      console.error("Error borrowing book:", error.response?.data);
      toast.error(error.response?.data?.msg || "Failed to borrow book");
    }
  };

  const toggleFavorite = (bookId) => {
    const newFavorites = favorites.includes(bookId)
      ? favorites.filter((id) => id !== bookId)
      : [...favorites, bookId];
    setFavorites(newFavorites);
    localStorage.setItem("favorites", JSON.stringify(newFavorites));
    toast.success(
      newFavorites.includes(bookId)
        ? "Added to favorites"
        : "Removed from favorites"
    );
  };

  const handleViewDetails = (book) => {
    setSelectedBook(book);
  };

  const pages = Math.ceil(total / limit);

  return (
    <BookListErrorBoundary>
      <div className="container mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Available Books</h2>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>
              {error}{" "}
              <Button variant="link" onClick={fetchBooks}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap gap-4 mb-4">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search by title, author, or genre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mb-2"
              aria-label="Search books"
            />
          </div>
          <div className="w-40">
            <Select value={genreFilter} onValueChange={setGenreFilter}>
              <SelectTrigger aria-label="Filter by genre">
                <SelectValue placeholder="Filter by genre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                <SelectItem value="Fiction">Fiction</SelectItem>
                <SelectItem value="Non-Fiction">Non-Fiction</SelectItem>
                <SelectItem value="Sci-Fi">Sci-Fi</SelectItem>
                <SelectItem value="Mystery">Mystery</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-24">
            <Input
              type="number"
              placeholder="Year min"
              value={yearMin}
              onChange={(e) => setYearMin(e.target.value)}
              aria-label="Minimum publication year"
            />
          </div>
          <div className="w-24">
            <Input
              type="number"
              placeholder="Year max"
              value={yearMax}
              onChange={(e) => setYearMax(e.target.value)}
              aria-label="Maximum publication year"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setSearch("");
              setGenreFilter("all");
              setYearMin("");
              setYearMax("");
            }}
          >
            Clear Filters
          </Button>
        </div>
        <div className="flex justify-between mb-4">
          <div className="flex gap-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40" aria-label="Sort by">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">Title</SelectItem>
                <SelectItem value="author">Author</SelectItem>
                <SelectItem value="publicationYear">
                  Publication Year
                </SelectItem>
                <SelectItem value="available">Available Copies</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              aria-label={`Sort order: ${
                sortOrder === "asc" ? "ascending" : "descending"
              }`}
            >
              {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
            </Button>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setViewMode(viewMode === "table" ? "grid" : "table")}
            aria-label={`Switch to ${
              viewMode === "table" ? "grid" : "table"
            } view`}
          >
            {viewMode === "table" ? (
              <Grid className="h-4 w-4" />
            ) : (
              <List className="h-4 w-4" />
            )}
          </Button>
        </div>
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : filteredBooks.length === 0 ? (
          <Alert className="mb-4">
            <AlertDescription>
              {debouncedSearch || genreFilter !== "all" || yearMin || yearMax
                ? "No books match your filters."
                : "No books available. Contact an admin to add books."}
            </AlertDescription>
          </Alert>
        ) : viewMode === "table" ? (
          <div className="overflow-x-auto rounded-md border mb-4">
            <Table aria-label="Available books">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Title</TableHead>
                  <TableHead scope="col">Author</TableHead>
                  <TableHead scope="col">Genre</TableHead>
                  <TableHead scope="col">ISBN</TableHead>
                  <TableHead scope="col">Publication Year</TableHead>
                  <TableHead scope="col">Available</TableHead>
                  <TableHead scope="col">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBooks.map((book) => (
                  <TableRow key={book._id}>
                    <TableCell>
                      <a
                        href={`/books/${book._id}`}
                        className="text-blue-600 hover:underline"
                      >
                        {book.title}
                      </a>
                    </TableCell>
                    <TableCell>{book.author}</TableCell>
                    <TableCell>{book.genre}</TableCell>
                    <TableCell>{book.isbn}</TableCell>
                    <TableCell>{book.publicationYear}</TableCell>
                    <TableCell>{book.available}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {book.available > 0 ? (
                          <Button
                            onClick={() => handleBorrow(book._id)}
                            variant="outline"
                          >
                            Borrow
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            onClick={async () => {
                              try {
                                await api.post("/notifications/subscribe", {
                                  bookId: book._id,
                                });
                                toast.success(
                                  "You’ll be notified when this book is available!"
                                );
                              } catch (err) {
                                toast.error(
                                  err.response?.data.msg ||
                                    "Failed to subscribe to notifications"
                                );
                              }
                            }}
                          >
                            Notify Me
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleFavorite(book._id)}
                          aria-label={
                            favorites.includes(book._id)
                              ? "Remove from favorites"
                              : "Add to favorites"
                          }
                        >
                          <Heart
                            className={
                              favorites.includes(book._id)
                                ? "fill-red-500 text-red-500"
                                : ""
                            }
                          />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
            {filteredBooks.map((book) => (
              <div
                key={book._id}
                className="border rounded-md p-4 bg-card text-card-foreground"
              >
                <a
                  href={`/books/${book._id}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  {book.title}
                </a>
                <p className="text-sm text-muted-foreground">{book.author}</p>
                <p className="text-sm">{book.genre}</p>
                <p className="text-sm">Year: {book.publicationYear}</p>
                <p className="text-sm">Available: {book.available}</p>
                <div className="mt-2 flex gap-2">
                  {book.available > 0 ? (
                    <Button
                      onClick={() => handleBorrow(book._id)}
                      variant="outline"
                      size="sm"
                    >
                      Borrow
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        try {
                          await api.post("/notifications/subscribe", {
                            bookId: book._id,
                          });
                          toast.success(
                            "You’ll be notified when this book is available!"
                          );
                        } catch (err) {
                          toast.error(
                            err.response?.data.msg ||
                              "Failed to subscribe to notifications"
                          );
                        }
                      }}
                    >
                      Notify Me
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleFavorite(book._id)}
                    aria-label={
                      favorites.includes(book._id)
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                  >
                    <Heart
                      className={
                        favorites.includes(book._id)
                          ? "fill-red-500 text-red-500"
                          : ""
                      }
                    />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination aria-label="Book list pagination">
          <PaginationContent>
            {page > 1 && (
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={() => setPage(page - 1)}
                  aria-label="Previous page"
                />
              </PaginationItem>
            )}
            {[...Array(pages)].map((_, i) => (
              <PaginationItem key={i + 1}>
                <PaginationLink
                  href="#"
                  isActive={i + 1 === page}
                  onClick={() => setPage(i + 1)}
                  aria-label={`Page ${i + 1}`}
                  aria-current={i + 1 === page ? "page" : undefined}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            {page < pages && (
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={() => setPage(page + 1)}
                  aria-label="Next page"
                />
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      </div>
    </BookListErrorBoundary>
  );
};

export default BookList;
