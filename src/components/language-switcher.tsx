"use client";
import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/i18n/dictionaries";

export function LanguageSwitcher({locale,returnTo="/"}:{locale:Locale;returnTo?:string}){
 const router=useRouter();const pathname=usePathname();
 const currentPath=pathname || returnTo || `/${locale}`;
 const suffix=currentPath.replace(/^\/(en|ru)(?=\/|$)/,"");
 const nextLocale=locale==="en"?"ru":"en";
 const target=`/${nextLocale}${suffix}`;
 function switchLocale(){
  document.cookie=`NEXT_LOCALE=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  router.push(target);router.refresh();
 }
 return <button type="button" onClick={switchLocale} aria-label={nextLocale==="ru"?"Переключить на русский":"Switch to English"} className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-[10px] font-bold tracking-[.14em] text-[#d8c6b7] transition hover:bg-white/5"><span className={locale==="en"?"text-white":"text-[#8f7e71]"}>EN</span><span className="text-[#75645a]">/</span><span className={locale==="ru"?"text-white":"text-[#8f7e71]"}>RU</span></button>;
}
