import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('interntrack:unauthorized', handleUnauthorized);
    const token = localStorage.getItem('interntrack_token');
    if (!token) {
      setLoading(false);
      return () => window.removeEventListener('interntrack:unauthorized', handleUnauthorized);
    }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch((error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('interntrack_token');
        } else {
          setAuthError(error.response?.data?.message || 'Unable to verify your session with the API.');
        }
      })
      .finally(() => setLoading(false));
    return () => window.removeEventListener('interntrack:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    setAuthError('');
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('interntrack_token', data.token);
    setUser(data.user);
  };

  const register = async (name, email, password) => {
    setAuthError('');
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('interntrack_token', data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('interntrack_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, authError, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
