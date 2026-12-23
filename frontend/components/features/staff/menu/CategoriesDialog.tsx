"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { api, endpoints, errorMessage } from "@/lib/api";
import type { StaffMenuCategory } from "@/lib/menu";
import { Notice } from "@/components/features/account/ui";
import Dialog from "./Dialog";
import { border, muted } from "../ui";

interface CategoriesDialogProps {
  categories: StaffMenuCategory[];
  dishCounts: Record<string, number>;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

/** Add, rename, hide, reorder and remove categories. Each change saves straight away. */
export default function CategoriesDialog({ categories, dishCounts, onClose, onSaved }: CategoriesDialogProps) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newEmoji, setNewEmoji] = useState("");

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await work();
      await onSaved();
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  };

  const save = (category: StaffMenuCategory, changes: Partial<StaffMenuCategory>) =>
    run(() => api(endpoints.staff.menu.category(category.slug), { method: "PATCH", body: { ...category, ...changes } }));

  const move = (index: number, by: -1 | 1) => {
    const order = categories.map((c) => c.slug);
    [order[index], order[index + by]] = [order[index + by], order[index]];
    return run(() => api(endpoints.staff.menu.order, { method: "PUT", body: { kind: "categories", order } }));
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    await run(() => api(endpoints.staff.menu.categories, { body: { label: newLabel.trim(), emoji: newEmoji.trim(), hidden: false } }));
    setNewLabel("");
    setNewEmoji("");
  };

  return (
    <Dialog title="Categories" onClose={onClose} wide>
      <div className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        <p className="text-sm" style={muted}>
          Changes save as you make them. Hidden categories, and their dishes, are left off the menu.
        </p>

        <ul className="space-y-2">
          {categories.map((category, i) => (
            <CategoryRow
              key={`${category.slug}:${category.label}:${category.emoji}`}
              category={category}
              dishCount={dishCounts[category.slug] ?? 0}
              busy={busy}
              first={i === 0}
              last={i === categories.length - 1}
              onSave={(changes) => save(category, changes)}
              onMove={(by) => move(i, by)}
              onDelete={() => {
                if (window.confirm(`Remove the ${category.label} category?`)) {
                  void run(() => api(endpoints.staff.menu.category(category.slug), { method: "DELETE" }));
                }
              }}
            />
          ))}
        </ul>

        <form onSubmit={add} className="flex items-center gap-2 pt-3 border-t" style={border}>
          <input aria-label="New category icon" placeholder="🍽️" value={newEmoji} maxLength={16} onChange={(e) => setNewEmoji(e.target.value)}
            className="w-14 shrink-0 px-2 py-2.5 rounded-lg border text-center text-base" style={border} />
          <input aria-label="New category name" placeholder="New category, e.g. Grills" value={newLabel} maxLength={40} onChange={(e) => setNewLabel(e.target.value)}
            className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border text-base sm:text-sm" style={border} />
          <button disabled={busy || newLabel.trim().length < 2} className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-bold text-white disabled:opacity-50" style={{ background: "var(--red)" }}>
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>
      </div>
    </Dialog>
  );
}

interface CategoryRowProps {
  category: StaffMenuCategory;
  dishCount: number;
  busy: boolean;
  first: boolean;
  last: boolean;
  onSave: (changes: Partial<StaffMenuCategory>) => void;
  onMove: (by: -1 | 1) => void;
  onDelete: () => void;
}

function CategoryRow({ category, dishCount, busy, first, last, onSave, onMove, onDelete }: CategoryRowProps) {
  const [label, setLabel] = useState(category.label);
  const [emoji, setEmoji] = useState(category.emoji);
  const edited = label.trim() !== category.label || emoji.trim() !== category.emoji;
  const iconButton = "w-9 h-9 shrink-0 rounded-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <li className="rounded-xl border p-2.5 sm:p-3" style={{ ...border, opacity: category.hidden ? 0.75 : 1 }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (edited && label.trim().length >= 2) onSave({ label: label.trim(), emoji: emoji.trim() });
        }}
        className="flex flex-wrap sm:flex-nowrap items-center gap-2"
      >
        <input aria-label={`${category.label} icon`} value={emoji} maxLength={16} onChange={(e) => setEmoji(e.target.value)}
          className="w-12 shrink-0 px-1 py-2 rounded-lg border text-center text-base" style={border} />
        <input aria-label={`${category.label} name`} value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)}
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border text-base sm:text-sm font-semibold" style={border} />
        {edited ? (
          <button disabled={busy || label.trim().length < 2} className="px-3 py-2 rounded-lg text-sm font-bold text-white disabled:opacity-50" style={{ background: "var(--red)" }}>
            Save
          </button>
        ) : (
          <span className="text-xs whitespace-nowrap px-1" style={muted}>
            {dishCount} dish{dishCount === 1 ? "" : "es"}
          </span>
        )}
        <div className="flex items-center ml-auto sm:ml-0">
          <button type="button" className={iconButton} disabled={busy} onClick={() => onSave({ hidden: !category.hidden })}
            aria-label={category.hidden ? `Show ${category.label} on the menu` : `Hide ${category.label} from the menu`}
            title={category.hidden ? "Hidden: tap to show" : "Shown: tap to hide"}>
            {category.hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button type="button" className={iconButton} disabled={busy || first} onClick={() => onMove(-1)} aria-label={`Move ${category.label} up`}>
            <ArrowUp className="w-4 h-4" />
          </button>
          <button type="button" className={iconButton} disabled={busy || last} onClick={() => onMove(1)} aria-label={`Move ${category.label} down`}>
            <ArrowDown className="w-4 h-4" />
          </button>
          <button type="button" className={iconButton} disabled={busy || dishCount > 0} onClick={onDelete}
            aria-label={`Remove ${category.label}`} title={dishCount > 0 ? "Move or remove its dishes first" : "Remove"}>
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </form>
    </li>
  );
}
