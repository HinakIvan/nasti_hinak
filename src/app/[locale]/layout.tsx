import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/dictionaries";
import { CartProvider } from "@/components/cart-provider";
export function generateStaticParams() { return [{ locale: "en" }, { locale: "ru" }]; }
export default async function LocalizedLayout({ children, params }: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  return <div lang={locale as Locale} data-locale={locale}><CartProvider>{children}</CartProvider></div>;
}
