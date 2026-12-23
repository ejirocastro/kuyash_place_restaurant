"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, EyeOff, History, LayoutList, Lock, Pencil, Plus, Search } from "lucide-react";
import { ApiRequestError, api, endpoints, errorMessage } from "@/lib/api";
import { formatNaira } from "@/lib/data/menu";
import type { SoldOutMode, StaffMenu, StaffMenuDish } from "@/lib/menu";
import CategoriesDialog from "./CategoriesDialog";
import DishDialog from "./DishDialog";
import ManagerUnlock from "./ManagerUnlock";
import { EmptyList, border, card, formatTime, muted } from "../ui";

const priceText = (dish: StaffMenuDish) =>
  dish.sizes ? dish.sizes.map((s) => `${s.label} ${formatNaira(s.price)}`).join(" · ") : formatNaira(dish.price);

const soldOutText = (dish: StaffMenuDish) =>
  !dish.soldOut ? null : dish.soldOut.until ? "Sold out until midnight" : "Sold out until turned back on";

const soldOutMode = (dish: StaffMenuDish): SoldOutMode => (!dish.soldOut ? "available" : dish.soldOut.until ? "today" : "until_back");

export default function MenuEditor() {
  const [menu, setMenu] = useState<StaffMenu | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<StaffMenuDish | "new" | null>(null);
  const [newInCategory, setNewInCategory] = useState<string | undefined>();
  const [showCategories, setShowCategories] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const router = useRouter();

  const load = useCallback(async () => {
    try {
      setMenu(await api<StaffMenu>(endpoints.staff.menu.all));
      setError("");
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) router.replace("/staff/login");
      else setError(errorMessage(err));
    }
  }, [router]);

  useEffect(() => {
    const first = setTimeout(load);
    // Someone else may change the menu (or another till mark a dish sold out)
    const onVisible = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(first);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const run = async (id: string, work: () => Promise<unknown>) => {
    setBusyId(id);
    setError("");
    try {
      await work();
    } catch (err) {
      setError(err instanceof ApiRequestError && err.status === 403 ? "Editing has been locked. Unlock it again with the manager password." : errorMessage(err));
    }
    await load();
    setBusyId(null);
  };

  const setSoldOut = (dish: StaffMenuDish, mode: SoldOutMode) =>
    run(dish.id, () => api(endpoints.staff.menu.soldOut(dish.id), { method: "PUT", body: { mode } }));

  const move = (dishes: StaffMenuDish[], index: number, by: -1 | 1) => {
    const order = dishes.map((d) => d.id);
    [order[index], order[index + by]] = [order[index + by], order[index]];
    return run(dishes[index].id, () => api(endpoints.staff.menu.order, { method: "PUT", body: { kind: "dishes", category: dishes[index].category, order } }));
  };

  const lock = () => run("lock", () => api(endpoints.staff.managerSession, { method: "DELETE" }));

  const search = query.trim().toLowerCase();
  const sections = useMemo(
    () =>
      (menu?.categories ?? []).map((category) => ({
        category,
        all: menu!.dishes.filter((d) => d.category === category.slug),
        shown: menu!.dishes.filter((d) => d.category === category.slug && (!search || d.name.toLowerCase().includes(search))),
      })),
    [menu, search]
  );
  const dishCounts = useMemo(() => Object.fromEntries(sections.map((s) => [s.category.slug, s.all.length])), [sections]);
  const soldOutCount = menu?.dishes.filter((d) => d.soldOut).length ?? 0;
  const canEdit = menu?.canEdit ?? false;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-black text-2xl sm:text-3xl" style={{ fontFamily: "var(--font-playfair)" }}>Menu</h1>
          {menu && (
            <p className="text-sm mt-0.5" style={muted}>
              {menu.dishes.length} dishes{soldOutCount ? ` · ${soldOutCount} sold out` : ""}
            </p>
          )}
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowCategories(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold bg-white border" style={border}>
              <LayoutList className="w-4 h-4" /> Categories
            </button>
            <button onClick={() => { setNewInCategory(undefined); setEditing("new"); }} className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-white" style={{ background: "var(--red)" }}>
              <Plus className="w-4 h-4" /> Add dish
            </button>
            <button onClick={lock} title="Lock editing" aria-label="Lock editing" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold bg-white border" style={border}>
              <Lock className="w-4 h-4" /> <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        )}
      </div>

      {menu && !canEdit && <ManagerUnlock available={menu.editingAvailable} onUnlocked={load} />}

      {error && <p role="alert" className="mb-4 p-4 rounded-lg text-sm font-semibold" style={{ background: "#fef2f2", color: "#991b1b" }}>{error}</p>}

      {!menu ? (
        <EmptyList loading={!error}>The menu couldn&apos;t be loaded.</EmptyList>
      ) : (
        <>
          <div className="relative mb-5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={muted} aria-hidden />
            <input
              type="search"
              aria-label="Find a dish"
              placeholder="Find a dish"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border bg-white text-base sm:text-sm"
              style={border}
            />
          </div>

          <div className="space-y-6">
            {sections
              .filter((s) => !search || s.shown.length)
              .map(({ category, all, shown }) => (
                <section key={category.slug} aria-labelledby={`cat-${category.slug}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <h2 id={`cat-${category.slug}`} className="font-bold text-lg">
                      <span aria-hidden>{category.emoji}</span> {category.label}
                    </h2>
                    <span className="text-sm" style={muted}>{all.length}</span>
                    {category.hidden && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: "var(--gray-light)", ...muted }}>
                        <EyeOff className="w-3 h-3" /> Hidden from the menu
                      </span>
                    )}
                    {canEdit && (
                      <button onClick={() => { setNewInCategory(category.slug); setEditing("new"); }} className="ml-auto flex items-center gap-1 text-sm font-bold" style={{ color: "var(--red)" }} aria-label={`Add a dish to ${category.label}`}>
                        <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Add</span>
                      </button>
                    )}
                  </div>

                  {all.length === 0 ? (
                    <p className={`${card} text-sm`} style={{ ...border, ...muted }}>No dishes yet.</p>
                  ) : (
                    <ul className="bg-white rounded-xl border divide-y" style={border}>
                      {shown.map((dish) => {
                        const index = all.indexOf(dish);
                        const busy = busyId === dish.id;
                        return (
                          <li key={dish.id} className="flex items-center gap-3 p-3 sm:p-4" style={{ borderColor: "var(--gray-mid)", opacity: busy ? 0.6 : 1 }}>
                            <div className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-lg overflow-hidden flex items-center justify-center" style={{ background: "var(--cream)" }}>
                              {dish.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={dish.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                              ) : (
                                <span aria-hidden>🍽️</span>
                              )}
                            </div>
                            {/* On phones the switch sits under the name, so names aren't cut short */}
                            <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm sm:text-base truncate" style={dish.soldOut ? muted : undefined}>{dish.name}</p>
                                <p className="text-xs sm:text-sm truncate" style={muted}>{priceText(dish)}</p>
                                {dish.soldOut && <p className="text-xs font-bold mt-0.5" style={{ color: "var(--red)" }}>{soldOutText(dish)}</p>}
                              </div>
                              <select
                                aria-label={`${dish.name}: available or sold out`}
                                value={soldOutMode(dish)}
                                disabled={busy}
                                onChange={(e) => void setSoldOut(dish, e.target.value as SoldOutMode)}
                                className="self-start sm:self-auto shrink-0 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border text-sm font-semibold bg-white"
                                style={dish.soldOut ? { borderColor: "var(--red)", color: "var(--red)" } : border}
                              >
                                <option value="available">Available</option>
                                <option value="today">Sold out today</option>
                                <option value="until_back">Sold out until I turn it back on</option>
                              </select>
                            </div>

                            {canEdit && (
                              <div className="flex items-center shrink-0">
                                {!search && (
                                  <span className="hidden sm:flex">
                                    <button disabled={busy || index === 0} onClick={() => move(all, index, -1)} aria-label={`Move ${dish.name} up`} className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-25">
                                      <ArrowUp className="w-4 h-4" />
                                    </button>
                                    <button disabled={busy || index === all.length - 1} onClick={() => move(all, index, 1)} aria-label={`Move ${dish.name} down`} className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-25">
                                      <ArrowDown className="w-4 h-4" />
                                    </button>
                                  </span>
                                )}
                                <button onClick={() => setEditing(dish)} aria-label={`Edit ${dish.name}`} className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100">
                                  <Pencil className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              ))}
            {search && !sections.some((s) => s.shown.length) && <EmptyList loading={false}>No dish matches “{query}”.</EmptyList>}
          </div>

          {menu.changes.length > 0 && (
            <details className={`${card} mt-8`} style={border}>
              <summary className="flex items-center gap-2 font-bold cursor-pointer select-none">
                <History className="w-4 h-4" /> Recent changes
              </summary>
              <ul className="mt-3 space-y-2 text-sm">
                {menu.changes.map((change) => (
                  <li key={change.id} className="flex flex-col sm:flex-row sm:gap-3">
                    <span className="shrink-0 sm:w-32 text-xs sm:text-sm" style={muted}>{formatTime(change.at)}</span>
                    <span>
                      {change.summary}
                      {change.by === "staff" && <span style={muted}> · staff</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}

      {editing && menu && (
        <DishDialog
          dish={editing === "new" ? null : editing}
          categories={menu.categories}
          defaultCategory={newInCategory}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
      {showCategories && menu && (
        <CategoriesDialog categories={menu.categories} dishCounts={dishCounts} onClose={() => setShowCategories(false)} onSaved={load} />
      )}
    </>
  );
}
