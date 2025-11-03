import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Loader2, ArrowLeft, Edit, BookOpen } from "lucide-react";
import { toast } from "sonner";

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [borrowHistory, setBorrowHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [activeBorrow, setActiveBorrow] = useState(null);

  useEffect(() => {
    const userString = localStorage.getItem("user");
    if (userString) {
      try {
        const user = JSON.parse(userString);
        setUserRole(user.role);
      } catch (e) {
        console.error("Failed to parse user data from localStorage", e);
        setUserRole(null);
      }
    }
    fetchBookDetails();
  }, [id]);

  const fetchBookDetails = async () => {
    try {
      setLoading(true);
      const [bookRes, historyRes] = await Promise.all([
        api.get(`/books/${id}`),
        api.get(`/books/${id}/history`),
      ]);
      setBook(bookRes.data);
      setBorrowHistory(historyRes.data);

      // Find active borrow for current user
      const currentUserId = JSON.parse(localStorage.getItem("user"))?._id;
      const active = historyRes.data.find(tx => tx.status === "borrowed" && tx.user._id === currentUserId);
      setActiveBorrow(active);
    } catch (error) {
      console.error("Error fetching book details:", error);
      toast.error("Failed to fetch book details");
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async () => {
    try {
      await api.post("/transactions/borrow", { bookId: id });
      toast.success("Book borrowed successfully");
      fetchBookDetails(); // Refresh data
    } catch (error) {
      console.error("Error borrowing book:", error);
      toast.error(error.response?.data?.msg || "Failed to borrow book");
    }
  };

  const handleReturn = async (transactionId) => {
    try {
      const res = await api.post("/transactions/return", { transactionId });
      toast.success(res.data.msg || `Book returned. Fine: $${res.data.fine || 0}`);
      fetchBookDetails(); // Refresh data
    } catch (error) {
      console.error("Error returning book:", error);
      toast.error(error.response?.data?.msg || "Failed to return book");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Book Not Found</h2>
          <Button onClick={() => navigate("/books")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Books
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/books")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Books
        </Button>
        {userRole === "admin" && (
          <Button variant="outline" className="ml-2" onClick={() => navigate(`/edit-book/${id}`)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Book
          </Button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{book.title}</CardTitle>
            <CardDescription>By {book.author}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <strong>Genre:</strong> <Badge variant="secondary">{book.genre}</Badge>
            </div>
            <div>
              <strong>Publication Year:</strong> {book.publicationYear}
            </div>
            <div>
              <strong>ISBN:</strong> {book.isbn}
            </div>
            <div className="flex items-center justify-between">
              <span>
                <strong>Available:</strong> {book.available} of {book.quantity}
              </span>
              <Badge variant={book.available > 0 ? "default" : "destructive"}>
                {book.available > 0 ? "Available" : "Unavailable"}
              </Badge>
            </div>
            {book.description && (
              <div>
                <strong>Description:</strong>
                <p className="text-sm text-muted-foreground mt-1">{book.description}</p>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <div>
              {userRole && userRole !== "admin" && book.available > 0 && !activeBorrow ? (
                <Button
                  className="w-full"
                  onClick={handleBorrow}
                >
                  <BookOpen className="mr-2 h-4 w-4" /> Borrow Book
                </Button>
              ) : (
                activeBorrow &&
                activeBorrow.user._id ===
                  JSON.parse(localStorage.getItem("user"))._id && (
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => handleReturn(activeBorrow._id)}
                  >
                    Return Book
                  </Button>
                )
              )}
            </div>
          </CardFooter>
        </Card>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Borrow History</CardTitle>
              <CardDescription>
                Recent transactions for this book
              </CardDescription>
            </CardHeader>
            <CardContent>
              {borrowHistory.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Borrowed</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {borrowHistory.map((transaction) => (
                        <TableRow key={transaction._id}>
                          <TableCell>{transaction.user?.username}</TableCell>
                          <TableCell>
                            {new Date(
                              transaction.borrowDate
                            ).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                transaction.status === "borrowed"
                                  ? "outline"
                                  : "secondary"
                              }
                              className={
                                transaction.status === "borrowed"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-green-100 text-green-800"
                              }
                            >
                              {transaction.status === "borrowed"
                                ? "Borrowed"
                                : "Returned"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-center py-4 text-gray-500">
                  No borrow history available
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;