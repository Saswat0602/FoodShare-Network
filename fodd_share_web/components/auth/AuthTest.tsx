"use client"

import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export function AuthTest() {
  const { isAuthenticated, user, token, refreshToken, isLoading } = useSelector((state: RootState) => state.auth);

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Authentication Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="font-medium">Authenticated:</span>
            <span className={isAuthenticated ? 'text-green-600' : 'text-red-600'}>
              {isAuthenticated ? 'Yes' : 'No'}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="font-medium">Loading:</span>
            <span className={isLoading ? 'text-yellow-600' : 'text-gray-600'}>
              {isLoading ? 'Yes' : 'No'}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="font-medium">Access Token:</span>
            <span className="text-sm text-gray-600">
              {token ? `${token.substring(0, 20)}...` : 'None'}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="font-medium">Refresh Token:</span>
            <span className="text-sm text-gray-600">
              {refreshToken ? `${refreshToken.substring(0, 20)}...` : 'None'}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="font-medium">User:</span>
            <span className="text-sm text-gray-600">
              {user ? user.email : 'None'}
            </span>
          </div>
        </div>
        
        <div className="pt-4 border-t">
          <h4 className="font-medium mb-2">LocalStorage Check:</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Refresh Token:</span>
              <span className="text-gray-600">
                {typeof window !== 'undefined' && localStorage.getItem('refreshToken') 
                  ? 'Present' 
                  : 'Not found'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Access Token:</span>
              <span className="text-gray-600">
                {typeof window !== 'undefined' && localStorage.getItem('accessToken') 
                  ? 'Present' 
                  : 'Not found'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
