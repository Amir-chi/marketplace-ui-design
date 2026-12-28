export const categories = {
  pottery: { name: "سفال و سرامیک", bg: "#b4472a", on: "#ffffff" },
  textile: { name: "بافتنی و پارچه", bg: "#2f6b45", on: "#ffffff" },
  leather: { name: "چرم", bg: "#6e4428", on: "#ffffff" },
  jewelry: { name: "زیورآلات", bg: "#2450a8", on: "#ffffff" },
  wood: { name: "چوب", bg: "#e3a72f", on: "#1c1b18" },
  food: { name: "خوراکی خانگی", bg: "#9b1b3f", on: "#ffffff" },
  other: { name: "سایر", bg: "#5f5e5a", on: "#ffffff" },
} as const;

export type Category = keyof typeof categories;

export type Listing = {
  id: string;
  title: string;
  category: Category;
  price: number | null; // null = توافقی
  city: string;
  phone: string;
  messenger?: string;
  description?: string;
  images: string[]; // خانه‌ی 0 = عکس اصلی
  createdAt: string;
  sold: boolean;
  mine: boolean;
};

export type Sort = "newest" | "cheapest";
export type Filters = { query: string; category: Category | null; city: string; sort: Sort };
export const noFilters: Filters = { query: "", category: null, city: "", sort: "newest" };

export const formatPrice = (price: number | null) =>
  price === null ? "توافقی" : `${price.toLocaleString("fa-IR")} تومان`;

// ی/ک عربی و نیم‌فاصله نباید جلوی پیدا شدن آگهی را بگیرند
const normalize = (s: string) =>
  s.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\s]+/g, " ").trim().toLowerCase();

export function filterListings(items: Listing[], f: Filters) {
  const words = normalize(f.query).split(" ").filter(Boolean);
  return items
    .filter((l) => {
      const text = normalize(`${l.title} ${l.description ?? ""} ${categories[l.category].name}`);
      return (
        (!f.category || l.category === f.category) &&
        (!f.city || l.city === f.city) &&
        words.every((w) => text.includes(w))
      );
    })
    .sort((a, b) =>
      f.sort === "cheapest"
        ? (a.price ?? Infinity) === (b.price ?? Infinity)
          ? 0
          : (a.price ?? Infinity) - (b.price ?? Infinity)
        : b.createdAt.localeCompare(a.createdAt),
    );
}

const sample = (
  image: string,
  title: string,
  price: number | null,
  city: string,
  day: number,
  description: string,
): Listing => ({
  id: image,
  title,
  category: image.split("-")[0] as Category,
  price,
  city,
  phone: "09120000000", // شماره‌ی نمونه
  description,
  images: [`/samples/${image}.jpg`],
  createdAt: `2026-12-${String(day).padStart(2, "0")}`,
  sold: false,
  mine: false,
});

export const samples: Listing[] = [
  sample("pottery-1", "ست چهار فنجان سفید", 1_280_000, "لالجین", 27, "چهار فنجان با لبه‌ی نامنظم و لعاب مات."),
  sample("textile-1", "کیسه‌ی خرید توری", 340_000, "رشت", 26, "بافته‌شده با نخ پنبه‌ای، سبک و جادار."),
  sample("leather-1", "کیف کارت دست‌دوز", 690_000, "تبریز", 26, "چرم طبیعی گاوی با دوخت دستی."),
  sample("wood-1", "قاشق چوبی تراش‌خورده", 220_000, "ساری", 25, "از چوب گردو، پرداخت‌شده با روغن خوراکی."),
  sample("jewelry-1", "گوشواره‌ی پروانه", 450_000, "تهران", 25, "گوشواره‌ی کاغذی مقاوم‌شده با رزین."),
  sample("food-1", "مربای زغال‌اخته", 280_000, "تبریز", 24, "شیشه‌ی نیم‌کیلویی، بدون رنگ و نگهدارنده."),
  sample("pottery-3", "گلدان حلقه‌ای", 860_000, "اصفهان", 23, "سفال خاکی‌رنگ، ارتفاع ۲۲ سانتی‌متر."),
  sample("textile-3", "پلیور بافت درشت سبز", 2_450_000, "مشهد", 22, "پشم طبیعی، سایز متوسط."),
  sample("leather-2", "کیف دوشی چرم عسلی", 3_900_000, "تهران", 21, "جادار، مناسب لپ‌تاپ ۱۳ اینچ."),
  sample("jewelry-2", "انگشتر نقره‌ی چکش‌خورده", 1_750_000, "اصفهان", 20, "نقره‌ی ۹۲۵، سایز قابل سفارش."),
  sample("food-2", "کوکی شکلاتی خانگی", 190_000, "تهران", 20, "بسته‌ی ۱۲ تایی، پخت همان روز."),
  sample("wood-2", "اسباب‌بازی پرنده‌ها", 520_000, "رشت", 19, "چوب راش با رنگ بی‌ضرر برای کودک."),
  sample("pottery-2", "سه‌تایی گلدان خاکی", null, "لالجین", 18, "سه گلدان دست‌ساز، فروش یکجا یا جدا."),
  sample("textile-4", "دیوارکوب مکرومه", 780_000, "یزد", 17, "نخ پنبه‌ای روی چوب طبیعی، عرض ۶۰ سانتی‌متر."),
  sample("leather-3", "دفترچه‌ی جلد چرمی", 640_000, "مشهد", 16, "۲۰۰ برگ کاغذ کرم، با بند چرمی."),
  sample("food-3", "عسل طبیعی کوهستان", 950_000, "سنندج", 15, "شیشه‌ی یک‌کیلویی از کندوی خودمان."),
  sample("jewelry-3", "حلقه‌ی مشبک نقره", 2_100_000, "یزد", 14, "نقره‌ی ۹۲۵ با سوراخ‌کاری دستی."),
  sample("wood-3", "کاسه‌ی چوبی دو رنگ", 580_000, "ساری", 13, "رنگ خوراکی در بیرون، روغن طبیعی در داخل."),
  sample("pottery-4", "کاسه‌ی بزرگ لبه‌دار", 1_120_000, "اصفهان", 12, "داخل لعاب آبی، بیرون سفید مات."),
  sample("textile-2", "کیف دستی قلاب‌بافی", 890_000, "رشت", 11, "دو رنگ، با آستر پارچه‌ای."),
  sample("leather-4", "کیف اداری چرم قهوه‌ای", null, "تبریز", 10, "دوخت دستی با سگک برنجی."),
].map((l) => ({ ...l, mine: ["pottery-1", "wood-3"].includes(l.id), sold: l.id === "wood-3" }));


export const MAX_PHOTOS = 6;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export type Draft = {
  images: string[];
  title: string;
  category: Category | null;
  price: string; // فقط رقم لاتین
  negotiable: boolean;
  city: string;
  phone: string;
  messenger: string;
  description: string;
};

export const emptyDraft: Draft = {
  images: [], title: "", category: null, price: "", negotiable: false,
  city: "", phone: "", messenger: "", description: "",
};

export const toDraft = (l: Listing): Draft => ({
  images: l.images, title: l.title, category: l.category,
  price: l.price === null ? "" : String(l.price), negotiable: l.price === null,
  city: l.city, phone: l.phone, messenger: l.messenger ?? "", description: l.description ?? "",
});

/** رقم‌های فارسی و عربی را لاتین می‌کند و هر چیز غیر رقم را حذف می‌کند. */
export const toDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/\D/g, "");

export const normalizePhone = (s: string) => toDigits(s).replace(/^(0098|98)(?=9)/, "0");

export type DraftErrors = Partial<Record<keyof Draft, string>>;

// ترتیب کلیدها همان ترتیب فیلدها در فرم است؛ فرم روی اولین خطا می‌ایستد
export function validateDraft(d: Draft): DraftErrors {
  const e: DraftErrors = {};
  const title = d.title.trim().length;
  if (d.images.length < 1) e.images = "حداقل یک عکس بگذار.";
  else if (d.images.length > MAX_PHOTOS) e.images = "حداکثر ۶ عکس.";
  if (title < 3 || title > 60) e.title = "عنوان باید بین ۳ تا ۶۰ حرف باشد.";
  if (!d.category) e.category = "یک دسته انتخاب کن.";
  if (!d.negotiable && !(Number(d.price) > 0)) e.price = "قیمت را بنویس یا «توافقی» را انتخاب کن.";
  if (!d.city.trim()) e.city = "شهر را بنویس.";
  if (!/^09\d{9}$/.test(normalizePhone(d.phone))) e.phone = "شماره‌ی موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.";
  if (d.description.length > 1000) e.description = "توضیح باید کمتر از ۱۰۰۰ حرف باشد.";
  return e;
}

/** فقط بعد از validateDraft بدون خطا صدا زده شود. */
export const fromDraft = (d: Draft) => ({
  images: d.images,
  title: d.title.trim(),
  category: d.category ?? ("other" as const),
  price: d.negotiable ? null : Number(d.price),
  city: d.city.trim(),
  phone: normalizePhone(d.phone),
  messenger: d.messenger.trim() || undefined,
  description: d.description.trim() || undefined,
});

export const similarTo = (listing: Listing, items: Listing[]) =>
  items.filter((l) => l.category === listing.category && l.id !== listing.id && !l.sold).slice(0, 4);

export const citiesOf = (items: Listing[]) =>
  [...new Set(items.map((l) => l.city))].sort((a, b) => a.localeCompare(b, "fa"));
