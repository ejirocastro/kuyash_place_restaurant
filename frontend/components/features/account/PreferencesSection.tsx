"use client";

import { useState } from "react";
import { Mail, Save } from "lucide-react";
import type { CustomerPreferences, CustomerProfile } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";
import { Button, Card, Heading, Notice, Toggle } from "./ui";

interface PreferencesSectionProps {
  customer: CustomerProfile;
  onUpdated: (customer: CustomerProfile) => void;
}

const OPTIONS: { key: keyof CustomerPreferences; label: string; description: string }[] = [
  { key: "marketingEmails", label: "Special offers", description: "Deals, discounts and seasonal dishes, by email" },
  { key: "newsletter", label: "Newsletter", description: "News from the kitchen and upcoming events" },
];

export default function PreferencesSection({ customer, onUpdated }: PreferencesSectionProps) {
  const [preferences, setPreferences] = useState(customer.preferences);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const changed = OPTIONS.some(({ key }) => preferences[key] !== customer.preferences[key]);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const { customer: updated } = await api<{ customer: CustomerProfile }>(endpoints.account.preferences, { method: "PUT", body: preferences });
      onUpdated(updated);
      setMessage({ tone: "success", text: "Your choices are saved." });
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    }
    setSaving(false);
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(217,4,41,0.1)" }}>
              <Mail className="w-5 h-5" style={{ color: "var(--red)" }} />
            </div>
            <Heading as="h3">Emails from us</Heading>
          </div>
          <div className="space-y-5">
            {OPTIONS.map((option) => (
              <Toggle
                key={option.key}
                label={option.label}
                description={option.description}
                checked={preferences[option.key]}
                onChange={(next) => {
                  setPreferences((p) => ({ ...p, [option.key]: next }));
                  setMessage(null);
                }}
              />
            ))}
          </div>
        </Card>

        {message && <Notice tone={message.tone}>{message.text}</Notice>}
        <Button onClick={save} disabled={saving || !changed} className="w-full">
          <Save className="w-4 h-4" /> {saving ? "Saving…" : "Save Preferences"}
        </Button>
      </div>

      <div>
        <Card>
          <Heading as="h3">About these emails</Heading>
          <div className="mt-3 space-y-3 text-sm" style={{ color: "var(--text-muted)" }}>
            <p>We only send what you choose here, to {customer.email}.</p>
            {customer.emailVerificationAvailable && !customer.emailVerified && (
              <p className="font-semibold" style={{ color: "#b45309" }}>
                We&apos;ll start sending these once you confirm your email address.
              </p>
            )}
            <p>Emails about your account, such as password resets, are always sent.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
