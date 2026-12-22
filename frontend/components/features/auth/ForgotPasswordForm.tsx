"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import InputField from "./InputField";
import { api, endpoints, errorMessage } from "@/lib/api";

interface ForgotPasswordFormProps {
  onSuccess: () => void;
  onBackToLogin: () => void;
}

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

export default function ForgotPasswordForm({ onSuccess, onBackToLogin }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (!email.trim()) return setError("Email is required");
    if (!EMAIL_RE.test(email)) return setError("Enter a valid email address");

    setIsLoading(true);
    try {
      await api(endpoints.auth.passwordReset, { body: { email: email.trim() } });
      setEmailSent(true);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsLoading(false);
  };

  if (emailSent) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center bg-red/10 border-2 border-red/20">
          <CheckCircle2 className="w-7 h-7 text-red" />
        </div>
        <h3 className="text-lg font-bold text-black" style={{ fontFamily: "var(--font-playfair)" }}>
          Check your email
        </h3>
        <p className="mt-1 mb-6 text-sm text-text-muted">
          If <strong className="text-black">{email}</strong> has an account, we&apos;ve sent it a link to choose a new
          password. The link expires in 1 hour. Check your spam folder if it doesn&apos;t arrive in a few minutes.
        </p>
        <button
          type="button"
          onClick={onSuccess}
          className="w-full py-3 rounded-xl text-sm font-bold text-white bg-red hover:bg-red-dark active:bg-black transition-colors"
        >
          Back to sign in
        </button>
        <button
          type="button"
          onClick={() => setEmailSent(false)}
          className="mt-3 text-xs font-semibold text-text-muted hover:text-black transition-colors"
        >
          Didn&apos;t get it? Resend
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <InputField
        name="reset-email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@example.com"
        autoFocus
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError("");
        }}
        error={error}
      />

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold text-white bg-red hover:bg-red-dark active:bg-black disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "Sending…" : (<>Send reset link <Send className="w-4 h-4" /></>)}
      </button>

      <button
        type="button"
        onClick={onBackToLogin}
        className="w-full flex items-center justify-center gap-1.5 text-sm font-semibold text-red hover:text-red-dark transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to sign in
      </button>
    </form>
  );
}
