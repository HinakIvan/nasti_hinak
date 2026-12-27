import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sameSite(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const expected = (request.headers.get("x-forwarded-host") || request.headers.get("host") || request.nextUrl.host).split(",")[0].trim().toLowerCase();
    return new URL(origin).host.toLowerCase() === expected;
  } catch { return false; }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameSite(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const body = await request.json() as Record<string, unknown>;
    const current = await prisma.product.findUnique({ where: { id } });
    if (!current) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    if (body.action === "visibility") {
      const status = body.status;
      if (status !== "PUBLISHED" && status !== "ARCHIVED" && status !== "DRAFT") return NextResponse.json({ error: "Invalid visibility status." }, { status: 400 });
      await prisma.product.update({ where: { id }, data: { status } });
      return NextResponse.json({ ok: true });
    }
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : current.slug;
    const price = body.price === undefined ? current.priceCents / 100 : Number(body.price);
    const type = body.type ?? current.type;
    const difficulty = body.difficulty === undefined ? current.difficulty : body.difficulty;
    const en = body.en as Record<string, unknown> | undefined;
    const ru = body.ru as Record<string, unknown> | undefined;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !Number.isFinite(price) || price < 0 || price > 100000) return NextResponse.json({ error: "Check the product URL and price." }, { status: 400 });
    if (typeof type !== "string" || !["CHOREOGRAPHY_BREAKDOWN", "SOLO_PRODUCTION", "ONLINE_PROGRAM", "INDIVIDUAL_ONLINE"].includes(type)) return NextResponse.json({ error: "Choose a valid product type." }, { status: 400 });
    if (difficulty !== null && difficulty !== "" && !["BEGINNER", "INTERMEDIATE", "ADVANCED", "ALL_LEVELS"].includes(String(difficulty))) return NextResponse.json({ error: "Choose a valid difficulty." }, { status: 400 });
    const translationData: Array<{ locale: "EN" | "RU"; data: { title: string; shortDescription: string | null; description: string | null } }> = [];
    for (const [locale, value] of [["EN", en], ["RU", ru]] as const) {
      if (!value) continue;
      const title = typeof value.title === "string" ? value.title.trim() : "";
      if (!title) return NextResponse.json({ error: "Titles in both languages are required." }, { status: 400 });
      translationData.push({ locale, data: { title, shortDescription: typeof value.shortDescription === "string" ? value.shortDescription.slice(0, 280) : null, description: typeof value.description === "string" ? value.description : null } });
    }
    await prisma.$transaction(async (tx) => {
      await tx.product.update({ where: { id }, data: {
        slug, type: type as "CHOREOGRAPHY_BREAKDOWN" | "SOLO_PRODUCTION" | "ONLINE_PROGRAM" | "INDIVIDUAL_ONLINE", priceCents: Math.round(price * 100), difficulty: difficulty ? String(difficulty) as "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "ALL_LEVELS" : null,
        coverImageUrl: body.coverImageUrl === null ? null : typeof body.coverImageUrl === "string" ? body.coverImageUrl : current.coverImageUrl,
      } });
      if (slug !== current.slug) await tx.bunnyVideo.updateMany({ where: { productSlug: current.slug }, data: { productSlug: slug } });
      for (const translation of translationData) {
        await tx.productTranslation.upsert({
          where: { productId_locale: { productId: id, locale: translation.locale } },
          create: { productId: id, locale: translation.locale, ...translation.data },
          update: translation.data,
        });
      }
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin product update failed:", error);
    return NextResponse.json({ error: "Could not update product. Check that the URL is unique." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameSite(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin product delete failed:", error);
    return NextResponse.json({ error: "Could not delete this product. It may be included in a bundle or referenced by an order." }, { status: 409 });
  }
}
