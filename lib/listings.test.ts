import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import {
  categories, emptyDraft, filterListings, formatPrice, fromDraft, noFilters, samples, similarTo, toDraft, toDigits, validateDraft,
} from "./listings.ts";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test("category and city combine", () => {
  const r = filterListings(samples, { ...noFilters, category: "leather", city: "تبریز" });
  assert.deepEqual(r.map((l) => l.id), ["leather-1", "leather-4"]);
});
test("cheapest is ascending with negotiable last", () => {
  const p = filterListings(samples, { ...noFilters, sort: "cheapest" }).map((l) => l.price ?? Infinity);
  assert.deepEqual(p, [...p].sort((a, b) => (a === b ? 0 : a - b)));
  assert.equal(p.at(-1), Infinity);
});
test("newest first", () => assert.equal(filterListings(samples, noFilters)[0].id, "pottery-1"));
test("search handles Arabic letters, half-space and no match", () => {
  assert.equal(filterListings(samples, { ...noFilters, query: "كيف كارت" })[0].id, "leather-1");
  assert.equal(filterListings(samples, { ...noFilters, query: "کیسه ی" })[0].id, "textile-1");
  assert.equal(filterListings(samples, { ...noFilters, query: "ققققق" }).length, 0);
});
test("price format", () => {
  assert.equal(formatPrice(null), "توافقی");
  assert.equal(formatPrice(340000), "۳۴۰٬۰۰۰ تومان");
});
test("every sample photo exists", () => {
  for (const l of samples) assert.ok(existsSync(`public${l.images[0]}`), l.id);
});
test("category label contrast is at least 4.5", () => {
  for (const c of Object.values(categories)) {
    const [hi, lo] = [luminance(c.bg), luminance(c.on)].sort((a, b) => b - a);
    assert.ok((hi + 0.05) / (lo + 0.05) >= 4.5, c.name);
  }
});

const good = { ...emptyDraft, images: ["a.jpg"], title: "کاسه", category: "wood" as const, price: "1000", city: "ساری", phone: "۰۹۱۲۰۰۰۰۰۰۰" };

test("empty form reports every required field, in form order", () =>
  assert.deepEqual(Object.keys(validateDraft(emptyDraft)), ["images", "title", "category", "price", "city", "phone"]));
test("valid form, Persian digits and +98 pass", () => {
  assert.deepEqual(validateDraft(good), {});
  assert.deepEqual(validateDraft({ ...good, phone: "+98 912 000 0000" }), {});
  assert.equal(fromDraft(good).phone, "09120000000");
});
test("bad values fail", () => {
  for (const phone of ["0912000000", "02112345678", "", "091200000000"]) assert.ok(validateDraft({ ...good, phone }).phone, phone);
  assert.ok(validateDraft({ ...good, price: "0" }).price);
  assert.ok(validateDraft({ ...good, title: "  آ  " }).title);
  assert.ok(validateDraft({ ...good, title: "آ".repeat(61) }).title);
});
test("negotiable needs no price", () => {
  const d = { ...good, price: "", negotiable: true };
  assert.deepEqual(validateDraft(d), {});
  assert.equal(fromDraft(d).price, null);
});
test("digits", () => assert.equal(toDigits("۱٬۲۳٤ تومان"), "1234"));
test("editing round-trips", () => assert.deepEqual(validateDraft(toDraft(samples[0])), {}));
test("similar: same category, never itself or sold, at most four", () => {
  for (const l of samples) {
    const r = similarTo(l, samples);
    assert.ok(r.length <= 4 && r.every((s) => s.category === l.category && s.id !== l.id && !s.sold));
  }
});
