"use client";

import { ListingGrid } from "@/components/listing-card";
import { useStore } from "@/components/store";
import { Button, container, fieldClass, iconClass, Message } from "@/components/ui";
import { categories, citiesOf, filterListings, noFilters, type Category, type Sort } from "@/lib/listings";

const chips: [Category | null, { name: string; bg: string; on: string }][] = [
  [null, { name: "همه", bg: "#1c1b18", on: "#ffffff" }],
  ...(Object.entries(categories) as [Category, (typeof categories)[Category]][]),
];

function Select({ label, ...props }: React.ComponentProps<"select"> & { label: string }) {
  return (
    <span className="relative flex-1 md:w-44 md:flex-none">
      <select aria-label={label} {...props} className={`${fieldClass} cursor-pointer appearance-none ps-4 pe-10`} />
      <svg aria-hidden viewBox="0 0 24 24" className={`${iconClass} pointer-events-none absolute end-3 top-1/2 -translate-y-1/2`}>
        <path d="m7 10 5 5 5-5" />
      </svg>
    </span>
  );
}

export default function Home() {
  const { listings, filters, setFilters } = useStore();
  const results = filterListings(listings, filters);

  return (
    <main className={`${container} pb-16`}>
      <h1 className="max-w-3xl pt-8 pb-6 text-3xl leading-tight font-extrabold text-balance md:pt-12 md:pb-8 md:text-5xl">
        چیزهای دست‌ساز، مستقیم از سازنده‌اش
      </h1>
      <div role="group" aria-label="دسته‌ها" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {chips.map(([key, c]) => {
          const active = filters.category === key;
          return (
            <button
              key={c.name}
              type="button"
              aria-pressed={active}
              onClick={() => setFilters({ category: key })}
              className={`press flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 whitespace-nowrap ${active ? "font-bold" : "bg-sheet inset-ring-1 inset-ring-line hover:inset-ring-ink"}`}
              style={active ? { backgroundColor: c.bg, color: c.on } : undefined}
            >
              {key && <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: active ? c.on : c.bg }} />}
              {c.name}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col-reverse gap-3 pt-3 pb-5 md:flex-row md:items-center md:justify-between">
        <p role="status" className="text-sm text-muted">{results.length.toLocaleString("fa-IR")} آگهی</p>
        <div className="flex gap-2">
          <Select label="شهر" value={filters.city} onChange={(e) => setFilters({ city: e.target.value })}>
            <option value="">همه‌ی شهرها</option>
            {citiesOf(listings).map((c) => <option key={c}>{c}</option>)}
          </Select>
          <Select label="مرتب‌سازی" value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value as Sort })}>
            <option value="newest">جدیدترین</option>
            <option value="cheapest">ارزان‌ترین</option>
          </Select>
        </div>
      </div>
      {results.length ? (
        <ListingGrid listings={results} priorityCount={4} />
      ) : (
        <Message title="چیزی پیدا نشد.">
          <Button look="secondary" onClick={() => setFilters(noFilters)}>پاک کردن فیلترها</Button>
        </Message>
      )}
    </main>
  );
}
