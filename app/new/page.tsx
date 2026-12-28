import type { Metadata } from "next";
import { ListingForm } from "./form";

export const metadata: Metadata = { title: "ثبت آگهی | دستینه" };

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  return <ListingForm key={edit ?? "new"} editId={edit} />;
}
