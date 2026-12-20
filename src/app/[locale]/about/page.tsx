import { notFound } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  const isRu = locale === "ru";
  return (
    <>
      <SiteHeader locale={locale as Locale} />
      <main>
        <section className="frame-shell about-page">
          <p className="eyebrow">{isRu ? "ЗНАКОМСТВО С АВТОРОМ" : "THE PERSON BEHIND THE MOVEMENT"}</p>
          <h1 className="display-title">{isRu ? "Это Настя." : "Meet Nastia."}</h1>
          <div className="about-page__grid">
            <div className="about-page__portrait"><span>NASTI HINAK / VIENNA</span><b>NH</b></div>
            <div className="about-page__story">
              <p className="eyebrow">DANCER · CHOREOGRAPHER · EDUCATOR</p>
              <h2 className="display-title">{isRu ? "Движение — мой способ говорить." : "Movement is how I speak."}</h2>
              <p>{isRu ? "Frame Up — пространство, в котором техника встречается с индивидуальностью. Здесь можно изучать хореографию глубже, замечать детали и постепенно находить собственную подачу." : "Frame Up is a space where technique meets individuality. A place to study choreography in depth, notice the details and gradually discover your own expression."}</p>
              <p>{isRu ? "Эта страница станет личным знакомством с Настей, её танцевальным путём и философией преподавания. Финальную биографию и фотографии добавим на следующем контентном этапе." : "This page is a personal introduction to Nastia, her dance journey and teaching philosophy. Her full biography and photography will be added during the content phase."}</p>
              <div className="about-page__signature">Nasti Hinak <span>FRAME UP</span></div>
            </div>
          </div>
        </section>
        <section className="manifesto"><div className="frame-shell manifesto__inner"><p className="eyebrow">{isRu ? "МОЯ ФИЛОСОФИЯ" : "THE PHILOSOPHY"}</p><div className="manifesto__grid"><h2 className="display-title">{isRu ? "Не копировать. Понимать. Чувствовать. Создавать." : "Not to copy. To understand. To feel. To create."}</h2><p>{isRu ? "Каждый элемент может стать твоим, когда ты понимаешь его смысл и находишь в нём собственное ощущение." : "Every movement can become your own when you understand its intention and find your personal feeling within it."}</p></div></div></section>
      </main>
      <SiteFooter locale={locale as Locale} />
      <MobileNav locale={locale as Locale} />
    </>
  );
}
