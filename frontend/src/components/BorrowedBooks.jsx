import React, { useState, useEffect } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const BorrowedBooks = () => {
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      fetchBorrowed();
    }
  }, [navigate]);

  const fetchBorrowed = async () => {
    setLoading(true);
    try {
      const res = await api.get("/transactions/my-borrowed");
      setTransactions(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data.msg || "Failed to fetch borrowed books");
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (transactionId) => {
    try {
      const res = await api.post("/transactions/return", { transactionId });
      toast.success(
        `Fine: $${res.data.fine || 0}. The book has been successfully returned.`
      );
      fetchBorrowed();
    } catch (err) {
      toast.error(err.response?.data.msg || "Failed to return book");
    }
  };

  

  return (
    <div className="container mx-auto p-6 bg-background text-foreground">
      <h2 className="text-2xl font-bold mb-4">My Borrowed Books</h2>
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {loading ? (
        <div className="flex justify-center items-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : transactions.length === 0 ? (
        <Alert className="mb-4">
          <AlertDescription>
            No borrowed books currently. Borrow some from the book list!
          </AlertDescription>
        </Alert>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book Title</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fine</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => {
                const isOverdue = new Date(tx.dueDate) < new Date();
                return (
                  <TableRow
                    key={tx._id}
                    className={isOverdue ? "bg-red-100 dark:bg-red-900" : ""}
                  >
                    <TableCell>{tx.book.title}</TableCell>
                    <TableCell>
                      {new Date(tx.dueDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {isOverdue
                        ? "Overdue"
                        : tx.status.charAt(0).toUpperCase() +
                          tx.status.slice(1)}
                    </TableCell>
                    <TableCell>${tx.fine || 0}</TableCell>
                    <TableCell>
                      {tx.status === "borrowed" && (
                        <Button
                          onClick={() => handleReturn(tx._id)}
                          variant="outline"
                        >
                          Return
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default BorrowedBooks;