"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { DEFAULT_AVATAR_SRC } from "@/data/avatars";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "customer";
  avatar?: string;
}

interface AuthContextType {
  user: UserSession | null;
  isAdmin: boolean;
  token: string | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "signup";
  sessionExpiredMessage: string | null;
  openAuthModal: (mode?: "login" | "signup") => void;
  closeAuthModal: () => void;
  triggerSessionExpired: (message?: string) => void;
  login: (identifier: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (name: string, identifier: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateAvatar: (avatarUrl: string) => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup">("login");
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);

  const triggerSessionExpired = (message?: string) => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem("partsly_user_session");
      localStorage.removeItem("partsly_auth_token");
    } catch {
      // ignore storage errors
    }
    setSessionExpiredMessage(message || "Your session has expired. Please sign in to resume.");
    setAuthModalMode("login");
    setIsAuthModalOpen(true);
  };

  // Load session from secure HTTP-only cookie on mount
  useEffect(() => {
    async function verifySession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            const userWithAvatar = {
              ...data.user,
              avatar: data.user.avatar || DEFAULT_AVATAR_SRC,
            };
            setUser(userWithAvatar);
            try {
              localStorage.setItem("partsly_user_session", JSON.stringify(userWithAvatar));
            } catch {
              // ignore
            }
            return;
          }
        }
        // If unauthenticated on server, revoke client session
        try {
          localStorage.removeItem("partsly_user_session");
        } catch {
          // ignore
        }
        setUser(null);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    verifySession();
  }, []);

  // Strict Admin authorization check: strictly derives from verified user.role === 'admin'
  const isAdmin = Boolean(user && user.role === "admin");

  const openAuthModal = (mode: "login" | "signup" = "login") => {
    setAuthModalMode(mode);
    setSessionExpiredMessage(null);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setSessionExpiredMessage(null);
  };

  const login = async (identifier: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (data.success && data.user) {
        const userWithAvatar = {
          ...data.user,
          avatar: data.user.avatar || DEFAULT_AVATAR_SRC,
        };
        setUser(userWithAvatar);
        setToken(data.token);
        try {
          localStorage.setItem("partsly_user_session", JSON.stringify(userWithAvatar));
          localStorage.setItem("partsly_auth_token", data.token);
        } catch {
          // ignore storage errors
        }
        closeAuthModal();
        return { success: true, message: data.message || "Logged in successfully" };
      } else {
        return { success: false, message: data.message || "Invalid credentials" };
      }
    } catch (err: any) {
      return { success: false, message: err.message || "Network error during login" };
    }
  };

  const signup = async (name: string, identifier: string, password: string) => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, identifier, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (data.success && data.user) {
        const userWithAvatar = {
          ...data.user,
          avatar: data.user.avatar || DEFAULT_AVATAR_SRC,
        };
        setUser(userWithAvatar);
        setToken(data.token);
        try {
          localStorage.setItem("partsly_user_session", JSON.stringify(userWithAvatar));
          localStorage.setItem("partsly_auth_token", data.token);
        } catch {
          // ignore storage errors
        }
        closeAuthModal();
        return { success: true, message: data.message || "Account created successfully" };
      } else {
        return { success: false, message: data.message || "Failed to create account" };
      }
    } catch (err: any) {
      return { success: false, message: err.message || "Network error during sign up" };
    }
  };

  const updateAvatar = async (avatarUrl: string): Promise<boolean> => {
    try {
      setUser((prev) => (prev ? { ...prev, avatar: avatarUrl } : null));
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("partsly_user_session");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            parsed.avatar = avatarUrl;
            localStorage.setItem("partsly_user_session", JSON.stringify(parsed));
          } catch {
            // ignore
          }
        }
      }
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: avatarUrl }),
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem("partsly_user_session");
      localStorage.removeItem("partsly_auth_token");
    } catch {
      // ignore storage errors
    }
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        token,
        isLoading,
        isAuthModalOpen,
        authModalMode,
        sessionExpiredMessage,
        openAuthModal,
        closeAuthModal,
        triggerSessionExpired,
        login,
        signup,
        logout,
        updateAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
