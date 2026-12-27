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

const types = ["CHOREOGRAPHY_BREAKDOWN", "SOLO_PRODUCTION", "ONLINE_PROGRAM", "INDIVIDUAL_ONLINE"] as const;
const levels = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "ALL_LEVELS"] as const;

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const products = await prisma.product.findMany({
      orderBy: { updatedAt: "desc" },
      include: { translations: true },
    });
    return NextResponse.json({ items: products.map((product) => ({
      id: product.id, slug: product.slug, type: product.type, status: product.status,
      priceCents: product.priceCents, currency: product.currency, difficulty: product.difficulty,
      coverImageUrl: product.coverImageUrl,
      translations: Object.fromEntries(product.translations.map((t) => [t.locale.toLowerCase(), {
        title: t.title, shortDescription: t.shortDescription ?? "", description: t.description ?? "",
      }])),
    })) });
  } catch (error) {
    console.error("Admin products list failed:", error);
    return NextResponse.json({ error: "Could not load products." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!sameSite(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const price = Number(body.price);
    const type = body.type;
    const difficulty = body.difficulty;
    const status = body.status;
    const en = body.en as Record<string, unknown> | undefined;
    const ru = body.ru as Record<string, unknown> | undefined;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return NextResponse.json({ error: "Use a valid URL slug (a-z, 0-9 and hyphens)." }, { status: 400 });
    if (!Number.isFinite(price) || price < 0 || price > 100000) return NextResponse.json({ error: "Enter a valid EUR price." }, { status: 400 });
    if (!types.includes(type as typeof types[number])) return NextResponse.json({ error: "Choose a product type." }, { status: 400 });
    if (difficulty !== null && difficulty !== "" && !levels.includes(difficulty as typeof levels[number])) return NextResponse.json({ error: "Choose a valid difficulty." }, { status: 400 });
    if (status !== "DRAFT" && status !== "PUBLISHED" && status !== "ARCHIVED") return NextResponse.json({ error: "Choose a valid visibility status." }, { status: 400 });
    if (!en || !ru || typeof en.title !== "string" || !en.title.trim() || typeof ru.title !== "string" || !ru.title.trim()) return NextResponse.json({ error: "Add product titles in English and Russian." }, { status: 400 });
    const product = await prisma.product.create({
      data: {
        slug, type: type as typeof types[number], status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
        priceCents: Math.round(price * 100), currency: "EUR",
        difficulty: difficulty ? difficulty as typeof levels[number] : null,
        coverImageUrl: typeof body.coverImageUrl === "string" ? body.coverImageUrl : null,
        translations: { create: [
          { locale: "EN", title: en.title.trim(), shortDescription: typeof en.shortDescription === "string" ? en.shortDescription.slice(0, 280) : null, description: typeof en.description === "string" ? en.description : null },
          { locale: "RU", title: ru.title.trim(), shortDescription: typeof ru.shortDescription === "string" ? ru.shortDescription.slice(0, 280) : null, description: typeof ru.description === "string" ? ru.description : null },
        ] },
      },
      include: { translations: true },
    });
    return NextResponse.json({ item: { id: product.id, slug: product.slug } }, { status: 201 });
  } catch (error) {
    console.error("Admin product create failed:", error);
    const message = error instanceof Error && error.message.includes("Unique constraint") ? "This product URL already exists." : "Could not create product.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
