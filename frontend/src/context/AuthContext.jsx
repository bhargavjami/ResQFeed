import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, getDashboardPath } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const persistAuth = (token, userData) => {
    localStorage.setItem('resqfeed_token', token);
    localStorage.setItem('resqfeed_user', JSON.stringify(userData));
    setUser(userData);
  };

  const clearAuth = () => {
    localStorage.removeItem('resqfeed_token');
    localStorage.removeItem('resqfeed_user');
    setUser(null);
  };

  const initAuth = useCallback(async () => {
    const token = localStorage.getItem('resqfeed_token');
    const storedUser = localStorage.getItem('resqfeed_user');

    if (!token || !storedUser) {
      setLoading(false);
      return;
    }

    try {
      const response = await authService.getMe();
      setUser(response.data.user);
    } catch {
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const login = async (credentials) => {
    setError(null);
    const response = await authService.login(credentials);
    persistAuth(response.data.token, response.data.user);
    return response.data.user;
  };

  const register = async (userData) => {
    setError(null);
    const response = await authService.register(userData);
    persistAuth(response.data.token, response.data.user);
    return response.data.user;
  };

  const logout = () => {
    clearAuth();
  };

  const getRedirectPath = () => (user ? getDashboardPath(user.role) : '/login');

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        setError,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        getRedirectPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
