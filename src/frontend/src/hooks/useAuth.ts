import { useCallback, useState } from "react";

const DEMO_SESSION_KEY = "bikeride_demo_session";
const ADMIN_SESSION_KEY = "bikeride_admin_session";
const DEMO_PRINCIPAL = "demo-user-bikeride-7x2k9p";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

function loadSession(): boolean {
  try {
    return localStorage.getItem(DEMO_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

function loadAdminSession(): boolean {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

let globalLoggedIn = loadSession();
let globalIsAdmin = loadAdminSession();
const authListeners: Set<() => void> = new Set();

function notifyAuthListeners() {
  for (const fn of authListeners) fn();
}

export function useAuth() {
  const [, forceUpdate] = useState(0);

  const rerender = useCallback(() => forceUpdate((n) => n + 1), []);

  useState(() => {
    authListeners.add(rerender);
    return () => authListeners.delete(rerender);
  });

  const isAuthenticated = globalLoggedIn;
  const isAdmin = globalIsAdmin;

  const login = useCallback(() => {
    try {
      localStorage.setItem(DEMO_SESSION_KEY, "true");
    } catch {
      // ignore
    }
    globalLoggedIn = true;
    notifyAuthListeners();
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
    globalLoggedIn = false;
    notifyAuthListeners();
  }, []);

  /** Returns true on success, false on invalid credentials */
  const adminLogin = useCallback(
    (username: string, password: string): boolean => {
      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        try {
          localStorage.setItem(ADMIN_SESSION_KEY, "true");
        } catch {
          // ignore
        }
        globalIsAdmin = true;
        notifyAuthListeners();
        return true;
      }
      return false;
    },
    [],
  );

  const adminLogout = useCallback(() => {
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    globalIsAdmin = false;
    notifyAuthListeners();
  }, []);

  return {
    identity: isAuthenticated ? { principal: DEMO_PRINCIPAL } : null,
    loginStatus: isAuthenticated ? "success" : "idle",
    isLoginSuccess: isAuthenticated,
    isAuthenticated,
    isLoading: false,
    isAdmin,
    principalId: isAuthenticated ? DEMO_PRINCIPAL : null,
    login,
    logout,
    adminLogin,
    adminLogout,
  };
}
