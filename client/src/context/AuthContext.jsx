import { createContext, useContext, useState, useEffect } from 'react';
import { mockUser } from '../data/mockData';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('smartpharma_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Demo login — accepts any credentials
    await new Promise(r => setTimeout(r, 1000));
    const u = { ...mockUser, email };
    setUser(u);
    localStorage.setItem('smartpharma_user', JSON.stringify(u));
    return u;
  };

  const register = async (data) => {
    await new Promise(r => setTimeout(r, 1000));
    const u = { ...mockUser, ...data, _id: 'u_new' };
    setUser(u);
    localStorage.setItem('smartpharma_user', JSON.stringify(u));
    return u;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('smartpharma_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
