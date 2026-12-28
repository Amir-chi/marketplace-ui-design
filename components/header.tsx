"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "./store";
import { buttonClass, container, fieldClass, iconClass } from "./ui";

export function Header() {
  const { filters, setFilters } = useStore();
  const path = usePathname();
  const router = useRouter();
  const hasSearch = path === "/" || path.startsWith("/listing/");

  return (
    <header className="border-b border-line">
      <div className={`${container} grid grid-cols-[1fr_auto_auto] items-center gap-x-2 gap-y-3 py-4 md:grid-cols-[auto_1fr_auto_auto] md:gap-x-6`}>
        <Link href="/" className="flex min-h-12 items-center rounded-lg text-2xl leading-none sm:text-3xl font-extrabold">دستینه</Link>
        {hasSearch ? (
          <form
            role="search"
            className="relative order-last col-span-3 md:order-none md:col-span-1 md:max-w-xl"
            onSubmit={(e) => {
              e.preventDefault();
              if (path !== "/") router.push("/");
            }}
          >
            <svg aria-hidden viewBox="0 0 24 24" className={`${iconClass} pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted`}>
              <circle cx="11" cy="11" r="7" />
              <path d="m16.5 16.5 4 4" />
            </svg>
            <input
              type="search"
              aria-label="جستجو در آگهی‌ها"
              value={filters.query}
              onChange={(e) => setFilters({ query: e.target.value })}
              placeholder="دنبال چه می‌گردی؟"
              className={`${fieldClass} ps-12 pe-4`}
            />
          </form>
        ) : (
          <span className="hidden md:block" />
        )}
        <Link href="/my" aria-current={path === "/my" ? "page" : undefined} className={buttonClass("quiet", "px-2! sm:px-3! aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8")}>
          آگهی‌های من
        </Link>
        <Link href="/new" className={buttonClass("primary", "max-sm:px-3!")}>ثبت آگهی</Link>
      </div>
    </header>
  );
}
