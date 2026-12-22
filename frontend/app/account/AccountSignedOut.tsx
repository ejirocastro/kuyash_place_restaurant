"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { MapPin, Package, Sparkles, User } from "lucide-react";
import type { AuthMode } from "@/components/features/auth/AuthModal";

const AuthModal = dynamic(() => import("@/components/features/auth/AuthModal"), { ssr: false });

const PERKS = [
  { icon: Package, title: "Your orders, everywhere", text: "See and track every order from any phone or computer." },
  { icon: MapPin, title: "Faster checkout", text: "Save your delivery addresses and skip the typing." },
  { icon: Sparkles, title: "News and offers", text: "Choose whether to hear about new dishes and deals." },
];

export default function AccountSignedOut() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode | null>(null);
  const [requested, setRequested] = useState(false);
  const open = (next: AuthMode) => {
    setMode(next);
    setRequested(true);
  };

  return (
    <div className="min-h-screen pt-20 sm:pt-24" style={{ background: "var(--gray-light)" }}>
      <div className="container-custom py-10 sm:py-16">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border p-6 sm:p-10 text-center" style={{ borderColor: "var(--gray-mid)" }}>
          <div className="w-14 h-14 mx-auto mb-5 rounded-full flex items-center justify-center" style={{ background: "rgba(217,4,41,0.1)" }}>
            <User className="w-7 h-7" style={{ color: "var(--red)" }} />
          </div>
          <h1 className="font-black text-2xl sm:text-3xl mb-2" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
            Sign in to your account
          </h1>
          <p className="text-sm sm:text-base mb-8" style={{ color: "var(--text-muted)" }}>
            You can still order without an account. An account just makes it quicker.
          </p>

          <ul className="text-left space-y-4 mb-8">
            {PERKS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <Icon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: "var(--red)" }} />
                <div>
                  <p className="font-bold text-sm" style={{ color: "var(--black)" }}>{title}</p>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="grid sm:grid-cols-2 gap-3">
            <button onClick={() => open("login")} className="py-3 rounded-full font-bold text-sm text-white hover:opacity-90" style={{ background: "var(--red)" }}>
              Sign in
            </button>
            <button onClick={() => open("register")} className="py-3 rounded-full font-bold text-sm hover:opacity-90" style={{ background: "var(--black)", color: "white" }}>
              Create account
            </button>
          </div>
        </div>
      </div>

      {requested && (
        <AuthModal
          isOpen={mode !== null}
          defaultMode={mode ?? "login"}
          onClose={() => setMode(null)}
          onSuccess={() => {
            setMode(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
