import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [openDrawerFn, setOpenDrawerFn] = useState(null);

  const login = async (email, password) => {
    const trimmedEmail = email.trim();
    const fallbackName = trimmedEmail.split("@")[0];
    setUser((prev) => ({
      name:
        prev?.email === trimmedEmail && prev?.name ? prev.name : fallbackName,
      email: trimmedEmail,
      photoUrl: prev?.email === trimmedEmail ? prev?.photoUrl || "" : "",
    }));
  };

  const register = async (name, email, password, photoUrl = "") => {
    setUser({
      name: name.trim(),
      email: email.trim(),
      photoUrl: photoUrl.trim(),
    });
  };

  const updateName = async (newName) => {
    const trimmedName = newName.trim();
    if (!trimmedName) {
      return;
    }
    setUser((prev) => (prev ? { ...prev, name: trimmedName } : prev));
  };

  const logout = async () => {
    setUser(null);
  };

  const openMenuDrawer = () => {
    if (openDrawerFn) {
      openDrawerFn();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        updateName,
        logout,
        openMenuDrawer,
        setOpenDrawerFn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
