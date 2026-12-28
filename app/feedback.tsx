"use client";

import dynamic from "next/dynamic";

// شرط همین‌جاست تا کد ابزار اصلاً وارد خروجی نهایی نشود
export const Feedback =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("agentation").then((m) => m.Agentation), { ssr: false })
    : () => null;
