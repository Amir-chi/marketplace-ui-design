const looks = {
  primary: "bg-ink text-white hover:bg-[#38362f]",
  secondary: "bg-sheet text-ink inset-ring-1 inset-ring-ink hover:bg-[#efeee6]",
  quiet: "text-ink hover:bg-[#efeee6]",
  danger: "bg-danger text-white hover:bg-[#8f1d17]",
};
type Look = keyof typeof looks;

/** برای لینک‌هایی که باید شکل دکمه باشند هم استفاده می‌شود. */
export const buttonClass = (look: Look = "primary", extra = "") =>
  `press inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 font-bold whitespace-nowrap ${looks[look]} ${extra}`;

export function Button({ look, className, ...props }: React.ComponentProps<"button"> & { look?: Look }) {
  return <button type="button" className={buttonClass(look, className)} {...props} />;
}

export const fieldClass =
  "min-h-12 w-full rounded-xl bg-sheet inset-ring-1 inset-ring-[#8b897f] placeholder:text-muted hover:inset-ring-ink aria-invalid:inset-ring-2 aria-invalid:inset-ring-danger";

export const container = "mx-auto w-full max-w-7xl px-4 md:px-8";

export const iconClass = "size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]";

/** فلش همه‌ی فهرست‌های کشویی؛ والد باید relative باشد. */
export const Chevron = () => (
  <svg aria-hidden viewBox="0 0 24 24" className={`${iconClass} pointer-events-none absolute end-3 top-1/2 -translate-y-1/2`}>
    <path d="m7 10 5 5 5-5" />
  </svg>
);

export function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-20 text-center">
      <p className="mb-5 text-xl font-bold">{title}</p>
      {children}
    </div>
  );
}
