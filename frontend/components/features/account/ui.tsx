"use client";

import type { InputHTMLAttributes, ReactNode } from "react";

/** Building blocks shared by the account tabs, in the site's existing card style */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-xl border p-5 sm:p-6 ${className}`} style={{ borderColor: "var(--gray-mid)" }}>
      {children}
    </div>
  );
}

export function Heading({ children, as: Tag = "h2" }: { children: ReactNode; as?: "h2" | "h3" }) {
  return (
    <Tag
      className={`font-black ${Tag === "h2" ? "text-xl sm:text-2xl" : "text-lg"}`}
      style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}
    >
      {children}
    </Tag>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  inputRef?: React.Ref<HTMLInputElement>;
}

export function Field({ label, hint, id, className = "", inputRef, ...input }: FieldProps) {
  const fieldId = id ?? `field-${input.name}`;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="block text-sm font-bold mb-1.5" style={{ color: "var(--black)" }}>
        {label}
      </label>
      <input
        id={fieldId}
        ref={inputRef}
        {...input}
        className="w-full px-4 py-3 rounded-lg border text-base sm:text-sm font-semibold bg-white disabled:bg-gray-50 disabled:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red/30"
        style={{ borderColor: "var(--gray-mid)" }}
      />
      {hint && <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>{hint}</p>}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...button
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" }) {
  const styles = {
    primary: { background: "var(--red)", color: "white" },
    secondary: { background: "var(--gray-light)", color: "var(--black)" },
    danger: { background: "white", color: "var(--red)", border: "1px solid var(--gray-mid)" },
  }[variant];
  return (
    <button
      {...button}
      className={`px-5 py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      style={styles}
    >
      {children}
    </button>
  );
}

/** A short success or error line, announced to screen readers */
export function Notice({ tone, children }: { tone: "success" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className="px-4 py-3 rounded-lg text-sm font-semibold"
      style={tone === "error" ? { background: "#fef2f2", color: "#b91c1c" } : { background: "#ecfdf5", color: "#065f46" }}
    >
      {children}
    </p>
  );
}

/** An on/off switch with its label and description */
export function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="font-bold text-sm" style={{ color: "var(--black)" }}>{label}</p>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="relative shrink-0 w-12 h-6 rounded-full transition-all"
        style={{ background: checked ? "var(--red)" : "var(--gray-mid)" }}
      >
        <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all" style={{ left: checked ? "26px" : "2px" }} />
      </button>
    </div>
  );
}
