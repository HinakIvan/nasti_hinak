import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
export default async function IndexPage() {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get("NEXT_LOCALE")?.value;
  if (savedLocale === "en" || savedLocale === "ru") redirect(savedLocale === "ru" ? "/ru" : "/en");
  const requestHeaders = await headers();
  const acceptedLanguages = requestHeaders.get("accept-language")?.toLowerCase() ?? "";
  const prefersRussian = /(^|[,;\s])(ru|uk)(-|[,;\s]|$)/.test(acceptedLanguages);
  redirect(prefersRussian ? "/ru" : "/en");
}
