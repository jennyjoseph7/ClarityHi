import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/auth';
import { LoginCredentials, RegisterData, AuthState } from '@/types/auth';
import { User } from '@/types/user';
import {
  setToken,
  setRefreshToken,
  removeToken,
  getToken,
  setUser as setStoredUser,
  getUser as getStoredUser,
} from '@/utils/storage';
import { ROUTES } from '@/utils/constants';

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(getStoredUser<User>());
  const [token, setTokenState] = useState<string | null>(getToken());
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const isAuthenticated = !!token && !!user;

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = getToken();
      if (storedToken) {
        try {
          const currentUser = await authApi.getCurrentUser();
          setUser(currentUser);
          setStoredUser(currentUser);
        } catch {
          removeToken();
          setTokenState(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await authApi.login(credentials);
    setToken(response.access_token);
    if (response.refresh_token) {
      setRefreshToken(response.refresh_token);
    }
    setTokenState(response.access_token);

    const currentUser = await authApi.getCurrentUser();
    setUser(currentUser);
    setStoredUser(currentUser);

    // Redirect based on role
    if (currentUser.role_name === 'admin') {
      navigate(ROUTES.ADMIN_DASHBOARD);
    } else if (currentUser.role_name === 'recruiter') {
      navigate(ROUTES.RECRUITER_DASHBOARD);
    } else {
      navigate(ROUTES.CANDIDATE_DASHBOARD);
    }
  }, [navigate]);

  const register = useCallback(async (data: RegisterData) => {
    await authApi.register(data);
    // After registration, automatically log in
    await login({ email: data.email, password: data.password });
  }, [login]);

  const logout = useCallback(() => {
    removeToken();
    setTokenState(null);
    setUser(null);
    navigate(ROUTES.LOGIN);
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
