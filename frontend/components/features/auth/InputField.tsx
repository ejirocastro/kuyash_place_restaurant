"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  suffix?: ReactNode;
}

const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  { label, error, suffix, id, className = "", ...props },
  ref
) {
  const inputId = id ?? props.name;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="block mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted"
      >
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`w-full px-4 py-3 text-sm bg-off-white border rounded-xl outline-none transition-colors placeholder:text-gray-400 ${
            error
              ? "border-red/60 focus:border-red focus:ring-2 focus:ring-red/15"
              : "border-gray-mid focus:border-red focus:ring-2 focus:ring-red/10"
          } ${suffix ? "pr-12" : ""} ${className}`}
          {...props}
        />
        {suffix && <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">{suffix}</div>}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errorId}
            className="mt-1.5 text-xs text-red"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
});

export default InputField;
