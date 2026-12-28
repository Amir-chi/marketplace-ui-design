import type { Metadata } from "next";
import { MyListings } from "./my-listings";

export const metadata: Metadata = { title: "آگهی‌های من | دستینه" };

export default function Page() {
  return <MyListings />;
}
