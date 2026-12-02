import { useCallback, useEffect, useState } from 'react';
import { getCurrentUserApi, loginUserApi, registerUserApi } from '../api/authApi';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('stt_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('stt_token'));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('stt_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('stt_token', nextToken);
    localStorage.setItem('stt_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('stt_token');
    localStorage.removeItem('stt_user');
    setToken(null);
    setUser(null);
  }, []);

  // Verify existing token on app mount
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUserApi();
        if (isMounted && data?.user) {
          setUser(data.user);
          localStorage.setItem('stt_user', JSON.stringify(data.user));
        }
      } catch {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [token, clearSession]);

  // Listen for global 401 unauthorized events from axiosClient
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUserApi(credentials);
      saveSession(data.token, data.user);
      return data;
    },
    [saveSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerUserApi(payload);
      saveSession(data.token, data.user);
      return data;
    },
    [saveSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
