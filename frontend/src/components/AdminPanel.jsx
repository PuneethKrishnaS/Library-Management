import React, { useState, useEffect } from "react";
import api from "../services/api";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { toast } from "sonner";

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [topBooks, setTopBooks] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [genreStats, setGenreStats] = useState([]);
  const [availabilityStats, setAvailabilityStats] = useState({});
  const [monthlyBooks, setMonthlyBooks] = useState([]);
  const [transactionStats, setTransactionStats] = useState({});
  const [monthlyTransactions, setMonthlyTransactions] = useState([]);
  const [fineStats, setFineStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  // Colors for charts
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        api.get("/users").then((res) => ({ key: "users", data: res.data })),
        api.get("/books/top").then((res) => ({ key: "topBooks", data: res.data })),
        api.get("/transactions/overdue").then((res) => ({ key: "overdue", data: res.data })),
        api.get("/books/stats/genre").then((res) => ({
          key: "genreStats",
          data: res.data.map((item, index) => ({
            name: item._id,
            value: item.count,
            color: COLORS[index % COLORS.length],
          })),
        })),
        api.get("/books/stats/availability").then((res) => ({
          key: "availabilityStats",
          data: res.data,
        })),
        api.get("/books/stats/monthly").then((res) => ({ key: "monthlyBooks", data: res.data })),
        api.get("/transactions/stats").then((res) => ({ key: "transactionStats", data: res.data })),
        api.get("/transactions/stats/monthly").then((res) => ({
          key: "monthlyTransactions",
          data: res.data,
        })),
        api.get("/transactions/stats/fines").then((res) => ({ key: "fineStats", data: res.data })),
      ]);

      const newErrors = {};
      results.forEach((result) => {
        if (result.status === "fulfilled") {
          const { key, data } = result.value;
          switch (key) {
            case "users":
              setUsers(data);
              break;
            case "topBooks":
              setTopBooks(data);
              break;
            case "overdue":
              setOverdue(data);
              break;
            case "genreStats":
              setGenreStats(data);
              break;
            case "availabilityStats":
              setAvailabilityStats(data);
              break;
            case "monthlyBooks":
              setMonthlyBooks(data);
              break;
            case "transactionStats":
              setTransactionStats(data);
              break;
            case "monthlyTransactions":
              setMonthlyTransactions(data);
              break;
            case "fineStats":
              setFineStats(data);
              break;
            default:
              break;
          }
        } else {
          const err = result.reason;
          newErrors[err.config.url] = err.response?.data?.msg || "Failed to fetch data";
          console.error(`Error fetching ${err.config.url}:`, err);
          toast.error(`Error fetching ${err.config.url}: ${newErrors[err.config.url]}`);
        }
      });

      setErrors(newErrors);
    } catch (err) {
      console.error("Unexpected error in fetchData:", err);
      toast.error("Unexpected error while fetching data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <a
          href="/admin/users"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Manage Users
        </a>
      </div>

      {/* Error Alerts */}
      {Object.keys(errors).length > 0 && (
        <div className="mb-6">
          {Object.entries(errors).map(([url, msg]) => (
            <Alert key={url} variant="destructive" className="mb-2">
              <AlertDescription>{msg}</AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Dashboard Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Books</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availabilityStats.total || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {availabilityStats.available || 0} available, {availabilityStats.borrowed || 0} borrowed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {users.filter((u) => u.role === "admin").length} admins,{" "}
              {users.filter((u) => u.role === "user").length} regular users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Fines Collected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${fineStats.totalFines || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              From {fineStats.count || 0} overdue returns
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Book Distribution by Genre</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {genreStats.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genreStats}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {genreStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground">No genre data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Book Additions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {monthlyBooks.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlyBooks}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#8884d8"
                      activeDot={{ r: 8 }}
                      name="Books Added"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground">No monthly book data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transaction Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {transactionStats.borrowed || transactionStats.returned || transactionStats.overdue ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: "Borrowed", value: transactionStats.borrowed || 0 },
                      { name: "Returned", value: transactionStats.returned || 0 },
                      { name: "Overdue", value: transactionStats.overdue || 0 },
                    ]}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#8884d8" name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground">No transaction data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {monthlyTransactions.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlyTransactions}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#82ca9d"
                      activeDot={{ r: 8 }}
                      name="Transactions"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground">No monthly transaction data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables Section */}
      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="topBooks">Top Borrowed Books</TabsTrigger>
          <TabsTrigger value="overdue">Overdue Transactions</TabsTrigger>
        </TabsList>
        <TabsContent value="users">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <TableRow key={user._id}>
                      <TableCell>{user.username}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      No users available
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="topBooks">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Borrows</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topBooks.length > 0 ? (
                  topBooks.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell>{item.book.title}</TableCell>
                      <TableCell>{item.book.author}</TableCell>
                      <TableCell>{item.count}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">
                      No top borrowed books available
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="overdue">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Days Overdue</TableHead>
                  <TableHead>Fine</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overdue.length > 0 ? (
                  overdue.map((tx) => {
                    const daysOverdue = Math.ceil(
                      (new Date() - new Date(tx.dueDate)) / (1000 * 60 * 60 * 24)
                    );
                    return (
                      <TableRow key={tx._id}>
                        <TableCell>{tx.user?.username || "Unknown"}</TableCell>
                        <TableCell>{tx.book?.title || "Unknown"}</TableCell>
                        <TableCell>{new Date(tx.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell>{daysOverdue > 0 ? daysOverdue : 0}</TableCell>
                        <TableCell>${tx.fine || (daysOverdue > 0 ? daysOverdue : 0)}</TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      No overdue transactions available
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPanel;