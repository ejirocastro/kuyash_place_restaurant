"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ChefHat, Eye, EyeOff, X } from "lucide-react";
import InputField from "./InputField";
import ForgotPasswordForm from "./ForgotPasswordForm";
import type { CustomerProfile } from "@/lib/account";
import { MIN_PASSWORD_LENGTH } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";
import { useAccountStore } from "@/lib/store/accountStore";

export type AuthMode = "login" | "register";
type View = AuthMode | "forgot";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called with the signed-in customer; without it the modal just closes */
  onSuccess?: (customer: CustomerProfile) => void;
  defaultMode?: AuthMode;
}

type Values = { name: string; email: string; password: string; confirm: string };
type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = { name: "", email: "", password: "", confirm: "" };
const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const EASE = [0.16, 1, 0.3, 1] as const;

const COPY: Record<View, { title: string; subtitle: string }> = {
  login:    { title: "Welcome back",        subtitle: "Sign in to track your orders and reservations." },
  register: { title: "Create your account", subtitle: "Join Kuyash Place for faster checkout and rewards." },
  forgot:   { title: "Reset password",      subtitle: "We'll email you a link to set a new one." },
};

function validate(mode: AuthMode, v: Values): Errors {
  const e: Errors = {};
  if (mode === "register" && !v.name.trim()) e.name = "Please enter your full name";
  if (!v.email.trim()) e.email = "Email is required";
  else if (!EMAIL_RE.test(v.email)) e.email = "Enter a valid email address";
  if (!v.password) e.password = "Password is required";
  else if (mode === "register" && v.password.length < MIN_PASSWORD_LENGTH) {
    e.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (mode === "register") {
    if (!v.confirm) e.confirm = "Please confirm your password";
    else if (v.confirm !== v.password) e.confirm = "Passwords don't match";
  }
  return e;
}

async function authenticate(mode: AuthMode, values: Values): Promise<CustomerProfile> {
  const { customer } = await api<{ customer: CustomerProfile }>(
    mode === "register" ? endpoints.auth.register : endpoints.auth.session,
    { body: mode === "register" ? { name: values.name.trim(), email: values.email.trim(), password: values.password } : { email: values.email.trim(), password: values.password } }
  );
  return customer;
}

// false on the server and during hydration, true once mounted — portals need document.body
const noopSubscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export default function AuthModal({ isOpen, onClose, onSuccess, defaultMode = "login" }: AuthModalProps) {
  const isClient = useIsClient();
  const signedIn = useAccountStore((s) => s.signedIn);

  const [view, setView] = useState<View>(defaultMode);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [globalError, setGlobalError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmEmailTo, setConfirmEmailTo] = useState("");

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const successTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const resetForm = () => {
    setValues(EMPTY);
    setErrors({});
    setGlobalError("");
    setShowPassword(false);
    setShowConfirm(false);
    setLoading(false);
    setSuccess(false);
  };

  // Fresh form in the requested mode every time the modal opens
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setView(defaultMode);
      resetForm();
    }
  }

  const switchView = (next: View) => {
    setView(next);
    resetForm();
  };

  // Escape to close + body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  // Focus the first input shortly after opening or switching mode
  useEffect(() => {
    if (!isOpen || view === "forgot") return;
    const t = setTimeout(() => (view === "register" ? nameRef : emailRef).current?.focus(), 150);
    return () => clearTimeout(t);
  }, [isOpen, view]);

  // Don't fire onSuccess after the modal has been closed or unmounted
  useEffect(() => {
    if (!isOpen) clearTimeout(successTimer.current);
    return () => clearTimeout(successTimer.current);
  }, [isOpen]);

  const setField = (field: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (globalError) setGlobalError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (view === "forgot" || loading) return;

    const found = validate(view, values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const customer = await authenticate(view, values);
      signedIn(customer);
      const linkSent = view === "register" && customer.emailVerificationAvailable && !customer.emailVerified;
      setConfirmEmailTo(linkSent ? customer.email : "");
      setSuccess(true);
      // Long enough to read where the confirmation link went
      successTimer.current = setTimeout(() => (onSuccess ? onSuccess(customer) : onClose()), linkSent ? 2600 : 900);
    } catch (err) {
      setGlobalError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (!isClient) return null;

  const isRegister = view === "register";
  const copy = COPY[view];

  const eyeToggle = (shown: boolean, toggle: () => void, label: string) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={shown ? `Hide ${label}` : `Show ${label}`}
      className="p-1 text-text-muted hover:text-black transition-colors"
    >
      {shown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  );

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />

          {/* Modal */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            <div className="h-1 w-full bg-red" />
            <div className="absolute left-0 top-0 w-1 h-full bg-red/5 pointer-events-none" />

            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  className="px-8 py-14 flex flex-col items-center text-center"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="w-16 h-16 mb-5 rounded-full flex items-center justify-center bg-red/10 border-2 border-red/20">
                    <CheckCircle2 className="w-8 h-8 text-red" />
                  </div>
                  <h2
                    id="auth-modal-title"
                    className="text-2xl font-bold text-black"
                    style={{ fontFamily: "var(--font-playfair)" }}
                  >
                    {isRegister ? "Account created!" : "Signed in!"}
                  </h2>
                  <p className="mt-1.5 text-sm text-text-muted">
                    {isRegister ? "Welcome to Kuyash Place." : "Good to see you again."}
                  </p>
                  {isRegister && confirmEmailTo && (
                    <p className="mt-4 text-sm text-text-muted break-words">
                      We&apos;ve sent a link to <strong className="text-black">{confirmEmailTo}</strong> to confirm your email.
                    </p>
                  )}
                </motion.div>
              ) : (
                <motion.div key="content" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  {/* Header */}
                  <div className="px-8 pt-7 flex items-start gap-4">
                    <div className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center bg-red/10 border border-red/20">
                      <ChefHat className="w-5 h-5 text-red" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2
                        id="auth-modal-title"
                        className="text-xl font-bold text-black"
                        style={{ fontFamily: "var(--font-playfair)" }}
                      >
                        {copy.title}
                      </h2>
                      <p className="mt-0.5 text-sm text-text-muted">{copy.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close"
                      className="shrink-0 -mr-2 -mt-1 w-9 h-9 rounded-full flex items-center justify-center text-text-muted hover:bg-gray-100 hover:text-black transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`form-${view}`}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      {view === "forgot" ? (
                        <div className="px-8 py-6">
                          <ForgotPasswordForm
                            onSuccess={() => switchView("login")}
                            onBackToLogin={() => switchView("login")}
                          />
                        </div>
                      ) : (
                        <>
                          {/* Body */}
                          <form onSubmit={handleSubmit} noValidate className="px-8 py-6 space-y-4">
                            <AnimatePresence initial={false}>
                              {globalError && (
                                <motion.div
                                  role="alert"
                                  className="px-4 py-3 rounded-xl text-sm bg-red/10 border border-red/20 text-red"
                                  initial={{ opacity: 0, y: -6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -6 }}
                                  transition={{ duration: 0.18 }}
                                >
                                  {globalError}
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <AnimatePresence initial={false}>
                              {isRegister && (
                                <motion.div
                                  key="name"
                                  className="overflow-hidden"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <InputField
                                    ref={nameRef}
                                    name="name"
                                    label="Full Name"
                                    autoComplete="name"
                                    placeholder="Jane Doe"
                                    value={values.name}
                                    onChange={setField("name")}
                                    error={errors.name}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <InputField
                              ref={emailRef}
                              name="email"
                              type="email"
                              label="Email"
                              autoComplete="email"
                              placeholder="you@example.com"
                              value={values.email}
                              onChange={setField("email")}
                              error={errors.email}
                            />

                            <div>
                              <InputField
                                name="password"
                                type={showPassword ? "text" : "password"}
                                label="Password"
                                autoComplete={isRegister ? "new-password" : "current-password"}
                                placeholder={isRegister ? `At least ${MIN_PASSWORD_LENGTH} characters` : "Your password"}
                                value={values.password}
                                onChange={setField("password")}
                                error={errors.password}
                                suffix={eyeToggle(showPassword, () => setShowPassword((s) => !s), "password")}
                              />
                              {!isRegister && (
                                <div className="mt-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() => switchView("forgot")}
                                    className="text-xs font-semibold text-red hover:text-red-dark transition-colors"
                                  >
                                    Forgot password?
                                  </button>
                                </div>
                              )}
                            </div>

                            <AnimatePresence initial={false}>
                              {isRegister && (
                                <motion.div
                                  key="confirm"
                                  className="overflow-hidden"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <InputField
                                    name="confirm"
                                    type={showConfirm ? "text" : "password"}
                                    label="Confirm Password"
                                    autoComplete="new-password"
                                    placeholder="Re-enter your password"
                                    value={values.confirm}
                                    onChange={setField("confirm")}
                                    error={errors.confirm}
                                    suffix={eyeToggle(showConfirm, () => setShowConfirm((s) => !s), "password confirmation")}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <button
                              type="submit"
                              disabled={loading}
                              className="w-full mt-2 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold text-white bg-red hover:bg-red-dark active:bg-black disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                            >
                              {loading ? (
                                <>
                                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                                    <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                                  </svg>
                                  {isRegister ? "Creating account…" : "Signing in…"}
                                </>
                              ) : (
                                <>
                                  {isRegister ? "Create account" : "Sign in"}
                                  <ArrowRight className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          </form>

                          {/* Footer */}
                          <p className="px-8 pb-7 text-center text-sm text-text-muted">
                            {isRegister ? "Already have an account? " : "New to Kuyash Place? "}
                            <button
                              type="button"
                              onClick={() => switchView(isRegister ? "login" : "register")}
                              className="font-semibold text-red hover:text-red-dark transition-colors"
                            >
                              {isRegister ? "Sign in" : "Create an account"}
                            </button>
                          </p>
                        </>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
