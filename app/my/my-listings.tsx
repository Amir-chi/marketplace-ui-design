"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { categoryColors, Photo } from "@/components/listing-card";
import { useStore } from "@/components/store";
import { Button, buttonClass, container, Message } from "@/components/ui";
import { formatPrice, type Listing } from "@/lib/listings";

export function MyListings() {
  const { listings, toggleSold, remove } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Listing>();
  const mine = listings.filter((l) => l.mine);

  return (
    <main className={`${container} pt-8 pb-16`}>
      <h1 className="mb-6 text-3xl font-extrabold md:text-4xl">آگهی‌های من</h1>
      {mine.length === 0 && (
        <Message title="هنوز آگهی نگذاشته‌ای.">
          <Link href="/new" className={buttonClass()}>ثبت آگهی</Link>
        </Message>
      )}
      <ul className="divide-y divide-line">
        {mine.map((l) => (
          <li key={l.id} className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
            <Link href={`/listing/${l.id}`} className="group flex min-w-0 items-center gap-4 rounded-xl">
              <span className="photo relative h-28 w-22 shrink-0 overflow-hidden rounded-xl text-xs" style={categoryColors(l)}>
                <Photo src={l.images[0]} alt="" sizes="88px" fit={`object-cover ${l.sold ? "grayscale" : ""}`} />
              </span>
              <span className="min-w-0">
                <span className="block text-lg leading-snug font-bold wrap-anywhere group-hover:underline">{l.title}</span>
                <span className="block">{formatPrice(l.price)}</span>
                <span className={`block text-sm ${l.sold ? "font-bold" : "text-muted"}`}>{l.sold ? "فروخته شد" : "در ویترین است"}</span>
              </span>
            </Link>
            <div className="grid grid-cols-3 gap-2 md:flex">
              <Link href={`/new?edit=${l.id}`} className={buttonClass("secondary", "px-3!")}>ویرایش</Link>
              <Button look="secondary" className="px-3!" onClick={() => toggleSold(l.id)}>{l.sold ? "موجود شد" : "فروخته شد"}</Button>
              <Button
                look="quiet"
                className="px-3! text-danger!"
                onClick={() => {
                  setTarget(l);
                  dialog.current?.showModal();
                }}
              >
                حذف
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} aria-labelledby="delete-title" className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-[20px] bg-paper p-6 text-ink backdrop:bg-black/50">
        <h2 id="delete-title" className="text-xl font-extrabold">این آگهی حذف شود؟</h2>
        <p className="mt-2 wrap-anywhere">«{target?.title}» از ویترین پاک می‌شود و برنمی‌گردد.</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button look="secondary" onClick={() => dialog.current?.close()}>انصراف</Button>
          <Button
            look="danger"
            onClick={() => {
              if (target) remove(target.id);
              dialog.current?.close();
            }}
          >
            حذف آگهی
          </Button>
        </div>
      </dialog>
    </main>
  );
}
