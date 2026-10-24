"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";

function Mark() {
  return (
    <span className="brand-mark shrink-0" aria-hidden="true">
      <img src="/logo.png" alt="Partsly" className="h-6 w-6 object-contain rounded-md inline-block" />
    </span>
  );
}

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
      <div className="relative w-full max-w-sm rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 shadow-2xl space-y-6">
        {/* Close Modal Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 text-gray-400 hover:text-[var(--text)] text-base font-bold transition-colors"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Brand Header Lockup */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Mark />
            <span className="text-xl font-extrabold tracking-tight text-[var(--text)]">
              partsly<span className="text-[var(--accent)]">.in</span>
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-[var(--text)]">
            {mode === "login" ? "Sign In" : "Create Account"}
          </h2>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--surface-2)] p-1 border border-[var(--line)]">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`rounded-xl py-2 text-xs font-bold transition-all ${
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
            className={`rounded-xl py-2 text-xs font-bold transition-all ${
              mode === "signup"
                ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            Register
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-400 font-medium">
            ⚠️ {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-400 font-medium">
            ✓ {successMsg}
          </div>
        )}

        {/* Commercial Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === "signup" && (
            <div>
              <label className="block mb-1.5 font-bold text-[var(--text)]">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Ganen Karthik"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-3 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block mb-1.5 font-bold text-[var(--text)]">Email or Mobile Phone Number</label>
            <input
              type="text"
              required
              placeholder="e.g. 9014808515 or name@domain.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-3 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5 font-bold">
              <label className="text-[var(--text)]">Password</label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-[var(--muted)] hover:text-[var(--text)] font-normal"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-3 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[var(--accent)] py-3.5 text-xs font-bold text-white shadow-md hover:opacity-95 transition-transform active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Processing...</span>
              </>
            ) : mode === "login" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Commercial Disclaimer */}
        <p className="text-[11px] text-[var(--muted)] text-center leading-relaxed">
          By continuing, you agree to Partsly&apos;s <span className="underline cursor-pointer">Conditions of Use</span> and <span className="underline cursor-pointer">Privacy Notice</span>.
        </p>

        {/* Footer Link */}
        <div className="border-t border-[var(--line)] pt-3 text-center">
          <p className="text-[11px] text-[var(--muted)]">
            Official hardware supply desk • Instant GST Invoicing
          </p>
        </div>
      </div>
    </div>
  );
}
