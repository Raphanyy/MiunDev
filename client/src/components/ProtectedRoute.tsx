import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

interface UserProfile {
  id: number;
  username: string;
  email: string;
  displayName?: string;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [, setLocation] = useLocation();
  const [isChecking, setIsChecking] = useState(true);

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('auth_token');
  };

  // Verify user authentication
  const { data: userProfile, isLoading, error } = useQuery<UserProfile>({
    queryKey: ['/api/profile'],
    queryFn: async () => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No token found');
      }
      
      const response = await fetch('/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Authentication failed');
      }
      
      return response.json();
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!isLoading) {
      setIsChecking(false);
      
      if (error || !userProfile) {
        // Clear invalid token
        localStorage.removeItem('auth_token');
        localStorage.removeItem('currentUser');
        
        // Redirect to landing page
        setLocation('/');
      }
    }
  }, [isLoading, error, userProfile, setLocation]);

  // Show loading while checking authentication
  if (isChecking || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-miun-black via-miun-dark to-miun-black flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="text-miun-text-secondary">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  // Show error state if authentication failed
  if (error || !userProfile) {
    return null; // User will be redirected
  }

  // Render protected content
  return <>{children}</>;
}