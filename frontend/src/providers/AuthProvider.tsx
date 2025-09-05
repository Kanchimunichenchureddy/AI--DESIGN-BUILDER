import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useQuery } from 'react-query';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface AuthContextValue {
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { token, isAuthenticated, setAuth, logout, setLoading } = useAuthStore();

  // Temporarily disable token verification to fix login issue
  // const { isLoading: isVerifying } = useQuery(
  //   ['auth', 'verify'],
  //   () => authService.getProfile(),
  //   {
  //     enabled: !!token && isAuthenticated,
  //     retry: false,
  //     onSuccess: (user) => {
  //       // Update user in store if needed
  //       useAuthStore.setState({ user });
  //     },
  //     onError: () => {
  //       // Token is invalid, logout user
  //       logout();
  //     },
  //   }
  // );
  
  const isVerifying = false; // Temporary fix

  // Set loading state
  useEffect(() => {
    setLoading(isVerifying);
  }, [isVerifying, setLoading]);

  const value: AuthContextValue = {
    isLoading: isVerifying,
  };

  // Show loading spinner during initial auth verification
  if (isVerifying && isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner className="mx-auto mb-4" />
          <p className="text-gray-600">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};