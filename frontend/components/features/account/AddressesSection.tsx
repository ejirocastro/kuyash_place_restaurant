"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Briefcase, Edit2, Home, MapPin, Plus, Trash2, X } from "lucide-react";
import { MAX_SAVED_ADDRESSES, type AddressType, type CustomerProfile, type SavedAddress } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";
import { Button, Field, Heading, Notice } from "./ui";

interface AddressesSectionProps {
  customer: CustomerProfile;
  onUpdated: (customer: CustomerProfile) => void;
}

type AddressForm = Omit<SavedAddress, "id">;

const TYPES: { id: AddressType; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "work", label: "Work", icon: Briefcase },
  { id: "other", label: "Other", icon: MapPin },
];
const withoutId = ({ id, ...rest }: SavedAddress): AddressForm => (void id, rest);

const ICONS = Object.fromEntries(TYPES.map((t) => [t.id, t.icon])) as Record<AddressType, typeof Home>;

export default function AddressesSection({ customer, onUpdated }: AddressesSectionProps) {
  // null: closed · "new": adding · an address: editing it
  const [editing, setEditing] = useState<SavedAddress | "new" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const full = customer.addresses.length >= MAX_SAVED_ADDRESSES;

  const save = async (form: AddressForm, existing: SavedAddress | null) => {
    const { customer: updated } = await api<{ customer: CustomerProfile }>(
      existing ? endpoints.account.address(existing.id) : endpoints.account.addresses,
      { method: existing ? "PUT" : "POST", body: form }
    );
    onUpdated(updated);
    setEditing(null);
  };

  const run = async (id: string, action: () => Promise<{ customer: CustomerProfile }>) => {
    setBusyId(id);
    setError("");
    try {
      onUpdated((await action()).customer);
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusyId(null);
  };

  const remove = (address: SavedAddress) => {
    if (!window.confirm(`Remove "${address.label}" from your saved addresses?`)) return;
    void run(address.id, () => api(endpoints.account.address(address.id), { method: "DELETE" }));
  };

  const makeDefault = (address: SavedAddress) => {
    const { id, ...rest } = address;
    void run(id, () => api(endpoints.account.address(id), { method: "PUT", body: { ...rest, isDefault: true } }));
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-6">
        <Heading>Delivery Addresses</Heading>
        <Button onClick={() => setEditing("new")} disabled={full} className="px-4 py-2" title={full ? `You can save up to ${MAX_SAVED_ADDRESSES} addresses` : undefined}>
          <Plus className="w-4 h-4" /> Add New
        </Button>
      </div>

      {error && <div className="mb-4"><Notice tone="error">{error}</Notice></div>}

      {customer.addresses.length === 0 ? (
        <div className="bg-white rounded-xl border p-10 text-center" style={{ borderColor: "var(--gray-mid)" }}>
          <MapPin className="w-12 h-12 mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
          <p className="font-bold mb-1" style={{ color: "var(--black)" }}>No saved addresses yet</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Save one here, or tick &ldquo;Save this address&rdquo; at checkout.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {customer.addresses.map((address) => {
            const Icon = ICONS[address.type];
            const busy = busyId === address.id;
            return (
              <div
                key={address.id}
                className="bg-white rounded-xl border p-5 transition-all hover:shadow-md"
                style={{ borderColor: address.isDefault ? "var(--red)" : "var(--gray-mid)", opacity: busy ? 0.6 : 1 }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center" style={{ background: "rgba(217,4,41,0.1)" }}>
                      <Icon className="w-5 h-5" style={{ color: "var(--red)" }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-black text-base truncate" style={{ color: "var(--black)" }}>{address.label}</h3>
                      {address.isDefault && <span className="text-xs font-bold" style={{ color: "var(--red)" }}>Default</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => setEditing(address)}
                      disabled={busy}
                      aria-label={`Edit ${address.label}`}
                      className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:bg-gray-100"
                      style={{ border: "1px solid var(--gray-mid)" }}
                    >
                      <Edit2 className="w-4 h-4" style={{ color: "var(--black)" }} />
                    </button>
                    <button
                      onClick={() => remove(address)}
                      disabled={busy}
                      aria-label={`Remove ${address.label}`}
                      className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:bg-red-50"
                      style={{ border: "1px solid var(--gray-mid)" }}
                    >
                      <Trash2 className="w-4 h-4" style={{ color: "var(--red)" }} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 text-sm break-words" style={{ color: "var(--text-muted)" }}>
                  <p className="font-semibold" style={{ color: "var(--black)" }}>{address.fullName}</p>
                  <p>{address.address}</p>
                  <p>{[address.city, address.state, address.zipCode].filter(Boolean).join(", ")}</p>
                  <p className="font-semibold">{address.phone}</p>
                  {address.notes && <p className="italic">{address.notes}</p>}
                </div>

                {!address.isDefault && (
                  <button
                    onClick={() => makeDefault(address)}
                    disabled={busy}
                    className="mt-4 w-full px-4 py-2.5 rounded-lg font-bold text-xs transition-all hover:opacity-80"
                    style={{ background: "var(--gray-light)", color: "var(--black)" }}
                  >
                    Set as Default
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <AddressDialog
          address={editing === "new" ? null : editing}
          customer={customer}
          onCancel={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function AddressDialog({
  address,
  customer,
  onCancel,
  onSave,
}: {
  address: SavedAddress | null;
  customer: CustomerProfile;
  onCancel: () => void;
  onSave: (form: AddressForm, existing: SavedAddress | null) => Promise<void>;
}) {
  const [form, setForm] = useState<AddressForm>(() =>
    address
      ? withoutId(address)
      : {
          type: "home",
          label: "Home",
          fullName: customer.name,
          phone: customer.phone,
          address: "",
          city: "",
          state: "",
          zipCode: "",
          notes: "",
          isDefault: customer.addresses.length === 0,
        }
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onCancel]);

  const set = (field: keyof AddressForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const chooseType = (type: AddressType) =>
    setForm((f) => {
      // Keep a label the customer typed; otherwise follow the type
      const typedOwn = !TYPES.some((t) => t.label === f.label) && f.label.trim() !== "";
      return { ...f, type, label: typedOwn ? f.label : TYPES.find((t) => t.id === type)!.label };
    });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(form, address);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/60" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="address-dialog-title"
        className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-red" />
        <form onSubmit={submit} className="p-5 sm:p-6 space-y-4" noValidate>
          <div className="flex items-center justify-between">
            <h3 id="address-dialog-title" className="font-black text-xl" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
              {address ? "Edit Address" : "Add New Address"}
            </h3>
            <button type="button" onClick={onCancel} aria-label="Close" className="w-9 h-9 -mr-2 rounded-full flex items-center justify-center hover:bg-gray-100">
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && <Notice tone="error">{error}</Notice>}

          <fieldset>
            <legend className="block text-sm font-bold mb-1.5" style={{ color: "var(--black)" }}>Type</legend>
            <div className="grid grid-cols-3 gap-2">
              {TYPES.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={form.type === id}
                  onClick={() => chooseType(id)}
                  className="py-2.5 rounded-lg border text-sm font-bold flex items-center justify-center gap-1.5"
                  style={form.type === id ? { borderColor: "var(--red)", background: "rgba(217,4,41,0.06)", color: "var(--red)" } : { borderColor: "var(--gray-mid)", color: "var(--black)" }}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          </fieldset>

          <Field label="Name for this address" name="label" placeholder="e.g. Home, Mum's place" value={form.label} onChange={set("label")} maxLength={40} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field inputRef={firstField} label="Recipient's name" name="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} />
            <Field label="Phone" name="addr-phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} />
          </div>
          <Field label="Street address" name="address" autoComplete="street-address" placeholder="House number and street" value={form.address} onChange={set("address")} />
          <div className="grid grid-cols-2 gap-4">
            <Field label="City" name="city" autoComplete="address-level2" value={form.city} onChange={set("city")} />
            <Field label="State" name="state" autoComplete="address-level1" value={form.state} onChange={set("state")} />
          </div>
          <Field label="Postal code (optional)" name="zipCode" autoComplete="postal-code" value={form.zipCode} onChange={set("zipCode")} />
          <Field label="Directions for the rider (optional)" name="notes" placeholder="e.g. Blue gate opposite the church" value={form.notes} onChange={set("notes")} maxLength={300} />

          <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer" style={{ color: "var(--black)" }}>
            <input
              type="checkbox"
              checked={form.isDefault}
              disabled={address?.isDefault}
              onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
              className="w-5 h-5 accent-[var(--red)]"
            />
            Use as my default delivery address
          </label>

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={saving} className="flex-1">{saving ? "Saving…" : "Save Address"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

