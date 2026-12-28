import type { Metadata } from "next";
import { samples } from "@/lib/listings";
import { Detail } from "./detail";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const listing = samples.find((l) => l.id === id);
  return { title: `${listing?.title ?? "آگهی"} | دستینه`, description: listing?.description };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <Detail key={id} id={id} />;
}
