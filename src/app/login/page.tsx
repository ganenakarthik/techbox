"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LightRibbon, CircuitTraceAccent } from "@/components/ui/SignatureVisuals";
import { PartslyLogo } from "@/components/ui/PartslyLogo";
import { Gift, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const { login, signup } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Inspect Google OAuth error redirection
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const err = params.get("error");
      if (err === "google_unconfigured") {
        setErrorMsg("Google Sign-In is awaiting configuration. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in environment, or use Password sign in.");
      } else if (err === "access_denied") {
        setErrorMsg("Google sign-in was cancelled or your email is not authorized as a test user.");
      } else if (err === "google_auth_failed" || err === "google_auth_error") {
        setErrorMsg("Google authentication failed or was cancelled. You can sign in using Password credentials below.");
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setErrorMsg("Please enter your email or mobile phone number.");
      return;
    }

    if (mode === "forgot") {
      if (!cleanIdentifier.includes("@")) {
        setErrorMsg("Please enter a valid email address to receive the password reset link.");
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanIdentifier }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setSuccessMsg(data.message || "If an account exists, a password reset link has been dispatched to your email.");
        } else {
          setErrorMsg(data.message || "Could not request password reset. Please try again.");
        }
      } catch {
        setErrorMsg("Connection error. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    if (mode === "signup") {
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
      if (mode === "login") {
        const res = await login(cleanIdentifier, password);
        if (!res.success) {
          setErrorMsg(res.message || "Invalid credentials. Please try again.");
        } else {
          setSuccessMsg(res.message || "Login successful! Redirecting...");
          setTimeout(() => router.push("/"), 700);
        }
      } else {
        const res = await signup(name.trim(), cleanIdentifier, password);
        if (!res.success) {
          setErrorMsg(res.message || "Could not create account. Please try again.");
        } else {
          setSuccessMsg(res.message || "Account created successfully! Redirecting...");
          setTimeout(() => router.push("/"), 700);
        }
      }
    } catch {
      setErrorMsg("An unexpected connection error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[90vh] py-10 sm:py-16 px-4 sm:px-6 flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-white via-[#FFFBF8] to-[#FFF0E4] select-none">
      {/* Atmospheric Ambient Lighting Backdrops */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-[#FF6A00]/15 via-[#FFA24C]/10 to-transparent blur-3xl opacity-75" />
      <div className="pointer-events-none absolute bottom-10 right-10 w-[420px] h-[420px] rounded-full bg-[#FF6A00]/8 blur-3xl" />

      {/* Flowing Signature Light Ribbon & Circuit Traces */}
      <LightRibbon className="inset-0 w-full h-full opacity-40" intensity="normal" />
      <CircuitTraceAccent className="top-12 right-12 hidden lg:block text-[#FF6A00]/30" variant="corner" />

      {/* Primary Card */}
      <div className="w-full max-w-[440px] relative z-10 rounded-3xl bg-white/95 backdrop-blur-xl border border-[#171717]/10 p-6 sm:p-9 shadow-[0_24px_64px_rgba(0,0,0,0.08)]">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2">
                <PartslyLogo size="sm" />
              </div>
              <h1 className="text-xl sm:text-2xl font-heading font-black tracking-tight text-[#171717]">
                {mode === "login"
                  ? "Sign In to Partsly"
                  : mode === "signup"
                  ? "Create Maker Account"
                  : "Reset Password"}
              </h1>
              <p className="text-xs text-[#737373] mt-1 font-sans">
                {mode === "login"
                  ? "Access component orders, tracking & GST invoices"
                  : mode === "signup"
                  ? "Join 10,000+ Indian hardware engineers & makers"
                  : "Enter your registered email to receive a secure reset link"}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/25 text-[10px] font-heading font-extrabold text-[#FF6A00] uppercase tracking-wider flex-shrink-0 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
              <span>Secure Sign-In</span>
            </span>
          </div>

          {/* Welcome Promo Gift Banner */}
          {mode !== "forgot" && (
            <div className="rounded-2xl bg-gradient-to-r from-[#FFF5EE] via-[#FFF0E4] to-[#FFE8D6] border border-[#FF6B35]/25 p-3 flex items-center gap-3 shadow-2xs">
              <div className="w-8 h-8 rounded-xl bg-[#FF6B35] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Gift className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-heading font-extrabold text-[#C2410C]">
                  ₹200 Welcome Gift On Sign-Up
                </div>
                <p className="text-[10px] text-[#737373] font-sans truncate">
                  Sign in or register &amp; use code <span className="font-mono font-bold text-[#FF6B35]">WELCOME200</span> for ₹200 off your order!
                </p>
              </div>
            </div>
          )}

          {/* 1-Click Google Sign-In */}
          {mode !== "forgot" && (
            <div className="space-y-3 relative z-10">
              <a
                href="/api/auth/google"
                className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-neutral-50/80 border border-[#171717]/12 shadow-2xs hover:shadow-xs transition-all flex items-center justify-center gap-2.5 text-xs font-heading font-extrabold text-[#171717] cursor-pointer active:scale-[0.99]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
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

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#171717]/8" />
                <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-[#9E9E9E]">
                  or continue with credentials
                </span>
                <div className="flex-1 h-px bg-[#171717]/8" />
              </div>
            </div>
          )}

          {/* Mode Switcher Tabs or Back Button */}
          {mode === "forgot" ? (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-[#FF6B35] hover:text-[#E55A27] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#F8F9FA] p-1.5 border border-[#171717]/8 relative z-10">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className={`rounded-xl py-2 text-xs font-heading font-bold transition-all cursor-pointer ${
                  mode === "login"
                    ? "bg-white text-[#171717] shadow-xs font-extrabold border border-[#171717]/8"
                    : "text-[#737373] hover:text-[#171717]"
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
                className={`rounded-xl py-2 text-xs font-heading font-bold transition-all cursor-pointer ${
                  mode === "signup"
                    ? "bg-white text-[#171717] shadow-xs font-extrabold border border-[#171717]/8"
                    : "text-[#737373] hover:text-[#171717]"
                }`}
              >
                Register
              </button>
            </div>
          )}
              Register
            </button>
          </div>

          {/* Error & Success Feedback Banners */}
          {errorMsg && (
            <div className="rounded-2xl bg-red-50 border border-red-200/80 p-3.5 text-xs text-red-700 font-medium flex items-start gap-2.5 animate-in fade-in duration-200">
              <svg className="w-4 h-4 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="leading-tight">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200/80 p-3.5 text-xs text-emerald-800 font-medium flex items-start gap-2.5 animate-in fade-in duration-200">
              <svg className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span className="leading-tight">{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans relative z-10">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <label className="block font-heading font-bold text-[#171717]">Full Name</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ganen Karthik"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-2xl border border-[#171717]/12 bg-[#FAF8F5] pl-10 pr-4 py-3.5 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all shadow-2xs font-sans"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block font-heading font-bold text-[#171717]">
                {mode === "forgot" ? "Registered Account Email" : "Email or Mobile Phone Number"}
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </div>
                <input
                  id="login-identifier-input"
                  type={mode === "forgot" ? "email" : "text"}
                  required
                  placeholder={
                    mode === "forgot"
                      ? "e.g. name@college.edu or maker@company.com"
                      : "e.g. 9876543210 or name@college.edu"
                  }
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-2xl border border-[#171717]/12 bg-[#FAF8F5] pl-10 pr-4 py-3.5 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all shadow-2xs font-sans"
                />
              </div>
              <p className="text-[11px] text-[#737373]">
                {mode === "forgot"
                  ? "We'll send a one-time password reset link to this email address."
                  : "Enter your 10-digit Indian phone or university/work email."}
              </p>
            </div>

            {/* Password Input (Hidden in Forgot Password mode) */}
            {mode !== "forgot" && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center font-heading font-bold">
                  <label className="text-[#171717]">
                    {mode === "signup" ? "Create Password" : "Password"}
                  </label>
                  <div className="flex items-center gap-3">
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setErrorMsg("");
                          setSuccessMsg("");
                        }}
                        className="text-[11px] text-[#FF6B35] hover:underline font-semibold cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[11px] text-[#737373] hover:text-[#FF6A00] font-normal cursor-pointer flex items-center gap-1 transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {showPassword ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        )}
                      </svg>
                      <span>{showPassword ? "Hide" : "Show"}</span>
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "signup" ? 8 : undefined}
                    placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-2xl border border-[#171717]/12 bg-[#FAF8F5] pl-10 pr-4 py-3.5 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all shadow-2xs font-mono"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] py-3.5 text-xs font-heading font-extrabold text-white shadow-[0_6px_22px_rgba(255,106,0,0.32)] hover:opacity-95 hover:shadow-[0_8px_28px_rgba(255,106,0,0.42)] transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2 btn-electric-sweep btn-light-sweep"
            >
              {isSubmitting ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>
                    {mode === "forgot" ? "Sending reset link..." : "Verifying credentials..."}
                  </span>
                </>
              ) : mode === "forgot" ? (
                <>
                  <span>Send Password Reset Link</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              ) : mode === "login" ? (
                <>
                  <span>Sign In to Partsly</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              ) : (
                <>
                  <span>Create Partsly Account</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Security & Assurance Badges */}
          <div className="pt-2 border-t border-[#171717]/8 grid grid-cols-3 gap-2 text-center text-[10px] font-heading font-bold text-[#737373]">
            <div className="flex items-center justify-center gap-1.5 text-emerald-700">
              <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Secure Auth</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-emerald-700">
              <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>Verified Components</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-emerald-700">
              <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Encrypted Session</span>
            </div>
          </div>

          <p className="text-[11px] text-[#737373] leading-relaxed text-center font-sans">
            By continuing, you agree to Partsly&apos;s{" "}
            <Link href="/terms" className="text-[#FF6A00] hover:underline font-semibold">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-[#FF6A00] hover:underline font-semibold">
              Privacy Policy
            </Link>
            .
          </p>

          <div className="border-t border-[#171717]/8 pt-3 text-center">
            <p className="text-[11px] text-[#737373]">
              Need help? Reach out to <Link href="/contact" className="font-bold text-[#FF6A00] hover:underline">Maker Support</Link> or email <a href="mailto:support@partsly.in" className="font-bold text-[#171717] hover:text-[#FF6A00]">support@partsly.in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
