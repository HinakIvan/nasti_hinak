"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Status = "DRAFT" | "PUBLISHED" | "ARCHIVED";
type Product = {
  id: string; slug: string; type: string; status: Status; priceCents: number;
  difficulty: string | null; coverImageUrl: string | null;
  translations: { en?: { title: string; shortDescription: string; description: string }; ru?: { title: string; shortDescription: string; description: string } };
};
type Draft = {
  id?: string; slug: string; type: string; status: Status; price: string; difficulty: string;
  coverImageUrl: string; enTitle: string; ruTitle: string; enShort: string; ruShort: string; enDescription: string; ruDescription: string;
};
const blank: Draft = { slug: "", type: "CHOREOGRAPHY_BREAKDOWN", status: "DRAFT", price: "25", difficulty: "ALL_LEVELS", coverImageUrl: "", enTitle: "", ruTitle: "", enShort: "", ruShort: "", enDescription: "", ruDescription: "" };
const typeOptions = [
  ["CHOREOGRAPHY_BREAKDOWN", "Choreography breakdown"],
  ["SOLO_PRODUCTION", "Solo production"],
  ["ONLINE_PROGRAM", "Online program"],
  ["INDIVIDUAL_ONLINE", "Individual online"],
];
const levelOptions = [["", "—"], ["BEGINNER", "Beginner"], ["INTERMEDIATE", "Intermediate"], ["ADVANCED", "Advanced"], ["ALL_LEVELS", "All levels"]];

export function AdminProductsManager({ locale }: { locale: "en" | "ru" }) {
  const ru = locale === "ru";
  const [items, setItems] = useState<Product[]>([]);
  const [draft, setDraft] = useState<Draft>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/products", { cache: "no-store" });
      const data = await response.json() as { items?: Product[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not load products.");
      setItems(data.items ?? []);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load products.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/products", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json() as { items?: Product[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load products.");
        return data.items ?? [];
      })
      .then((products) => { if (active) setItems(products); })
      .catch((caught: unknown) => { if (active) setError(caught instanceof Error ? caught.message : "Could not load products."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function edit(product: Product) {
    setDraft({
      id: product.id, slug: product.slug, type: product.type, status: product.status,
      price: (product.priceCents / 100).toFixed(2), difficulty: product.difficulty ?? "",
      coverImageUrl: product.coverImageUrl ?? "",
      enTitle: product.translations.en?.title ?? "", ruTitle: product.translations.ru?.title ?? "",
      enShort: product.translations.en?.shortDescription ?? "", ruShort: product.translations.ru?.shortDescription ?? "",
      enDescription: product.translations.en?.description ?? "", ruDescription: product.translations.ru?.description ?? "",
    });
    setMessage("");
    setError("");
    document.getElementById("admin-product-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function uploadCover(file: File | undefined) {
    if (!file) return;
    setUploadingCover(true); setError(""); setMessage("");
    try {
      const form = new FormData(); form.set("file", file);
      const response = await fetch("/api/admin/products/cover", { method: "POST", body: form });
      const data = await response.json() as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "Cover upload failed.");
      update("coverImageUrl", data.url);
      setMessage(ru ? "Обложка загружена." : "Cover uploaded.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Cover upload failed.");
    } finally { setUploadingCover(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    const payload = {
      slug: draft.slug, type: draft.type, status: draft.status, price: draft.price,
      difficulty: draft.difficulty || null, coverImageUrl: draft.coverImageUrl || null,
      en: { title: draft.enTitle, shortDescription: draft.enShort, description: draft.enDescription },
      ru: { title: draft.ruTitle, shortDescription: draft.ruShort, description: draft.ruDescription },
    };
    try {
      const response = await fetch(draft.id ? `/api/admin/products/${draft.id}` : "/api/admin/products", {
        method: draft.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save product.");
      setMessage(ru ? "Товар сохранён." : "Product saved.");
      setDraft(blank);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save product.");
    } finally { setSaving(false); }
  }

  async function changeStatus(product: Product, status: Status) {
    setError(""); setMessage("");
    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "visibility", status }),
    });
    const data = await response.json() as { error?: string };
    if (!response.ok) { setError(data.error ?? "Could not change visibility."); return; }
    setMessage(ru ? "Видимость товара обновлена." : "Product visibility updated.");
    await load();
  }

  async function remove(product: Product) {
    const confirmed = window.confirm(ru ? `Удалить «${product.translations.ru?.title ?? product.slug}» без возможности восстановления?` : `Permanently delete “${product.translations.en?.title ?? product.slug}”?`);
    if (!confirmed) return;
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const data = await response.json() as { error?: string };
    if (!response.ok) { setError(data.error ?? "Could not delete product."); return; }
    if (draft.id === product.id) setDraft(blank);
    setMessage(ru ? "Товар удалён." : "Product deleted.");
    await load();
  }

  const statusText = (status: Status) => status === "PUBLISHED" ? (ru ? "ОПУБЛИКОВАН" : "PUBLISHED") : status === "ARCHIVED" ? (ru ? "СКРЫТ" : "HIDDEN") : (ru ? "ЧЕРНОВИК" : "DRAFT");

  return <div className="admin-products-manager">
    <div className="admin-section-heading"><div><p className="eyebrow">{ru ? "КАТАЛОГ" : "CATALOGUE"}</p><h2>{ru ? "Все товары" : "All products"}</h2></div><span>{items.length} {ru ? "ТОВАРОВ" : "PRODUCTS"}</span></div>
    {error && <p className="admin-notice admin-notice--error" role="alert">{error}</p>}
    {message && <p className="admin-notice" role="status">{message}</p>}
    <div className="admin-products-list">
      {loading && <p className="admin-empty">{ru ? "Загружаем товары…" : "Loading products…"}</p>}
      {!loading && items.length === 0 && <p className="admin-empty">{ru ? "Товаров пока нет." : "No products yet."}</p>}
      {items.map((product) => <article className="admin-product-row" key={product.id}>
        <div className="admin-product-row__cover" role={product.coverImageUrl ? "img" : undefined} aria-label={product.coverImageUrl ? (ru ? "Обложка товара" : "Product cover") : undefined} style={product.coverImageUrl ? { backgroundImage: `url("${product.coverImageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>{!product.coverImageUrl && <span>NH</span>}</div>
        <div className="admin-product-row__main"><strong>{product.translations[ru ? "ru" : "en"]?.title ?? product.slug}</strong><small>{product.slug} · €{(product.priceCents / 100).toFixed(2)}</small><span className={`admin-product-status admin-product-status--${product.status.toLowerCase()}`}>{statusText(product.status)}</span></div>
        <div className="admin-product-row__actions">
          <button type="button" onClick={() => edit(product)}>{ru ? "РЕДАКТИРОВАТЬ" : "EDIT"}</button>
          {product.status === "PUBLISHED" ? <button type="button" onClick={() => void changeStatus(product, "ARCHIVED")}>{ru ? "СКРЫТЬ" : "HIDE"}</button> : <button type="button" onClick={() => void changeStatus(product, "PUBLISHED")}>{ru ? "ОПУБЛИКОВАТЬ" : "PUBLISH"}</button>}
          <button type="button" className="admin-product-row__delete" onClick={() => void remove(product)}>{ru ? "УДАЛИТЬ" : "DELETE"}</button>
        </div>
      </article>)}
    </div>

    <form id="admin-product-editor" className="admin-product-form admin-product-editor" onSubmit={submit}>
      <div className="admin-section-heading"><div><p className="eyebrow">{ru ? "УПРАВЛЕНИЕ ТОВАРАМИ" : "PRODUCT MANAGEMENT"}</p><h2>{draft.id ? (ru ? "Редактировать товар" : "Edit product") : (ru ? "Новый товар" : "New product")}</h2></div>{draft.id && <button type="button" className="admin-cancel-edit" onClick={() => setDraft(blank)}>{ru ? "ОТМЕНИТЬ" : "CANCEL"}</button>}</div>
      <label>{ru ? "URL товара (slug)" : "Product URL (slug)"}<input required value={draft.slug} onChange={(e) => update("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="new-choreography" /></label>
      <div className="admin-form-languages">
        <label>Title · EN<input required value={draft.enTitle} onChange={(e) => update("enTitle", e.target.value)} /></label>
        <label>Название · RU<input required value={draft.ruTitle} onChange={(e) => update("ruTitle", e.target.value)} /></label>
      </div>
      <div className="admin-form-languages">
        <label>Description · EN<textarea value={draft.enDescription} onChange={(e) => update("enDescription", e.target.value)} /></label>
        <label>Описание · RU<textarea value={draft.ruDescription} onChange={(e) => update("ruDescription", e.target.value)} /></label>
      </div>
      <div className="admin-form-languages">
        <label>Short description · EN<input value={draft.enShort} maxLength={280} onChange={(e) => update("enShort", e.target.value)} /></label>
        <label>Краткое описание · RU<input value={draft.ruShort} maxLength={280} onChange={(e) => update("ruShort", e.target.value)} /></label>
      </div>
      <div className="admin-form-languages">
        <label>{ru ? "Цена, EUR" : "Price, EUR"}<input required min="0" step="0.01" type="number" value={draft.price} onChange={(e) => update("price", e.target.value)} /></label>
        <label>{ru ? "Тип продукта" : "Product type"}<select value={draft.type} onChange={(e) => update("type", e.target.value)}>{typeOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
      </div>
      <div className="admin-form-languages">
        <label>{ru ? "Уровень" : "Difficulty"}<select value={draft.difficulty} onChange={(e) => update("difficulty", e.target.value)}>{levelOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        <label>{ru ? "Видимость" : "Visibility"}<select value={draft.status} onChange={(e) => update("status", e.target.value as Status)}><option value="DRAFT">{ru ? "Черновик" : "Draft"}</option><option value="PUBLISHED">{ru ? "Опубликован" : "Published"}</option><option value="ARCHIVED">{ru ? "Скрыт" : "Hidden"}</option></select></label>
      </div>
      <div className="admin-cover-editor">
        <div><p className="eyebrow">{ru ? "ОБЛОЖКА ТОВАРА" : "PRODUCT COVER"}</p><strong>{ru ? "Вертикальное фото 9:16" : "Vertical image · 9:16"}</strong><small>{ru ? "Рекомендуется JPG, PNG или WebP. До 12 МБ." : "JPG, PNG or WebP recommended. Up to 12 MB."}</small></div>
        <label className="admin-cover-picker"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploadingCover} onChange={(e) => void uploadCover(e.target.files?.[0])} /><span>{uploadingCover ? (ru ? "ЗАГРУЖАЕМ…" : "UPLOADING…") : (ru ? "ВЫБРАТЬ ФОТО" : "CHOOSE IMAGE")}</span></label>
        {draft.coverImageUrl && <div className="admin-cover-preview"><div role="img" aria-label="Product cover preview" style={{ backgroundImage: `url("${draft.coverImageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" }} /><button type="button" onClick={() => update("coverImageUrl", "")}>{ru ? "УБРАТЬ ОБЛОЖКУ" : "REMOVE COVER"}</button></div>}
      </div>
      <button className="button-primary" type="submit" disabled={saving || uploadingCover}>{saving ? (ru ? "СОХРАНЯЕМ…" : "SAVING…") : (draft.id ? (ru ? "СОХРАНИТЬ ИЗМЕНЕНИЯ" : "SAVE CHANGES") : (ru ? "СОЗДАТЬ ТОВАР" : "CREATE PRODUCT"))} ↗</button>
    </form>
  </div>;
}
