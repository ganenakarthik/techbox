"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function Mark() {
  return (
    <span className="brand-mark shrink-0" aria-hidden="true">
      <img src="/logo.png" alt="Partsly" className="h-8 w-8 object-contain rounded-md inline-block" />
    </span>
  );
}

export default function LoginPage() {
  const { login, signup } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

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
          setTimeout(() => router.push("/"), 800);
        }
      } else {
        const res = await signup(name, identifier, password);
        if (!res.success) {
          setErrorMsg(res.message);
        } else {
          setSuccessMsg(res.message);
          setTimeout(() => router.push("/"), 800);
        }
      }
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="wrap py-12 flex items-center justify-center">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Emblem Logo Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <Mark />
            <div className="text-left line-height-1">
              <span className="text-2xl font-black tracking-tight text-[var(--text)] block">
                partsly<span className="text-[var(--accent)]">.in</span>
              </span>
              <span className="text-xs font-semibold text-[#0080ff] tracking-wider uppercase block">
                hardware network
              </span>
            </div>
          </Link>
        </div>

        {/* Amazon / Flipkart Style Auth Card */}
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
            <h1 className="text-2xl font-black text-[var(--text)]">
              {mode === "login" ? "Sign In" : "Create Account"}
            </h1>
            <span className="text-xs text-[var(--muted)] font-medium">
              Hardware Portal
            </span>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--surface-2)] p-1 border border-[var(--line)]">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`rounded-xl py-2.5 text-xs font-bold transition-all ${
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
              className={`rounded-xl py-2.5 text-xs font-bold transition-all ${
                mode === "signup"
                  ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Create Account
            </button>
          </div>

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
                placeholder="e.g. 9876543210 or name@domain.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-3 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
              <p className="mt-1 text-[10px] text-[var(--muted)]">
                Enter your 10-digit Indian mobile number or registered email address.
              </p>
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
                "Create your Partsly account"
              )}
            </button>
          </form>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed text-center">
            By continuing, you agree to Partsly&apos;s <span className="underline cursor-pointer">Conditions of Use</span> and <span className="underline cursor-pointer">Privacy Notice</span>.
          </p>

          <div className="border-t border-[var(--line)] pt-4 text-center">
            <p className="text-[11px] text-[var(--muted)]">
              Questions? Contact WhatsApp Support at <span className="font-bold text-[var(--text)]">+91 70326 35858</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
