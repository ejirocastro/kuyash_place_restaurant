"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Edit2, KeyRound, LogOut, MonitorSmartphone, Save } from "lucide-react";
import { MIN_PASSWORD_LENGTH, type CustomerProfile } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";
import { Button, Card, Field, Heading, Notice } from "./ui";

interface ProfileSectionProps {
  customer: CustomerProfile;
  onUpdated: (customer: CustomerProfile) => void;
  onSignOut: () => void;
}

type Message = { tone: "success" | "error"; text: string } | null;

const detailsOf = (c: CustomerProfile) => ({ name: c.name, email: c.email, phone: c.phone, birthday: c.birthday });

export default function ProfileSection({ customer, onUpdated, onSignOut }: ProfileSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => detailsOf(customer));
  const [currentPassword, setCurrentPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const emailChanged = form.email.trim().toLowerCase() !== customer.email;
  const messageRef = useRef<HTMLDivElement>(null);

  // On a phone the form is taller than the screen: bring the result of saving into view
  useEffect(() => {
    if (message) messageRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [message]);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const cancel = () => {
    setForm(detailsOf(customer));
    setCurrentPassword("");
    setIsEditing(false);
    setMessage(null);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const { customer: updated } = await api<{ customer: CustomerProfile }>(endpoints.account.profile, {
        method: "PATCH",
        body: { ...form, name: form.name.trim(), email: form.email.trim(), ...(emailChanged ? { currentPassword } : {}) },
      });
      onUpdated(updated);
      setForm(detailsOf(updated));
      setCurrentPassword("");
      setIsEditing(false);
      const linkSent = emailChanged && updated.pendingEmail && updated.pendingEmail !== customer.pendingEmail;
      setMessage({
        tone: "success",
        text: linkSent
          ? `Saved. We sent a link to ${updated.pendingEmail}. Your email will change once you open it.`
          : "Your details are saved.",
      });
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    }
    setSaving(false);
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Heading>Personal Information</Heading>
          {!isEditing && (
            <Button variant="secondary" onClick={() => { setIsEditing(true); setMessage(null); }} className="px-4 py-2">
              <Edit2 className="w-4 h-4" /> Edit
            </Button>
          )}
        </div>

        <form onSubmit={save} className="space-y-4" noValidate>
          {message && <div ref={messageRef} className="scroll-mt-24"><Notice tone={message.tone}>{message.text}</Notice></div>}
          <Field label="Full Name" name="name" autoComplete="name" value={form.name} onChange={set("name")} disabled={!isEditing} required />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} disabled={!isEditing} required />
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="0803 000 0000" value={form.phone} onChange={set("phone")} disabled={!isEditing} />
          </div>
          {isEditing && emailChanged && (
            <Field
              label="Current password"
              name="current-password-email"
              type="password"
              autoComplete="current-password"
              hint={
                customer.emailVerificationAvailable
                  ? "Needed to change your email address. We'll then send a link to the new address to confirm it."
                  : "Needed to change your email address, to keep your account safe."
              }
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          )}
          <Field label="Birthday (optional)" name="birthday" type="date" value={form.birthday} onChange={set("birthday")} disabled={!isEditing} />

          {isEditing && (
            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={cancel}>Cancel</Button>
              <Button type="submit" disabled={saving} className="flex-1">
                <Save className="w-4 h-4" /> {saving ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          )}
        </form>
      </Card>

      <div className="space-y-4">
        <ChangePasswordCard />
        <DevicesCard onSignOut={onSignOut} />
      </div>
    </div>
  );
}

function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (values.next.length < MIN_PASSWORD_LENGTH) {
      return setMessage({ tone: "error", text: `Use at least ${MIN_PASSWORD_LENGTH} characters for your new password.` });
    }
    if (values.next !== values.confirm) return setMessage({ tone: "error", text: "The new passwords don't match." });
    setSaving(true);
    setMessage(null);
    try {
      await api(endpoints.account.password, { method: "PUT", body: { currentPassword: values.current, newPassword: values.next } });
      setValues({ current: "", next: "", confirm: "" });
      setOpen(false);
      setMessage({ tone: "success", text: "Password changed. Your other devices were signed out." });
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    }
    setSaving(false);
  };

  const set = (field: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <KeyRound className="w-5 h-5" style={{ color: "var(--red)" }} />
        <Heading as="h3">Password</Heading>
      </div>
      {message && <div className="mb-3"><Notice tone={message.tone}>{message.text}</Notice></div>}
      {open ? (
        <form onSubmit={submit} className="space-y-3" noValidate>
          <Field label="Current password" name="current-password" type="password" autoComplete="current-password" value={values.current} onChange={set("current")} />
          <Field label="New password" name="new-password" type="password" autoComplete="new-password" hint={`At least ${MIN_PASSWORD_LENGTH} characters`} value={values.next} onChange={set("next")} />
          <Field label="Confirm new password" name="confirm-password" type="password" autoComplete="new-password" value={values.confirm} onChange={set("confirm")} />
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => { setOpen(false); setMessage(null); }}>Cancel</Button>
            <Button type="submit" disabled={saving} className="flex-1">{saving ? "Saving…" : "Change password"}</Button>
          </div>
        </form>
      ) : (
        <Button variant="secondary" className="w-full" onClick={() => { setOpen(true); setMessage(null); }}>
          Change password
        </Button>
      )}
    </Card>
  );
}

function DevicesCard({ onSignOut }: { onSignOut: () => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const signOutOthers = async () => {
    setBusy(true);
    try {
      await api(endpoints.account.sessions, { method: "DELETE" });
      setMessage({ tone: "success", text: "You're now signed out everywhere except here." });
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    }
    setBusy(false);
  };

  return (
    <Card>
      <div className="flex items-center gap-2 mb-2">
        <MonitorSmartphone className="w-5 h-5" style={{ color: "var(--red)" }} />
        <Heading as="h3">Devices</Heading>
      </div>
      <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
        Signed in on a phone or computer you no longer use? Sign it out from here.
      </p>
      {message && <div className="mb-3"><Notice tone={message.tone}>{message.text}</Notice></div>}
      <div className="space-y-2">
        <Button variant="secondary" className="w-full" disabled={busy} onClick={signOutOthers}>
          {busy ? "Signing out…" : "Sign out of other devices"}
        </Button>
        <Button variant="danger" className="w-full" onClick={onSignOut}>
          <LogOut className="w-4 h-4" /> Sign out
        </Button>
      </div>
    </Card>
  );
}
