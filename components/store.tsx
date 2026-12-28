"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { fromDraft, noFilters, samples, type Draft, type Filters, type Listing } from "@/lib/listings";

type Store = {
  listings: Listing[];
  filters: Filters;
  setFilters: (patch: Partial<Filters>) => void;
  publish: (draft: Draft) => void;
  save: (id: string, draft: Draft) => void;
  toggleSold: (id: string) => void;
  remove: (id: string) => void;
};

const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore outside StoreProvider");
  return store;
}

// ponytail: همه‌چیز در حافظه است و با تازه کردن صفحه برمی‌گردد؛ با آمدن بک‌اند فقط همین فایل عوض می‌شود
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState(samples);
  const [filters, setAllFilters] = useState(noFilters);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const change = (id: string, patch: (l: Listing) => Partial<Listing>) =>
    setListings((all) => all.map((l) => (l.id === id ? { ...l, ...patch(l) } : l)));

  const store: Store = {
    listings,
    filters,
    setFilters: (patch) => setAllFilters((f) => ({ ...f, ...patch })),
    publish(draft) {
      const now = new Date().toISOString();
      setListings((all) => [{ ...fromDraft(draft), id: `mine-${Date.now()}`, createdAt: now, sold: false, mine: true }, ...all]);
      setAllFilters(noFilters); // تا آگهی تازه حتماً اول ویترین دیده شود
      setNotice("آگهی‌ات منتشر شد.");
    },
    save(id, draft) {
      change(id, () => fromDraft(draft));
      setNotice("تغییرها ذخیره شد.");
    },
    toggleSold: (id) => change(id, (l) => ({ sold: !l.sold })),
    remove(id) {
      setListings((all) => all.filter((l) => l.id !== id));
      setNotice("آگهی حذف شد.");
    },
  };

  return (
    <StoreContext value={store}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-30 flex justify-center">
        {notice && <p className="rounded-xl bg-[#2f6b45] px-6 py-3 font-bold text-white shadow-lg">{notice}</p>}
      </div>
    </StoreContext>
  );
}
