import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { UserProfile, UserRole } from '../types/crm';
import { apiClient } from '../api/client';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check if token exists on load
    const token = localStorage.getItem('token');
    if (token) {
      apiClient<{ success: boolean; data: any }>('/auth/me')
        .then((res) => {
          if (res.success) {
            setUser({
              name: `${res.data.firstName} ${res.data.lastName}`,
              email: res.data.email,
              role: res.data.roleName || res.data.role,
              avatar: `${res.data.firstName[0]}${res.data.lastName[0]}`.toUpperCase(),
              clinic: 'Main Campus (Roseville)'
            });
            setIsAuthenticated(true);
          }
        })
        .catch(() => {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password?: string) => {
    try {
      const res = await apiClient<{ success: boolean; data: { token: string; user: any } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: password || 'password123' }) // fallback for dummy UI
      });
      
      if (res.success) {
        localStorage.setItem('token', res.data.token);
        setUser({
          name: `${res.data.user.firstName} ${res.data.user.lastName}`,
          email: res.data.user.email,
          role: res.data.user.role,
          avatar: `${res.data.user.firstName[0]}${res.data.user.lastName[0]}`.toUpperCase(),
          clinic: 'Main Campus (Roseville)'
        });
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
