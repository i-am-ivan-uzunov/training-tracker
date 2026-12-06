import { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

const AuthContext = createContext(null);
const SESSION_KEY = "training_tracker_session_v1";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const storedSession = await SecureStore.getItemAsync(SESSION_KEY);
        if (storedSession) {
          const parsed = JSON.parse(storedSession);
          setUser(parsed.user || null);
          setToken(parsed.token || null);
        }
      } catch (e) {
        setUser(null);
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);

  const persistSession = async (sessionData) => {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(sessionData));
    setUser(sessionData.user);
    setToken(sessionData.token);
  };

  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const derivedName = cleanEmail.split("@")[0] || "Player";
    const fakeToken = `token_${Date.now()}`;
    const sessionData = {
      token: fakeToken,
      user: {
        name: derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
        email: cleanEmail,
      },
    };
    await persistSession(sessionData);
  };

  const register = async (name, email, password) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const fakeToken = `token_${Date.now()}`;
    const sessionData = {
      token: fakeToken,
      user: {
        name: cleanName,
        email: cleanEmail,
      },
    };
    await persistSession(sessionData);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
