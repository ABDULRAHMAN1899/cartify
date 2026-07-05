import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./auth-context.js";

const STORAGE_KEY = "cartify_auth";

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    return JSON.parse(raw);
  } catch {
    return { token: null, user: null };
  }
}

/**
 * Replaces Clerk: a small JWT-based auth context. The token is issued by
 * POST /api/auth/register or /api/auth/login and stored in localStorage so
 * it survives a page refresh. `getToken` is kept async (returning a Promise)
 * to match the shape of Clerk's `useAuth().getToken`, which is what every
 * data-fetching hook in this app was already written against.
 */
export function AuthProvider({ children }) {
  const [{ token, user }, setAuth] = useState(readStoredAuth);
  // No async init needed (state is read synchronously from localStorage),
  // so isLoaded is always true — kept as a value (not state) to match the
  // shape of Clerk's `isLoaded` that the rest of the app already expects.
  const isLoaded = true;

  useEffect(() => {
    if (token && user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [token, user]);

  const setSession = useCallback((nextToken, nextUser) => {
    setAuth({ token: nextToken, user: nextUser });
  }, []);

  const logout = useCallback(() => {
    setAuth({ token: null, user: null });
  }, []);

  const getToken = useCallback(async () => token, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      isSignedIn: Boolean(token && user),
      isLoaded,
      setSession,
      logout,
      getToken,
    }),
    [token, user, isLoaded, setSession, logout, getToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
