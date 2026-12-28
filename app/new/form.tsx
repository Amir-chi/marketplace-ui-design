"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CardBody, Photo } from "@/components/listing-card";
import { useStore } from "@/components/store";
import { Button, buttonClass, Chevron, container, fieldClass, iconClass, Message } from "@/components/ui";
import {
  categories, citiesOf, emptyDraft, MAX_PHOTO_BYTES, MAX_PHOTOS, toDigits, toDraft, validateDraft,
  type Category, type Draft, type DraftErrors,
} from "@/lib/listings";

const slots = ["عکس اصلی", "از نزدیک", "از پشت", "از کنار", "در حال استفاده", "بسته‌بندی"];
const photoTypes = ["image/jpeg", "image/png", "image/webp"];

function ErrorText({ name, errors }: { name: keyof Draft; errors: DraftErrors }) {
  return errors[name] ? <p id={`${name}-error`} className="mt-1.5 font-bold text-danger">{errors[name]}</p> : null;
}

function Label({ name, children, optional }: { name: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={name} className="mb-1.5 block text-lg font-bold">
      {children} {optional && <span className="text-base font-normal text-muted">(اختیاری)</span>}
    </label>
  );
}

function Photos({ images, onChange, errors }: { images: string[]; onChange: (images: string[]) => void; errors: DraftErrors }) {
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const update = (next: string[]) => {
    setProblem("");
    onChange(next);
  };

  // ponytail: آدرس‌های blob آزاد نمی‌شوند و با بستن صفحه پاک می‌شوند؛ با آپلود واقعی این تابع عوض می‌شود
  const add = (files: File[]) => {
    const ok = files.filter((f) => photoTypes.includes(f.type) && f.size <= MAX_PHOTO_BYTES);
    const room = MAX_PHOTOS - images.length;
    setProblem(ok.length < files.length ? "فقط عکس تا ۱۰ مگابایت." : ok.length > room ? "حداکثر ۶ عکس." : "");
    onChange([...images, ...ok.slice(0, room).map((f) => URL.createObjectURL(f))]);
  };

  return (
    <fieldset>
      <legend className="text-lg font-bold">عکس‌ها</legend>
      <p id="photo-help" className="mb-3 text-muted">برای عکس اصلی یک عکس تمیز و روشن بگذار؛ فقط خود محصول، روی زمینه‌ی ساده.</p>
      <input
        ref={input}
        type="file"
        hidden
        multiple
        accept={photoTypes.join()}
        onChange={(e) => {
          add([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {slots.map((slot, i) => {
          const src = images[i];
          const next = i === images.length;
          return (
            <li key={slot} className="relative aspect-square">
              {src ? (
                <div className="photo absolute inset-0 overflow-hidden rounded-xl bg-line">
                  <Photo src={src} alt={slot} sizes="200px" />
                  <button
                    type="button"
                    aria-label={`حذف عکس ${(i + 1).toLocaleString("fa-IR")}`}
                    onClick={() => update(images.filter((_, n) => n !== i))}
                    className="absolute end-0 top-0 grid size-11 cursor-pointer place-items-center"
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-ink text-white">
                      <svg aria-hidden viewBox="0 0 24 24" className={iconClass}><path d="M7 7l10 10M17 7 7 17" /></svg>
                    </span>
                  </button>
                  {i === 0 ? (
                    <p className="absolute inset-x-0 bottom-0 bg-ink py-1.5 text-center text-sm font-bold text-white">عکس اصلی</p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => update([src, ...images.filter((_, n) => n !== i)])}
                      className="absolute inset-x-0 bottom-0 min-h-11 cursor-pointer bg-sheet text-sm font-bold hover:bg-[#efeee6]"
                    >
                      اصلی شود
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  id={next ? "images" : undefined}
                  tabIndex={next ? 0 : -1}
                  aria-label={next ? `اضافه کردن عکس: ${slot}` : slot}
                  aria-describedby={errors.images ? "images-error photo-help" : "photo-help"}
                  onClick={() => input.current?.click()}
                  className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed p-1 text-sm hover:border-ink hover:bg-sheet ${next ? `bg-sheet font-bold ${errors.images ? "border-danger" : "border-ink"}` : "border-line text-muted"}`}
                >
                  {next && <svg aria-hidden viewBox="0 0 24 24" className={`${iconClass} size-7`}><path d="M12 5v14M5 12h14" /></svg>}
                  {slot}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p role="status" className="font-bold text-danger">{problem}</p>
      <ErrorText name="images" errors={errors} />
    </fieldset>
  );
}

export function ListingForm({ editId }: { editId?: string }) {
  const { listings, publish, save } = useStore();
  const router = useRouter();
  const editing = editId ? listings.find((l) => l.id === editId && l.mine) : undefined;
  const [draft, setDraft] = useState(editing ? toDraft(editing) : emptyDraft);
  const [tried, setTried] = useState(false);
  const sent = useRef(false);

  if (editId && !editing)
    return (
      <main className={container}>
        <Message title="این آگهی پیدا نشد.">
          <Link href="/my" className={buttonClass("secondary")}>آگهی‌های من</Link>
        </Message>
      </main>
    );

  const errors = tried ? validateDraft(draft) : {};
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const text = (name: "title" | "city" | "phone" | "messenger" | "description") => ({
    id: name,
    name,
    value: draft[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ [name]: e.target.value }),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const first = Object.keys(validateDraft(draft))[0];
    if (first) {
      setTried(true);
      const el = document.getElementById(first);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center" });
      return;
    }
    if (sent.current) return; // کلیک دوم آگهی دوم نسازد
    sent.current = true;
    if (editId) save(editId, draft);
    else publish(draft);
    router.push(editId ? "/my" : "/");
  };

  return (
    <main>
      <form noValidate onSubmit={submit}>
        <div className={`${container} grid gap-10 pt-8 pb-10 lg:grid-cols-[minmax(0,42rem)_17.5rem] lg:justify-between`}>
          <div className="space-y-8">
            <h1 className="text-3xl font-extrabold md:text-4xl">{editId ? "ویرایش آگهی" : "ثبت آگهی"}</h1>
            <Photos images={draft.images} onChange={(images) => set({ images })} errors={errors} />

            <div>
              <Label name="title">عنوان</Label>
              <input {...text("title")} maxLength={60} placeholder="مثلاً کاسه‌ی سفالی لعاب آبی" className={`${fieldClass} px-4`} />
              <ErrorText name="title" errors={errors} />
            </div>

            <fieldset aria-describedby={errors.category ? "category-error" : undefined}>
              <legend className="mb-2 text-lg font-bold">دسته</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(categories) as Category[]).map((key, i) => {
                  const c = categories[key];
                  const active = draft.category === key;
                  return (
                    <label
                      key={key}
                      className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${active ? "font-bold" : "bg-sheet inset-ring-1 inset-ring-[#8b897f] hover:inset-ring-ink"}`}
                      style={active ? { backgroundColor: c.bg, color: c.on } : undefined}
                    >
                      <input id={i === 0 ? "category" : undefined} type="radio" name="category" checked={active} onChange={() => set({ category: key })} className="sr-only" />
                      <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: active ? c.on : c.bg }} />
                      {c.name}
                    </label>
                  );
                })}
              </div>
              <ErrorText name="category" errors={errors} />
            </fieldset>

            <div>
              <Label name="price">قیمت</Label>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="relative w-full sm:w-72">
                  <input
                    id="price"
                    inputMode="numeric"
                    autoComplete="off"
                    disabled={draft.negotiable}
                    value={draft.price && !draft.negotiable ? Number(draft.price).toLocaleString("fa-IR") : ""}
                    onChange={(e) => set({ price: toDigits(e.target.value).slice(0, 10) })}
                    aria-invalid={errors.price ? true : undefined}
                    aria-describedby={errors.price ? "price-error price-unit" : "price-unit"}
                    className={`${fieldClass} ps-4 pe-16 disabled:bg-line`}
                  />
                  <span id="price-unit" className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-muted">تومان</span>
                </span>
                <label className="flex min-h-11 cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={draft.negotiable} onChange={(e) => set({ negotiable: e.target.checked })} className="size-5 accent-ink" />
                  توافقی
                </label>
              </div>
              <ErrorText name="price" errors={errors} />
            </div>

            <div className="grid gap-8 sm:grid-cols-2 sm:gap-4">
              <div>
                <Label name="city">شهر</Label>
                <div className="relative">
                  <input {...text("city")} list="cities" maxLength={40} autoComplete="address-level2" className={`city-field ${fieldClass} ps-4 pe-10`} />
                  <Chevron />
                </div>
                <datalist id="cities">{citiesOf(listings).map((c) => <option key={c} value={c} />)}</datalist>
                <ErrorText name="city" errors={errors} />
              </div>
              <div>
                <Label name="phone">شماره‌ی موبایل</Label>
                <input {...text("phone")} type="tel" dir="ltr" maxLength={20} autoComplete="tel" placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰" className={`${fieldClass} px-4 text-right`} />
                <ErrorText name="phone" errors={errors} />
              </div>
            </div>

            <div>
              <Label name="description" optional>توضیح</Label>
              <textarea {...text("description")} rows={4} maxLength={1000} placeholder="جنس، اندازه و روش ساخت را بنویس." className={`${fieldClass} px-4 py-3`} />
              <ErrorText name="description" errors={errors} />
            </div>

            <div>
              <Label name="messenger" optional>آیدی پیام‌رسان</Label>
              <input {...text("messenger")} maxLength={60} placeholder="مثلاً تلگرام: @dastine" className={`${fieldClass} px-4`} />
            </div>
          </div>

          <aside aria-label="پیش‌نمایش" className="w-56 lg:sticky lg:top-8 lg:w-auto lg:self-start">
            <p className="mb-3 text-muted">آگهی‌ات این‌طور دیده می‌شود</p>
            <CardBody
              listing={{
                id: "preview", createdAt: "", sold: false, mine: true, phone: "",
                images: draft.images,
                title: draft.title.trim() || "عنوان محصول",
                category: draft.category ?? "other",
                price: draft.negotiable ? null : Number(draft.price),
                city: draft.city.trim() || "شهر",
              }}
            />
          </aside>
        </div>

        <div className="sticky bottom-0 z-10 border-t border-line bg-paper py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className={container}>
            <Button type="submit" className="w-full text-lg sm:w-60">{editId ? "ذخیره‌ی تغییرها" : "انتشار آگهی"}</Button>
          </div>
        </div>
      </form>
    </main>
  );
}
