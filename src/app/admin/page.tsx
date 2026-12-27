import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminLogin } from "@/components/admin-login";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | Nasti Hinak Frame Up", robots: { index: false, follow: false } };
export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) return <AdminLogin />;
  return <main className="admin-page"><AdminDashboard locale="ru" /></main>;
}
