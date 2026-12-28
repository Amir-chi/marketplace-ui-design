"use client";

import Link from "next/link";
import { useState } from "react";
import { categoryColors, ListingGrid, Photo, PriceTag } from "@/components/listing-card";
import { useStore } from "@/components/store";
import { Button, buttonClass, container, Message } from "@/components/ui";
import { categories, similarTo, type Listing } from "@/lib/listings";

function Contact({ listing }: { listing: Listing }) {
  const [open, setOpen] = useState(false);
  const [copy, setCopy] = useState("کپی شماره");

  if (!open) return <Button className="w-full text-lg" onClick={() => setOpen(true)}>تماس با فروشنده</Button>;

  return (
    <div>
      <p role="status" className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-muted">شماره‌ی فروشنده</span>
        <bdi dir="ltr" className="text-2xl font-extrabold select-all">
          {listing.phone.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]).replace(/^(.{4})(.{3})/, "$1 $2 ")}
        </bdi>
      </p>
      {listing.messenger && (
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="text-muted">آیدی پیام‌رسان</span>
          <bdi className="font-bold break-all select-all">{listing.messenger}</bdi>
        </p>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a href={`tel:${listing.phone}`} autoFocus className={buttonClass()}>تماس بگیر</a>
        <Button
          look="secondary"
          onClick={() =>
            Promise.resolve()
              .then(() => navigator.clipboard.writeText(listing.phone))
              .then(() => setCopy("کپی شد"), () => setCopy("کپی نشد"))
          }
        >
          <span aria-live="polite">{copy}</span>
        </Button>
      </div>
    </div>
  );
}

export function Detail({ id }: { id: string }) {
  const { listings } = useStore();
  const [shown, setShown] = useState(0);
  const listing = listings.find((l) => l.id === id);

  if (!listing)
    return (
      <main className={container}>
        <Message title="این آگهی پیدا نشد.">
          <Link href="/" className={buttonClass("secondary")}>برگشت به ویترین</Link>
        </Message>
      </main>
    );

  const similar = similarTo(listing, listings);

  return (
    <main className={`${container} pt-4 max-md:pb-52 md:pt-8 md:pb-16`}>
      <div className="grid gap-6 md:grid-cols-2 md:items-start md:gap-12">
        <div>
          <div className="rounded-[20px] p-3 md:p-6" style={categoryColors(listing)}>
            <div className="relative h-[42svh] min-h-64 md:h-[70svh]">
              <Photo src={listing.images[shown]} alt={listing.title} fit="object-contain" sizes="(min-width: 768px) 50vw, 100vw" priority />
            </div>
          </div>
          {listing.images.length > 1 && (
            <ul className="mt-3 grid max-w-md grid-cols-6 gap-1 sm:gap-2">
              {listing.images.map((src, i) => (
                <li key={src}>
                  <button
                    type="button"
                    aria-label={`عکس ${(i + 1).toLocaleString("fa-IR")}`}
                    aria-pressed={i === shown}
                    onClick={() => setShown(i)}
                    className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg aria-pressed:ring-3 aria-pressed:ring-ink"
                  >
                    <Photo src={src} alt="" sizes="64px" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="md:sticky md:top-8">
          <p className="text-muted">{categories[listing.category].name}، {listing.city}</p>
          <h1 className="mt-1 text-3xl leading-tight font-extrabold text-balance wrap-anywhere md:text-5xl md:leading-tight">{listing.title}</h1>
          <PriceTag listing={listing} className="mt-5 py-2 ps-5 pe-4 text-xl md:text-2xl" />
          {listing.description && <p className="mt-6 max-w-prose text-lg whitespace-pre-line wrap-anywhere">{listing.description}</p>}
          <div className="z-20 mt-8 max-w-md max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:max-w-none max-md:border-t max-md:border-line max-md:bg-paper max-md:px-4 max-md:pt-3 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {listing.sold ? <p className="py-3 text-lg font-bold">این محصول فروخته شده است.</p> : <Contact listing={listing} />}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-12 border-t border-line pt-8 md:mt-20 md:pt-12">
          <h2 className="mb-6 text-2xl font-extrabold md:text-3xl">شبیه این</h2>
          {/* در شبکه‌ی ۳ ستونی، کارت چهارم تنها در ردیف دوم نماند */}
          <div className="sm:max-lg:[&_li:nth-child(4)]:hidden">
            <ListingGrid listings={similar} />
          </div>
        </section>
      )}
    </main>
  );
}
