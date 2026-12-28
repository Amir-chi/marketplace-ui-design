import type { Metadata } from "next";
import "@fontsource-variable/estedad";
import "./globals.css";
import { Header } from "@/components/header";
import { StoreProvider } from "@/components/store";
import { Feedback } from "./feedback";

export const metadata: Metadata = {
  title: "دستینه | بازار محصولات دست‌ساز",
  description: "محصول دست‌ساز را مستقیم از سازنده‌اش بخر، یا آگهی خودت را بگذار.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <StoreProvider>
          <Header />
          {children}
        </StoreProvider>
        <Feedback />
      </body>
    </html>
  );
}
