"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { isSoleAdminIdentifier } from "@/lib/security";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "customer";
}

interface AuthContextType {
  user: UserSession | null;
  isAdmin: boolean;
  token: string | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "signup";
  openAuthModal: (mode?: "login" | "signup") => void;
  closeAuthModal: () => void;
  login: (identifier: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (name: string, identifier: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup">("login");

  // Load session from secure HTTP-only cookie on mount
  useEffect(() => {
    async function verifySession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            try {
              localStorage.setItem("partsly_user_session", JSON.stringify(data.user));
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
        // Fallback only for genuine offline state with strict role sanitize
        try {
          const savedUserRaw = localStorage.getItem("partsly_user_session");
          if (savedUserRaw) {
            const parsed = JSON.parse(savedUserRaw);
            // Sanitize: client cannot elevate itself to admin unless verified
            if (parsed.role === "admin" && !isSoleAdminIdentifier(parsed.email) && !isSoleAdminIdentifier(parsed.phone)) {
              parsed.role = "customer";
            }
            setUser(parsed);
          }
        } catch {
          setUser(null);
        }
      } finally {
        setIsLoading(false);
      }
    }

    verifySession();
  }, []);

  // Strict Admin authorization check: requires BOTH admin role AND matching admin identifier
  const isAdmin = Boolean(
    user &&
    user.role === "admin" &&
    (isSoleAdminIdentifier(user.email) || isSoleAdminIdentifier(user.phone))
  );

  const openAuthModal = (mode: "login" | "signup" = "login") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (identifier: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem("partsly_user_session", JSON.stringify(data.user));
        localStorage.setItem("partsly_auth_token", data.token);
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
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem("partsly_user_session", JSON.stringify(data.user));
        localStorage.setItem("partsly_auth_token", data.token);
        closeAuthModal();
        return { success: true, message: data.message || "Account created successfully" };
      } else {
        return { success: false, message: data.message || "Failed to create account" };
      }
    } catch (err: any) {
      return { success: false, message: err.message || "Network error during sign up" };
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("partsly_user_session");
    localStorage.removeItem("partsly_auth_token");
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
        openAuthModal,
        closeAuthModal,
        login,
        signup,
        logout,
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
