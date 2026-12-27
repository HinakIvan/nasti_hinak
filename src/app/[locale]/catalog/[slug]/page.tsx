import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const catalogue = [
  { slug: "movement-foundations", title: "Movement Foundations", category: "TECHNIQUE", level: "ALL LEVELS", price: "€25", description: "Build a confident relationship with movement through a thoughtful sequence of foundations, mobility and musical awareness.", ru: "Развивай уверенность в движении через последовательную работу с базой, мобильностью и музыкальностью." },
  { slug: "commercial-flow", title: "Commercial Flow", category: "CHOREOGRAPHY", level: "INTERMEDIATE", price: "€35", description: "Explore texture, dynamics and performance quality in a detailed commercial choreography breakdown.", ru: "Исследуй текстуру, динамику и артистизм в подробном разборе коммерческой хореографии." },
  { slug: "heels-expression", title: "Heels Expression", category: "SOLO PRODUCTION", level: "ADVANCED", price: "€30", description: "A focused solo experience built around confidence, intention and expressive movement quality.", ru: "Индивидуальный танцевальный опыт, построенный вокруг уверенности, намерения и выразительности." },
  { slug: "arms-in-motion", title: "Arms in Motion", category: "TECHNIQUE", level: "ALL LEVELS", price: "€20", description: "Discover pathways, precision and fluidity in upper-body movement.", ru: "Открой новые траектории, точность и плавность движений рук." },
  { slug: "sensual-flow", title: "Sensual Flow", category: "CHOREOGRAPHY", level: "INTERMEDIATE", price: "€28", description: "A choreography study focused on flow, musicality and personal interpretation.", ru: "Изучение хореографии с фокусом на плавность, музыкальность и собственную интерпретацию." },
  { slug: "the-performer", title: "The Performer", category: "ONLINE PROGRAM", level: "ALL LEVELS", price: "€45", description: "A structured online program to develop technique, presence and confidence over time.", ru: "Структурированная онлайн-программа для развития техники, сценического присутствия и уверенности." },
];

export function generateStaticParams() {
  return catalogue.map((product) => ({ slug: product.slug }));
}

export default async function ProductDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  const product = catalogue.find((item) => item.slug === slug);
  if (!product) notFound();
  const isRu = locale === "ru";
  const categoryRu: Record<string,string> = { TECHNIQUE: "ТЕХНИКА", CHOREOGRAPHY: "ХОРЕОГРАФИЯ", "SOLO PRODUCTION": "СОЛЬНАЯ ПОСТАНОВКА", "ONLINE PROGRAM": "ОНЛАЙН-ПРОГРАММА" };
  const levelRu: Record<string,string> = { "ALL LEVELS": "ДЛЯ ВСЕХ УРОВНЕЙ", INTERMEDIATE: "СРЕДНИЙ УРОВЕНЬ", ADVANCED: "ПРОДВИНУТЫЙ УРОВЕНЬ" };
  const category = isRu ? (categoryRu[product.category] ?? product.category) : product.category;
  const level = isRu ? (levelRu[product.level] ?? product.level) : product.level;
  const trailerVideo = await prisma.bunnyVideo.findFirst({ where: { productSlug: slug, kind: "TRAILER", status: "READY" }, orderBy: { updatedAt: "desc" } });
  const trailerEmbedUrl = trailerVideo && process.env.BUNNY_STREAM_LIBRARY_ID ? `https://player.mediadelivery.net/embed/${process.env.BUNNY_STREAM_LIBRARY_ID}/${trailerVideo.videoId}` : null;
  return (
    <>
      <SiteHeader locale={locale as Locale} />
      <main className="frame-shell product-detail">
        <Link href={`/${locale}/catalog`} className="text-link">← {isRu ? "НАЗАД В КАТАЛОГ" : "BACK TO COLLECTION"}</Link>
        <div className="product-detail__grid">
          <div className="product-detail__visual">
            {trailerEmbedUrl ? <iframe className="product-detail__trailer" src={trailerEmbedUrl} title={product.title} allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;" allowFullScreen /> : <><span className="product-detail__visual-label">FRAME UP / {category}</span><span className="product-detail__visual-figure" aria-hidden="true" /><span className="product-detail__visual-caption">{isRu ? "ВИДЕО-ПРЕВЬЮ БУДЕТ ДОБАВЛЕНО" : "VIDEO PREVIEW TO BE ADDED"}</span></>}
          </div>
          <div className="product-detail__info">
            <p className="eyebrow">{category}</p>
            <h1 className="display-title">{product.title}.</h1>
            <p className="product-detail__level">{level}</p>
            <p className="product-detail__description">{isRu ? product.ru : product.description}</p>
            <div className="product-detail__price-row"><span>{isRu ? "СТОИМОСТЬ" : "PRICE"}</span><strong>{product.price}</strong></div>
            <p className="product-detail__notice">{isRu ? "Покупка и личный кабинет будут подключены на следующем этапе." : "Checkout and your personal account will be connected in a later stage."}</p>
            <AddToCartButton product={{slug:product.slug,title:product.title,price:Number(product.price.replace("€","")),category,level}} locale={locale as Locale} />
            <Link href={`/${locale}/catalog`} className="text-link product-detail__more">{isRu ? "СМОТРЕТЬ ДРУГИЕ ПРОДУКТЫ" : "EXPLORE MORE"} ↗</Link>
          </div>
        </div>
        <section className="product-detail__included"><p className="eyebrow">{isRu ? "ОПЫТ FRAME UP" : "THE FRAME UP EXPERIENCE"}</p><h2 className="display-title">{isRu ? "Учись в своём темпе." : "Learn at your own pace."}</h2><p>{isRu ? "Детальный разбор, понятная структура и возможность возвращаться к материалу, чтобы постепенно развивать собственное движение." : "A detailed breakdown, a clear structure and the freedom to revisit the material as you develop your own movement vocabulary."}</p></section>
      </main>
      <SiteFooter locale={locale as Locale} />
      <MobileNav locale={locale as Locale} />
    </>
  );
}
