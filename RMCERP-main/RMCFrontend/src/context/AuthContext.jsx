import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      applyTheme(currentUser.tenantColor);
    }
    setLoading(false);
  }, []);

  const applyTheme = (color) => {
    if (color) {
      document.documentElement.style.setProperty('--primary-color', color);
    } else {
      document.documentElement.style.setProperty('--primary-color', '#0d6efd'); // Default blue
    }
  };

  const login = async (username, password) => {
    try {
      const data = await authService.login(username, password);
      const userData = {
        username,
        role: data.role,
        name: data.name,
        tenantId: data.tenantId,
        tenantName: data.tenantName,
        tenantLogo: data.tenantLogo,
        tenantColor: data.tenantColor
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      applyTheme(data.tenantColor);
      
      toast.success(`Welcome to ${data.tenantName || 'Hospital ERP'}, ${data.name}!`);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed. Please check your credentials.';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    document.documentElement.style.removeProperty('--primary-color');
    toast.success('Logged out successfully');
  };

  const hasRole = (roles) => {
    if (!user) return false;
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  };

  const value = {
    user,
    loading,
    login,
    logout,
    hasRole,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
