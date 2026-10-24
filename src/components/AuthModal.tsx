"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalMode, login, signup } = useAuth();

  const [mode, setMode] = useState<"login" | "signup">(authModalMode);
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const res = await login(identifier, password);
        if (!res.success) {
          setErrorMsg(res.message);
        } else {
          setSuccessMsg(res.message);
          setTimeout(() => {
            closeAuthModal();
          }, 600);
        }
      } else {
        const res = await signup(name, identifier, password);
        if (!res.success) {
          setErrorMsg(res.message);
        } else {
          setSuccessMsg(res.message);
          setTimeout(() => {
            closeAuthModal();
          }, 600);
        }
      }
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="relative w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7 shadow-2xl space-y-5">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--text)] p-1 rounded-lg hover:bg-[var(--surface-2)] transition-colors"
          aria-label="Close"
        >
          <svg className="w-5 h-5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Brand Header */}
        <div className="text-center space-y-1.5 pt-1">
          <div className="inline-flex items-center gap-2">
            <span className="brand-mark shrink-0 shadow-sm">
              <img src="/logo.png" alt="Partsly" className="h-full w-full object-contain rounded-md" />
            </span>
            <div className="text-left leading-none">
              <span className="text-xl font-bold tracking-tight text-[var(--text)]">Partsly</span>
              <span className="block text-[10px] font-semibold text-[#0070f3]">hardware network</span>
            </div>
          </div>
          <h2 className="text-xl font-bold text-[var(--text)] pt-2">
            {mode === "login" ? "Sign in to Partsly" : "Create your account"}
          </h2>
          <p className="text-xs text-[var(--muted)]">
            {mode === "login"
              ? "Access hardware catalog, order tracking, and quotes."
              : "Order components, PCB fabrication, and 3D printing."}
          </p>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-2)] p-1 border border-[var(--line)]">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`rounded-lg py-2 text-xs font-bold transition-all ${
              mode === "login"
                ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`rounded-lg py-2 text-xs font-bold transition-all ${
              mode === "signup"
                ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 p-3 text-xs text-red-600 dark:text-red-400">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 p-3 text-xs text-emerald-600 dark:text-emerald-400">
            {successMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Karthik Ganen"
                required
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--text)] mb-1">
              Email or Mobile Number
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@example.com or 10-digit phone"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[var(--text)]">Password</label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-[var(--muted)] hover:text-[var(--text)]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[var(--accent)] py-2.5 text-xs font-bold text-white hover:bg-[var(--accent-hover)] transition-all shadow-sm disabled:opacity-50 mt-1"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing...</span>
              </span>
            ) : mode === "login" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Quick sole admin auto-fill helper for owner */}
        <div className="pt-2 text-center border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setIdentifier("ganenakartiks7@gmail.com");
              setPassword("AdminPartsly2026!");
            }}
            className="text-[11px] text-[var(--muted)] hover:text-[var(--accent)] transition-colors underline"
          >
            Owner quick login (Ganen Karthik)
          </button>
        </div>
      </div>
    </div>
  );
}
