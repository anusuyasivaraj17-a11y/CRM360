import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('crm360_token');
      const storedUser = localStorage.getItem('crm360_user');
      if (token && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          // Verify token is still valid and refresh user data
          const { data } = await api.get('/auth/me');
          setUser(data.data);
          localStorage.setItem('crm360_user', JSON.stringify(data.data));
        } catch (err) {
          localStorage.removeItem('crm360_token');
          localStorage.removeItem('crm360_user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('crm360_token', data.data.token);
    localStorage.setItem('crm360_user', JSON.stringify(data.data));
    setUser(data.data);
    return data.data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('crm360_token', data.data.token);
    localStorage.setItem('crm360_user', JSON.stringify(data.data));
    setUser(data.data);
    return data.data;
  };

  const logout = () => {
    localStorage.removeItem('crm360_token');
    localStorage.removeItem('crm360_user');
    setUser(null);
  };

  const updateUserInContext = (updatedFields) => {
    const newUser = { ...user, ...updatedFields };
    setUser(newUser);
    localStorage.setItem('crm360_user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateUserInContext }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
