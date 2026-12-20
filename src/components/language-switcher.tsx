import type { Locale } from "@/i18n/dictionaries";
export function LanguageSwitcher({ locale, returnTo = "/" }: { locale: Locale; returnTo?: string }) {
  const nextLocale = locale === "en" ? "ru" : "en";
  const safeReturn = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  const suffix = safeReturn.replace(/^\/(en|ru)(?=\/|$)/, "");
  const target = nextLocale === "ru" ? (safeReturn === "/" ? "/ru" : `/ru${suffix}`) : (safeReturn === "/" ? "/en" : `/en${suffix}`);
  const href = `/api/locale?locale=${nextLocale}&returnTo=${encodeURIComponent(target)}`;
  return <a href={href} aria-label={nextLocale === "ru" ? "Switch to Russian" : "Switch to English"} className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-[10px] font-bold tracking-[.14em] text-[#d8c6b7] transition hover:bg-white/5"><span className={locale === "en" ? "text-white" : "text-[#8f7e71]"}>EN</span><span className="text-[#75645a]">/</span><span className={locale === "ru" ? "text-white" : "text-[#8f7e71]"}>RU</span></a>;
}
