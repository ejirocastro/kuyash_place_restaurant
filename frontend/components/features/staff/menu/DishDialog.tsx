"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { ApiRequestError, api, endpoints, errorMessage } from "@/lib/api";
import { MENU_LIMITS, type DishInput, type StaffMenuCategory, type StaffMenuDish } from "@/lib/menu";
import { Button, Field, Notice } from "@/components/features/account/ui";
import Dialog from "./Dialog";
import { border, muted } from "../ui";

interface DishDialogProps {
  /** Null to add a new dish */
  dish: StaffMenuDish | null;
  categories: StaffMenuCategory[];
  /** Category picked for a new dish */
  defaultCategory?: string;
  onClose: () => void;
  /** Called after any saved change; resolves once the list has reloaded */
  onSaved: () => Promise<void>;
}

type SizeRow = { label: string; price: string };

const toNaira = (text: string) => (text.trim() === "" ? Number.NaN : Number(text.replace(/[,\s₦]/g, "")));

/** Uploads a photo as the request body; returns an error message, or null when it worked */
async function uploadPhoto(dishId: string, file: File): Promise<string | null> {
  try {
    const res = await fetch(endpoints.staff.menu.photo(dishId), { method: "PUT", headers: { "Content-Type": file.type }, body: file });
    if (res.ok) return null;
    return (await res.json().catch(() => null))?.error ?? "The photo couldn't be saved. Please try again.";
  } catch {
    return "You seem to be offline. The photo wasn't saved.";
  }
}

export default function DishDialog({ dish, categories, defaultCategory, onClose, onSaved }: DishDialogProps) {
  const [name, setName] = useState(dish?.name ?? "");
  const [category, setCategory] = useState(dish?.category ?? defaultCategory ?? categories[0]?.slug ?? "");
  const [description, setDescription] = useState(dish?.description ?? "");
  const [inSizes, setInSizes] = useState(Boolean(dish?.sizes));
  const [price, setPrice] = useState(dish && !dish.sizes ? String(dish.price) : "");
  const [sizes, setSizes] = useState<SizeRow[]>(
    dish?.sizes?.map((s) => ({ label: s.label, price: String(s.price) })) ?? [
      { label: "", price: "" },
      { label: "", price: "" },
    ]
  );
  // The photo: unchanged, a new file to upload, or removed
  const [photo, setPhoto] = useState<{ file: File; preview: string } | "remove" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  // Free the preview's memory when it's replaced or the dialog closes
  const preview = photo && photo !== "remove" ? photo.preview : null;
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const shownPhoto = photo === "remove" ? null : (photo?.preview ?? dish?.image ?? null);

  const choosePhoto = (file: File | undefined) => {
    setError("");
    if (!file) return;
    if (!(MENU_LIMITS.photoTypes as readonly string[]).includes(file.type)) {
      setError("Please choose a JPEG, PNG or WebP picture.");
      return;
    }
    if (file.size > MENU_LIMITS.maxPhotoBytes) {
      setError(`That picture is too large. Please use one under ${MENU_LIMITS.maxPhotoBytes / 1024 / 1024} MB.`);
      return;
    }
    setPhoto({ file, preview: URL.createObjectURL(file) });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const input: DishInput = { name: name.trim(), category, description: description.trim(), price: null, sizes: null };
    if (inSizes) {
      const rows = sizes.filter((s) => s.label.trim() || s.price.trim());
      if (rows.some((s) => !s.label.trim() || !Number.isFinite(toNaira(s.price)))) {
        setError("Give every size a name and a price.");
        return;
      }
      input.sizes = rows.map((s) => ({ label: s.label.trim(), price: toNaira(s.price) }));
    } else {
      input.price = toNaira(price);
      if (!Number.isFinite(input.price)) {
        setError("Enter a price.");
        return;
      }
    }

    setBusy(true);
    let saved: StaffMenuDish;
    try {
      saved = (
        await api<{ dish: StaffMenuDish }>(dish ? endpoints.staff.menu.dish(dish.id) : endpoints.staff.menu.dishes, {
          method: dish ? "PATCH" : "POST",
          body: input,
        })
      ).dish;
    } catch (err) {
      setError(err instanceof ApiRequestError && err.status === 403 ? "Editing has been locked. Unlock it again with the manager password." : errorMessage(err));
      setBusy(false);
      return;
    }

    // The dish is saved; now the photo
    let photoError: string | null = null;
    if (photo === "remove" && dish?.image) {
      photoError = await api(endpoints.staff.menu.photo(saved.id), { method: "DELETE" }).then(() => null, errorMessage);
    } else if (photo && photo !== "remove") {
      photoError = await uploadPhoto(saved.id, photo.file);
    }
    await onSaved();
    if (photoError) {
      setError(`${dish ? "Changes" : "The dish was"} saved, but not the photo: ${photoError}`);
      setBusy(false);
      return;
    }
    onClose();
  };

  const remove = async () => {
    if (!dish || !window.confirm(`Remove ${dish.name} from the menu? Past orders keep it.`)) return;
    setBusy(true);
    try {
      await api(endpoints.staff.menu.dish(dish.id), { method: "DELETE" });
      await onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const updateSize = (index: number, field: keyof SizeRow, value: string) =>
    setSizes((rows) => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  return (
    <Dialog title={dish ? `Edit ${dish.name}` : "Add a dish"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Notice tone="error">{error}</Notice>}

        {/* Photo */}
        <div className="flex items-center gap-4">
          <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: "var(--cream)" }}>
            {shownPhoto ? (
              // A local preview or our own photo address: plain img keeps blob: previews working
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shownPhoto} alt="" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <span className="text-3xl" aria-hidden>🍽️</span>
            )}
          </div>
          <div className="flex flex-col items-start gap-2 text-sm">
            <input
              ref={fileInput}
              type="file"
              accept={MENU_LIMITS.photoTypes.join(",")}
              className="sr-only"
              aria-label="Dish photo"
              onChange={(e) => {
                choosePhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button type="button" onClick={() => fileInput.current?.click()} className="flex items-center gap-2 px-3 py-2 rounded-lg font-bold border" style={border}>
              <ImagePlus className="w-4 h-4" /> {shownPhoto ? "Change photo" : "Add a photo"}
            </button>
            {shownPhoto && (
              <button type="button" onClick={() => setPhoto(photo && photo !== "remove" && !dish?.image ? null : "remove")} className="font-semibold underline underline-offset-2" style={muted}>
                Remove photo
              </button>
            )}
            {!shownPhoto && <p className="text-xs" style={muted}>A square photo looks best. JPEG, PNG or WebP.</p>}
          </div>
        </div>

        <Field label="Name" name="dish-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />

        <div>
          <label htmlFor="dish-category" className="block text-sm font-bold mb-1.5">Category</label>
          <select
            id="dish-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border text-base sm:text-sm font-semibold bg-white"
            style={border}
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.emoji} {c.label}{c.hidden ? " (hidden)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="dish-description" className="block text-sm font-bold mb-1.5">
            Description <span className="font-normal" style={muted}>(optional)</span>
          </label>
          <textarea
            id="dish-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="What's in it, how it's served"
            className="w-full px-4 py-3 rounded-lg border text-base sm:text-sm resize-none"
            style={border}
          />
        </div>

        {/* Price */}
        <fieldset>
          <legend className="block text-sm font-bold mb-1.5">Price</legend>
          <div className="flex p-1 rounded-lg border mb-3 w-fit" style={border} role="radiogroup" aria-label="How it's priced">
            {[
              { sized: false, label: "One price" },
              { sized: true, label: "Different sizes" },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={inSizes === option.sized}
                onClick={() => setInSizes(option.sized)}
                className="px-3 py-1.5 rounded-md text-sm font-semibold"
                style={inSizes === option.sized ? { background: "var(--black)", color: "white" } : muted}
              >
                {option.label}
              </button>
            ))}
          </div>

          {inSizes ? (
            <div className="space-y-2">
              {sizes.map((row, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    aria-label={`Size ${i + 1} name`}
                    placeholder="e.g. 40cl"
                    value={row.label}
                    maxLength={20}
                    onChange={(e) => updateSize(i, "label", e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border text-base sm:text-sm"
                    style={border}
                  />
                  <NairaInput label={`Size ${i + 1} price`} value={row.price} onChange={(v) => updateSize(i, "price", v)} />
                  <button
                    type="button"
                    onClick={() => setSizes((rows) => rows.filter((_, j) => j !== i))}
                    disabled={sizes.length <= 2}
                    aria-label={`Remove size ${i + 1}`}
                    className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-30"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {sizes.length < MENU_LIMITS.maxSizes && (
                <button type="button" onClick={() => setSizes((rows) => [...rows, { label: "", price: "" }])} className="flex items-center gap-1.5 text-sm font-bold" style={{ color: "var(--red)" }}>
                  <Plus className="w-4 h-4" /> Add a size
                </button>
              )}
              <p className="text-xs" style={muted}>The first size is the one shown on the menu card.</p>
            </div>
          ) : (
            <NairaInput label="Price" value={price} onChange={setPrice} wide />
          )}
        </fieldset>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 pt-2">
          {dish && (
            <button type="button" onClick={remove} disabled={busy} className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-bold sm:mr-auto disabled:opacity-50" style={{ color: "var(--red)" }}>
              <Trash2 className="w-4 h-4" /> Remove dish
            </button>
          )}
          <Button type="button" variant="secondary" onClick={onClose} className={dish ? "" : "sm:ml-auto"}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : dish ? "Save changes" : "Add dish"}</Button>
        </div>
      </form>
    </Dialog>
  );
}

function NairaInput({ label, value, onChange, wide }: { label: string; value: string; onChange: (value: string) => void; wide?: boolean }) {
  return (
    <div className={`relative ${wide ? "w-40" : "w-32 shrink-0"}`}>
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold" style={muted} aria-hidden>₦</span>
      <input
        aria-label={label}
        inputMode="numeric"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d,]/g, ""))}
        className="w-full pl-7 pr-3 py-2.5 rounded-lg border text-base sm:text-sm font-semibold"
        style={border}
      />
    </div>
  );
}
