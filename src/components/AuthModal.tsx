"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Lock,
  Truck,
  Shield,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PartslyLogo } from "@/components/ui/PartslyLogo";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalMode, sessionExpiredMessage, login, signup } = useAuth();

  // Navigation state: "login" | "register"
  const [view, setView] = useState<"login" | "register">("login");

  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Sync mode when opened externally
  useEffect(() => {
    if (authModalMode === "signup") {
      setView("register");
    } else {
      setView("login");
    }
    setErrorMsg("");
    setSuccessMsg("");
  }, [authModalMode, isAuthModalOpen]);

  // Keyboard Escape listener to dismiss modal
  useEffect(() => {
    if (!isAuthModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const isPhoneNumber = /^[0-9+\s-]{6,15}$/.test(identifier.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setErrorMsg("Please enter your email or mobile phone number.");
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    if (view === "register") {
      if (!name.trim()) {
        setErrorMsg("Please enter your full name.");
        return;
      }
      if (password.length < 8) {
        setErrorMsg("Password must be at least 8 characters long.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (view === "login") {
        const res = await login(cleanIdentifier, password);
        if (!res.success) {
          setErrorMsg(res.message || "Invalid credentials. Please try again.");
        } else {
          setSuccessMsg("Login successful! Welcome back.");
          setTimeout(() => closeAuthModal(), 600);
        }
      } else {
        // Register view
        const res = await signup(name.trim(), cleanIdentifier, password);
        if (!res.success) {
          setErrorMsg(res.message || "Could not create account. Please try again.");
        } else {
          setSuccessMsg("Account created successfully!");
          setTimeout(() => closeAuthModal(), 600);
        }
      }
    } catch {
      setErrorMsg("An unexpected network error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200 select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="relative w-full max-w-[420px] rounded-3xl bg-white border border-[#171717]/10 shadow-[0_24px_64px_rgba(0,0,0,0.18)] p-6 sm:p-8 space-y-5 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Soft Ambient Accent */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-36 rounded-full bg-gradient-to-b from-[#FF6A00]/10 via-[#FFA24C]/5 to-transparent blur-2xl" />

        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          data-testid="auth-modal-close-button"
          className="absolute top-5 right-5 z-20 w-8 h-8 rounded-full bg-[#F8F9FA] hover:bg-[#FFF0E4] text-[#525252] hover:text-[#FF6A00] border border-[#171717]/8 transition-all flex items-center justify-center cursor-pointer shadow-2xs group"
          aria-label="Close"
        >
          <X className="w-4 h-4 group-hover:scale-110 transition-transform" />
        </button>

        {/* Brand Header */}
        <div className="text-center space-y-1.5 pt-1 relative z-10">
          <div className="inline-flex items-center justify-center select-none mb-1">
            <PartslyLogo size="sm" />
          </div>

          <h2 className="text-xl font-heading font-black text-[#171717] tracking-tight">
            {view === "login" ? "Sign In to Partsly" : "Create Partsly Account"}
          </h2>
          <p className="text-xs text-[#525252] font-sans leading-relaxed max-w-[320px] mx-auto">
            {view === "login"
              ? "Access component orders, tracking & GST invoices"
              : "Join 10,000+ makers & engineering teams across India"}
          </p>
        </div>

        {/* Feedback Alerts */}
        {sessionExpiredMessage && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-900 font-medium font-sans flex items-start gap-2 animate-in fade-in duration-200">
            <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span className="leading-snug">{sessionExpiredMessage}</span>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium font-sans flex items-start gap-2 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="leading-snug">{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 font-medium font-sans flex items-start gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span className="leading-snug">{successMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {view === "register" && (
            <div>
              <label className="block text-xs font-heading font-bold text-[#171717] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                required
                className="w-full h-11 rounded-xl border border-[#171717]/15 bg-[#FAFAFA] px-3.5 text-xs text-[#171717] placeholder:text-[#94A3B8] hover:border-[#171717]/30 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white focus:outline-none transition-all font-sans shadow-2xs"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-heading font-bold text-[#171717] mb-1.5">
              Email or Mobile Phone Number
            </label>
            <div className="relative flex items-center">
              {isPhoneNumber && (
                <div className="absolute left-3 flex items-center gap-1.5 text-xs font-heading font-bold text-[#171717] pointer-events-none border-r border-[#171717]/15 pr-2">
                  <span>+91</span>
                </div>
              )}
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={isPhoneNumber ? "98765 43210" : "Mobile number or email address"}
                required
                className={`w-full h-11 rounded-xl border border-[#171717]/15 bg-[#FAFAFA] text-xs text-[#171717] placeholder:text-[#94A3B8] hover:border-[#171717]/30 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white focus:outline-none transition-all font-sans shadow-2xs ${
                  isPhoneNumber ? "pl-20 pr-3.5" : "px-3.5"
                }`}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-heading font-bold text-[#171717]">
                {view === "register" ? "Create Password" : "Password"}
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] font-heading font-semibold text-[#737373] hover:text-[#FF6A00] cursor-pointer transition-colors flex items-center gap-1"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={view === "register" ? "At least 8 characters" : "Enter your password"}
              required
              minLength={view === "register" ? 8 : undefined}
              className="w-full h-11 rounded-xl border border-[#171717]/15 bg-[#FAFAFA] px-3.5 text-xs text-[#171717] placeholder:text-[#94A3B8] hover:border-[#171717]/30 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white focus:outline-none transition-all font-mono shadow-2xs"
            />
          </div>

          {/* E-Commerce Compliance Notice */}
          <p className="text-[11px] text-[#737373] leading-tight">
            By continuing, you agree to Partsly&apos;s{" "}
            <Link href="/terms" className="text-[#FF6A00] font-semibold hover:underline" onClick={closeAuthModal}>
              Terms of Use
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-[#FF6A00] font-semibold hover:underline" onClick={closeAuthModal}>
              Privacy Policy
            </Link>.
          </p>

          {/* Primary High-Contrast Action Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 rounded-xl bg-[#FF6A00] hover:bg-[#E65F00] text-white font-heading font-black text-sm shadow-[0_4px_16px_rgba(255,106,0,0.32)] hover:shadow-[0_6px_22px_rgba(255,106,0,0.42)] transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer btn-electric-sweep"
          >
            {isSubmitting ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Please wait...</span>
              </>
            ) : view === "register" ? (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Sign In to Partsly</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* 1-Click Google Sign-In with Official Google "G" Badge */}
        <div className="space-y-4 relative z-10 pt-1">
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-[#171717]/10" />
            <span className="absolute bg-white px-3 text-[11px] font-heading font-bold text-[#8A8A8A]">
              OR
            </span>
          </div>

          <a
            href="/api/auth/google"
            className="w-full h-11 rounded-xl bg-white hover:bg-[#F8F9FA] border border-[#171717]/15 hover:border-[#171717]/30 text-xs font-heading font-bold text-[#171717] transition-all flex items-center justify-center gap-2.5 shadow-2xs hover:shadow-xs active:scale-[0.99] cursor-pointer group"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </a>
        </div>

        {/* Mode Switcher */}
        <div className="pt-2 text-center space-y-2.5 border-t border-[#171717]/8 relative z-10">
          {view === "login" ? (
            <div className="text-xs text-[#525252]">
              New to Partsly?{" "}
              <button
                type="button"
                onClick={() => {
                  setView("register");
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="font-bold text-[#FF6A00] hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </div>
          ) : (
            <div className="text-xs text-[#525252]">
              Existing customer?{" "}
              <button
                type="button"
                onClick={() => {
                  setView("login");
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="font-bold text-[#FF6A00] hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </div>
          )}
        </div>

        {/* E-Commerce Trust Badges */}
        <div className="pt-2 border-t border-[#171717]/8 flex items-center justify-center gap-3 text-[10px] font-heading font-semibold text-[#737373]">
          <div className="flex items-center gap-1">
            <Shield className="w-3 h-3 text-[#FF6A00]" />
            <span>Verified Components</span>
          </div>
          <span className="text-[#171717]/20">•</span>
          <div className="flex items-center gap-1">
            <Lock className="w-3 h-3 text-[#FF6A00]" />
            <span>256-Bit SSL</span>
          </div>
          <span className="text-[#171717]/20">•</span>
          <div className="flex items-center gap-1">
            <Truck className="w-3 h-3 text-[#FF6A00]" />
            <span>Tracked Dispatch</span>
          </div>
        </div>
      </div>
    </div>
  );
}
