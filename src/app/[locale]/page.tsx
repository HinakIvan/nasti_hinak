import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { dictionaries, type Locale } from "@/i18n/dictionaries";

const sampleProducts = [
  { slug: "movement-foundations", title: "Movement Foundations", category: "CHOREOGRAPHY BREAKDOWN", level: "ALL LEVELS", price: "€25", tone: "warm" as const, label: "01" },
  { slug: "commercial-flow", title: "Commercial Flow", category: "ONLINE PROGRAM", level: "INTERMEDIATE", price: "€35", tone: "deep" as const, label: "02" },
  { slug: "heels-expression", title: "Heels Expression", category: "SOLO PRODUCTION", level: "ADVANCED", price: "€30", tone: "soft" as const, label: "03" },
];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (rawLocale !== "en" && rawLocale !== "ru") notFound();
  const locale = rawLocale as Locale;
  const t = dictionaries[locale];
  const isRu = locale === "ru";

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <section className="frame-shell hero-wrap">
          <div className="hero-panel">
            <div className="hero-panel__grain" />
            <div className="hero-panel__content">
              <p className="eyebrow">{t.heroEyebrow}</p>
              <h1 className="display-title hero-title">{t.heroTitle}</h1>
              <p className="hero-copy">{t.heroText}</p>
              <Link href={`/${locale}/catalog`} className="button-primary">{t.exploreCta}<span>↗</span></Link>
              <p className="hero-signature">{t.signature}</p>
            </div>
            <div className="hero-panel__visual" aria-hidden="true">
              <span className="hero-orbit hero-orbit--one" />
              <span className="hero-orbit hero-orbit--two" />
              <span className="hero-silhouette" />
              <span className="hero-mark">NH<br />/ FU</span>
            </div>
            <span className="hero-counter">01 — 03</span>
          </div>
          <div className="hero-footnote"><span>VIENNA · WORLDWIDE</span><span>{isRu ? "ТВОЁ ДВИЖЕНИЕ. ТВОЙ ЯЗЫК." : "YOUR MOVEMENT. YOUR LANGUAGE."}</span></div>
        </section>

        <section className="frame-shell section-block">
          <div className="section-heading">
            <div><p className="eyebrow">{t.curatedLabel}</p><h2 className="display-title">{t.featuredTitle}</h2></div>
            <Link href={`/${locale}/catalog`} className="text-link desktop-only">{t.viewAll} ↗</Link>
          </div>
          <div className="product-grid">
            {sampleProducts.map((product) => <ProductCard key={product.slug} product={product} locale={locale} />)}
          </div>
          <Link href={`/${locale}/catalog`} className="text-link mobile-only">{t.viewAll} ↗</Link>
        </section>

        <section className="manifesto">
          <div className="frame-shell manifesto__inner">
            <p className="eyebrow">{t.philosophyLabel}</p>
            <div className="manifesto__grid">
              <h2 className="display-title">{t.philosophyTitle}</h2>
              <div><p>{t.philosophyText}</p><span className="manifesto__stamp">FRAME UP<br />MOVEMENT LAB</span></div>
            </div>
          </div>
        </section>

        <section className="frame-shell video-feature">
          <div className="video-feature__art">
            <span className="video-feature__top">MOVE / FEEL / REPEAT</span>
            <span className="video-feature__figure" aria-hidden="true" />
            <span className="video-feature__play" aria-hidden="true">▶</span>
            <span className="video-feature__bottom">{isRu ? "ДВИЖЕНИЕ — ЭТО ЯЗЫК" : "MOVEMENT IS A LANGUAGE"}</span>
          </div>
          <div className="video-feature__copy">
            <p className="eyebrow">{isRu ? "НЕ ПРОСТО ПОВТОРЯЙ" : "BEYOND THE STEPS"}</p>
            <h2 className="display-title">{isRu ? "Почувствуй каждую деталь." : "Feel every detail."}</h2>
            <p>{isRu ? "Техника, музыкальность и собственная подача. Учись понимать движение, а не только запоминать последовательность." : "Technique, musicality and personal expression. Learn to understand movement, not just remember a sequence."}</p>
            <Link href={`/${locale}/catalog`} className="text-link">{isRu ? "НАЙТИ СВОЙ КУРС" : "FIND YOUR COURSE"} ↗</Link>
          </div>
        </section>

        <section className="frame-shell category-section">
          <div className="section-heading"><div><p className="eyebrow">{isRu ? "ВЫБЕРИ СВОЁ НАПРАВЛЕНИЕ" : "FIND YOUR FOCUS"}</p><h2 className="display-title">{isRu ? "Исследуй движение." : "Explore movement."}</h2></div></div>
          <div className="category-grid">
            <Link href={`/${locale}/catalog`} className="category-tile category-tile--one"><span>01 / TECHNIQUE</span><strong>{isRu ? "Техника" : "Technique"}</strong><i>↗</i></Link>
            <Link href={`/${locale}/catalog`} className="category-tile category-tile--two"><span>02 / CHOREOGRAPHY</span><strong>{isRu ? "Хореография" : "Choreography"}</strong><i>↗</i></Link>
            <Link href={`/${locale}/catalog`} className="category-tile category-tile--three"><span>03 / ONLINE COURSES</span><strong>{isRu ? "Онлайн-курсы" : "Online courses"}</strong><i>↗</i></Link>
          </div>
        </section>

        <section className="about-strip">
          <div className="frame-shell about-strip__inner">
            <div className="about-strip__portrait"><span>NASTI HINAK / FRAME UP</span><b>NH</b></div>
            <div className="about-strip__copy"><p className="eyebrow">{t.aboutLabel}</p><h2 className="display-title">{t.aboutTitle}</h2><p>{t.aboutText}</p><Link href={`/${locale}/about`} className="text-link">{t.aboutCta} ↗</Link></div>
          </div>
        </section>

        <section className="frame-shell closing-cta"><p className="eyebrow">{t.nextChapterLabel}</p><h2 className="display-title">{t.nextChapterTitle}</h2><Link href={`/${locale}/catalog`} className="button-primary">{t.exploreCta}<span>↗</span></Link></section>
      </main>
      <SiteFooter locale={locale} />
      <MobileNav locale={locale} />
    </>
  );
}
