import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";

const products = [
  { slug: "movement-foundations", title: "Movement Foundations", category: "TECHNIQUE", level: "ALL LEVELS", price: "€25", tone: "warm" as const, label: "01" },
  { slug: "commercial-flow", title: "Commercial Flow", category: "CHOREOGRAPHY", level: "INTERMEDIATE", price: "€35", tone: "deep" as const, label: "02" },
  { slug: "heels-expression", title: "Heels Expression", category: "SOLO PRODUCTION", level: "ADVANCED", price: "€30", tone: "soft" as const, label: "03" },
  { slug: "arms-in-motion", title: "Arms in Motion", category: "TECHNIQUE", level: "ALL LEVELS", price: "€20", tone: "deep" as const, label: "04" },
  { slug: "sensual-flow", title: "Sensual Flow", category: "CHOREOGRAPHY", level: "INTERMEDIATE", price: "€28", tone: "soft" as const, label: "05" },
  { slug: "the-performer", title: "The Performer", category: "ONLINE PROGRAM", level: "ALL LEVELS", price: "€45", tone: "warm" as const, label: "06" },
];

export default async function CatalogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  const isRu = locale === "ru";
  return (
    <>
      <SiteHeader locale={locale as Locale} />
      <main className="frame-shell catalog-page">
        <div className="catalog-intro"><p className="eyebrow">{isRu ? "БИБЛИОТЕКА FRAME UP" : "THE FRAME UP LIBRARY"}</p><h1 className="display-title">{isRu ? "Каталог." : "The edit."}</h1><p>{isRu ? "Выбирай направление, исследуй новые движения и создавай собственный стиль." : "Choose your focus, explore new movement and develop an expression that feels like your own."}</p></div>
        <div className="catalog-toolbar"><span>{isRu ? "ВСЕ ПРОДУКТЫ" : "ALL EXPERIENCES"} <b>0{products.length}</b></span><span>{isRu ? "ПОДБОРКА · ВСЕ УРОВНИ" : "CURATED · ALL LEVELS"}</span></div>
        <div className="product-grid product-grid--catalog">{products.map((product) => <ProductCard key={product.slug} product={product} locale={locale as Locale} />)}</div>
        <div className="catalog-note"><span>FRAME UP / 001</span><p>{isRu ? "Новые уроки и программы будут появляться здесь." : "New lessons and programs will find their place here."}</p><Link href={`/${locale as Locale}`} className="text-link">← {isRu ? "НА ГЛАВНУЮ" : "BACK HOME"}</Link></div>
      </main>
      <SiteFooter locale={locale as Locale} />
      <MobileNav locale={locale as Locale} />
    </>
  );
}
