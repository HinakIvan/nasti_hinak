import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import type { Locale } from "@/i18n/dictionaries";
export default async function AdminPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(locale!=="en"&&locale!=="ru")notFound();
 return <main className="admin-page"><AdminDashboard locale={locale as Locale}/></main>;
}
