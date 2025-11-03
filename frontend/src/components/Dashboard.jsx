import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../services/api";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

const Dashboard = () => {
  const [role, setRole] = useState("");
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState("");
  const [stats, setStats] = useState({ borrowedCount: 0, overdueCount: 0 });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      console.log('Decoded token:', decoded);
      setRole(decoded.user?.role || "");
      setUserId(decoded.user?.id || "");
      setUsername(decoded.user?.username || "User"); // Now includes username from token

      // Fetch user stats
      api.get("/users/me/stats").then((res) => {
        setStats(res.data);
      }).catch((err) => {
        console.error("Failed to fetch stats:", err);
      });
    }
  }, []);

  return (
    <div className="container mx-auto p-6">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Welcome, {username}!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Your role: {role.charAt(0).toUpperCase() + role.slice(1)}. Manage your library activities below.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/books">
              <Button>View Books</Button>
            </Link>
            <Link to="/borrowed">
              <Button variant="outline">My Borrowed Books</Button>
            </Link>
            {role === "admin" && (
              <>
                <Link to="/add-book">
                  <Button variant="secondary">Add Book</Button>
                </Link>
                <Link to="/admin">
                  <Button variant="destructive">Admin Panel</Button>
                </Link>
              </>
            )}
          </div>
          {/* Quick Stats */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Borrowed Books</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.borrowedCount}</p>
                <p className="text-xs text-muted-foreground">Active borrows</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Overdue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.overdueCount}</p>
                <p className="text-xs text-muted-foreground">Return soon to avoid fines</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;