import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  const isRu = locale === "ru";
  return <><SiteHeader locale={locale as Locale} /><main className="frame-shell min-h-[70vh] py-16 sm:py-24">
    <p className="eyebrow mb-4">{isRu ? "ЗНАКОМСТВО" : "A LITTLE INTRODUCTION"}</p><h1 className="display-title max-w-3xl text-6xl sm:text-8xl">{isRu ? "О Насте." : "Meet Nastia."}</h1>
    <div className="mt-12 grid gap-8 md:grid-cols-[.8fr_1.2fr]"><div className="video-placeholder min-h-[360px] border border-soft" /><div className="flex flex-col justify-center"><p className="eyebrow mb-4">NASTI HINAK / FRAME UP</p><p className="max-w-xl text-base leading-8 text-[#d7c8bc]">{isRu ? "Здесь появится короткая биография Насти, её танцевальный путь, опыт и подход к преподаванию. Текст можно будет редактировать из административной панели." : "A short introduction to Nastia, her dance journey, experience and teaching approach will live here. This content will be editable from the admin panel."}</p></div></div>
  </main><SiteFooter locale={locale as Locale} /></>;
}
