import React, { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

const RoleCheck = () => {
  const [tokenInfo, setTokenInfo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const decoded = jwtDecode(token);
        console.log('Decoded token:', decoded);
        setTokenInfo(decoded);
      } else {
        setError('No token found in localStorage');
      }
    } catch (err) {
      setError('Error decoding token: ' + err.message);
      console.error('Token decode error:', err);
    }
  }, []);

  return (
    <div className="container mx-auto p-6">
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>JWT Token Information</CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-red-500">{error}</div>
          ) : tokenInfo ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold">User ID:</h3>
                <p>{tokenInfo.user?.id || 'Not found'}</p>
              </div>
              <div>
                <h3 className="font-bold">Role:</h3>
                <p>{tokenInfo.user?.role || 'Not found'}</p>
              </div>
              <div>
                <h3 className="font-bold">Raw Token Data:</h3>
                <pre className="bg-gray-100 p-2 rounded overflow-auto">
                  {JSON.stringify(tokenInfo, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div>Loading token information...</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleCheck;