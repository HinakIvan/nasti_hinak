import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";
export default async function CatalogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  const isRu = locale === "ru";
  return <><SiteHeader locale={locale as Locale} /><main className="frame-shell min-h-[70vh] py-16 sm:py-24">
    <p className="eyebrow mb-4">{isRu ? "ИССЛЕДУЙ И НАХОДИ" : "EXPLORE & DISCOVER"}</p><h1 className="display-title text-6xl sm:text-8xl">{isRu ? "Каталог" : "The edit."}</h1>
    <p className="mt-5 max-w-xl text-sm leading-7 text-muted">{isRu ? "Здесь появится библиотека хореографий, онлайн-программ и индивидуальных форматов обучения." : "A curated library of choreography breakdowns, online programs and individual dance experiences."}</p>
    <div className="mt-12 grid gap-4 border-y border-soft py-6 sm:grid-cols-3">{(isRu ? ["Разбор хореографии", "Постановка соло", "Онлайн-программы"] : ["Choreography breakdown", "Solo production", "Online programs"]).map((item) => <div key={item} className="surface-card p-5 text-sm">{item}</div>)}</div>
    <Link href={`/${locale}`} className="mt-8 inline-flex text-xs text-[#d6c3b4]">← {isRu ? "На главную" : "Back home"}</Link>
  </main><SiteFooter locale={locale as Locale} /></>;
}
