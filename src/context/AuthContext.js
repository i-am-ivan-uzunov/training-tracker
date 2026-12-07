import { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { AUTH_ENDPOINT, SUPABASE_ANON_KEY } from "../config/supabase";

const SESSION_KEY = "training_tracker_session";

const AuthContext = createContext(null);

const authHeaders = (accessToken) => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
});

const mapSupabaseUser = (sbUser) => {
  if (!sbUser) return null;
  const email = typeof sbUser.email === "string" ? sbUser.email : "";
  const fallbackName = email ? email.split("@")[0] : "Athlete";
  const metadata = sbUser.user_metadata || {};

  return {
    id: sbUser.id,
    email,
    name:
      typeof metadata.name === "string" && metadata.name.trim()
        ? metadata.name.trim()
        : fallbackName,
    photoUrl:
      typeof metadata.photoUrl === "string" ? metadata.photoUrl.trim() : "",
  };
};

const parseAuthError = async (response) => {
  try {
    const data = await response.json();
    return (
      data?.msg ||
      data?.error_description ||
      data?.message ||
      data?.error ||
      `Authentication failed (${response.status})`
    );
  } catch {
    return `Authentication failed (${response.status})`;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [openDrawerFn, setOpenDrawerFn] = useState(null);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const raw = await SecureStore.getItemAsync(SESSION_KEY);
        if (!raw) {
          return;
        }

        const saved = JSON.parse(raw);
        if (!saved?.access_token) {
          await SecureStore.deleteItemAsync(SESSION_KEY);
          return;
        }

        const response = await fetch(`${AUTH_ENDPOINT}/user`, {
          method: "GET",
          headers: authHeaders(saved.access_token),
        });

        if (response.ok) {
          const sbUser = await response.json();
          setAccessToken(saved.access_token);
          setUser(mapSupabaseUser(sbUser));
        } else if (saved.refresh_token) {
          const refreshRes = await fetch(
            `${AUTH_ENDPOINT}/token?grant_type=refresh_token`,
            {
              method: "POST",
              headers: authHeaders(),
              body: JSON.stringify({ refresh_token: saved.refresh_token }),
            },
          );

          if (refreshRes.ok) {
            const refreshed = await refreshRes.json();
            await SecureStore.setItemAsync(
              SESSION_KEY,
              JSON.stringify({
                access_token: refreshed.access_token,
                refresh_token: refreshed.refresh_token,
              }),
            );
            setAccessToken(refreshed.access_token);
            setUser(mapSupabaseUser(refreshed.user));
          } else {
            await SecureStore.deleteItemAsync(SESSION_KEY);
          }
        } else {
          await SecureStore.deleteItemAsync(SESSION_KEY);
        }
      } catch {
        await SecureStore.deleteItemAsync(SESSION_KEY);
      } finally {
        setInitializing(false);
      }
    };

    restoreSession();
  }, []);

  const persistSession = async (sessionPayload) => {
    if (!sessionPayload?.access_token) {
      return;
    }

    await SecureStore.setItemAsync(
      SESSION_KEY,
      JSON.stringify({
        access_token: sessionPayload.access_token,
        refresh_token: sessionPayload.refresh_token || "",
      }),
    );
    setAccessToken(sessionPayload.access_token);
    setUser(mapSupabaseUser(sessionPayload.user));
  };

  const login = async (credentials, secondArg) => {
    const rawEmail =
      typeof credentials === "string" ? credentials : credentials?.email;
    const rawPassword =
      typeof credentials === "string"
        ? secondArg || ""
        : credentials?.password || "";
    const cleanEmail =
      typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    const response = await fetch(`${AUTH_ENDPOINT}/token?grant_type=password`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        email: cleanEmail,
        password: rawPassword,
      }),
    });

    if (!response.ok) {
      throw new Error(await parseAuthError(response));
    }

    const data = await response.json();
    await persistSession(data);
  };

  const register = async (payload) => {
    const dataObj = payload && typeof payload === "object" ? payload : {};
    const cleanEmail =
      typeof dataObj.email === "string"
        ? dataObj.email.trim().toLowerCase()
        : "";
    const cleanName =
      typeof dataObj.name === "string" ? dataObj.name.trim() : "";
    const cleanPhotoUrl =
      typeof dataObj.photoUrl === "string" ? dataObj.photoUrl.trim() : "";
    const password =
      typeof dataObj.password === "string" ? dataObj.password : "";

    const response = await fetch(`${AUTH_ENDPOINT}/signup`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        email: cleanEmail,
        password,
        data: {
          name: cleanName,
          photoUrl: cleanPhotoUrl,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(await parseAuthError(response));
    }

    const data = await response.json();

    if (data?.access_token) {
      await persistSession(data);
    } else {
      await login({ email: cleanEmail, password });
    }
  };

  const updateProfile = async ({ name, photoUrl }) => {
    if (!user) return;
    const cleanName = typeof name === "string" ? name.trim() : user.name;
    const cleanPhotoUrl =
      typeof photoUrl === "string" ? photoUrl.trim() : user.photoUrl || "";

    if (!cleanName) return;

    if (accessToken) {
      const response = await fetch(`${AUTH_ENDPOINT}/user`, {
        method: "PUT",
        headers: authHeaders(accessToken),
        body: JSON.stringify({
          data: {
            name: cleanName,
            photoUrl: cleanPhotoUrl,
          },
        }),
      });

      if (response.ok) {
        const sbUser = await response.json();
        setUser(mapSupabaseUser(sbUser));
        return;
      }
    }

    setUser((prev) =>
      prev ? { ...prev, name: cleanName, photoUrl: cleanPhotoUrl } : prev,
    );
  };

  const updateName = async (newName) => {
    await updateProfile({ name: newName, photoUrl: user?.photoUrl || "" });
  };

  const logout = async () => {
    try {
      if (accessToken) {
        await fetch(`${AUTH_ENDPOINT}/logout`, {
          method: "POST",
          headers: authHeaders(accessToken),
        });
      }
    } catch {
    } finally {
      await SecureStore.deleteItemAsync(SESSION_KEY);
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        initializing,
        login,
        register,
        logout,
        updateName,
        updateProfile,
        openDrawerFn,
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
