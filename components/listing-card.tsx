"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { categories, formatPrice, type Listing } from "@/lib/listings";

export const categoryColors = (l: Pick<Listing, "category">) => ({
  backgroundColor: categories[l.category].bg,
  color: categories[l.category].on,
});

export function Photo({ src, alt, fit = "object-cover", sizes, priority }: {
  src?: string;
  alt: string;
  fit?: string;
  sizes: string;
  priority?: boolean;
}) {
  const [broken, setBroken] = useState<string>();
  // عکس نبود یا باز نشد: رنگ دسته از والد دیده می‌شود و نام محصول جای عکس می‌آید
  if (!src || broken === src)
    return <span className="absolute inset-0 grid place-items-center p-4 text-center font-bold">{alt}</span>;
  return (
    <Image src={src} alt={alt} fill sizes={sizes} preload={priority} unoptimized={src.startsWith("blob:")} onError={() => setBroken(src)} className={fit} />
  );
}

export function PriceTag({ listing, className = "" }: { listing: Listing; className?: string }) {
  return (
    <p className={`flex w-fit max-w-full items-center gap-2 rounded-e-lg leading-snug font-bold ${className}`} style={categoryColors(listing)}>
      <span className="min-w-0">{formatPrice(listing.price)}</span>
      <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-paper" />
    </p>
  );
}

export function CardBody({ listing, priority }: { listing: Listing; priority?: boolean }) {
  return (
    <>
      <div className="photo relative aspect-4/5 overflow-hidden rounded-xl" style={categoryColors(listing)}>
        <Photo
          src={listing.images[0]}
          alt={listing.title}
          priority={priority}
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
          fit={`object-cover transition-[scale] duration-300 ease-out group-hover:scale-103 ${listing.sold ? "grayscale" : ""}`}
        />
        {listing.sold && <p className="absolute start-3 top-3 rounded-lg bg-ink px-3 py-1 text-sm font-bold text-white">فروخته شد</p>}
        <PriceTag listing={listing} className="absolute start-0 bottom-3 py-1.5 ps-3 pe-2.5 text-sm sm:text-base" />
      </div>
      <h3 className="mt-3 leading-snug font-bold wrap-anywhere sm:text-lg">{listing.title}</h3>
      <p className="mt-1 text-sm text-muted">
        {categories[listing.category].name}، {listing.city}
      </p>
    </>
  );
}

export function ListingGrid({ listings, priorityCount = 0 }: { listings: Listing[]; priorityCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
      {listings.map((l, i) => (
        <li key={l.id}>
          <Link href={`/listing/${l.id}`} className="group block rounded-xl">
            <CardBody listing={l} priority={i < priorityCount} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
