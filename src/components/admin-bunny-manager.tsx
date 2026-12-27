"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import * as tus from "tus-js-client";

type Locale = "en" | "ru";
type VideoItem = {
  id: string;
  videoId: string;
  title: string;
  productSlug: string | null;
  kind: "TRAILER" | "FULL";
  status: "CREATED" | "PROCESSING" | "READY" | "FAILED";
  encodeProgress: number;
  durationSeconds: number | null;
  width: number | null;
  height: number | null;
  thumbnailUrl: string | null;
  availableResolutions: string | null;
  createdAt: string;
};
type Credentials = {
  videoId: string;
  libraryId: string;
  expirationTime: number;
  signature: string;
  fileType: string;
  title: string;
  endpoint: string;
};

export function AdminBunnyManager({ locale }: { locale: Locale }) {
  const ru = locale === "ru";
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<tus.Upload | null>(null);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [productOptions, setProductOptions] = useState<Array<{ slug: string; title: string }>>([]);
  const [title, setTitle] = useState("");
  const [productSlug, setProductSlug] = useState("");
  const [kind, setKind] = useState<"TRAILER" | "FULL">("FULL");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadVideos = useCallback(async (): Promise<VideoItem[] | null> => {
    try {
      const response = await fetch("/api/admin/bunny/videos", { cache: "no-store" });
      const data = await response.json() as { items?: VideoItem[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not load Bunny videos.");
      const items = data.items ?? [];
      setVideos(items);
      setError("");
      return items;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load Bunny videos.");
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/products", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json() as { items?: Array<{ slug: string; translations: { en?: { title: string }; ru?: { title: string } } }> };
        if (!response.ok) throw new Error("Could not load product options.");
        return data.items ?? [];
      })
      .then((items) => { if (active) setProductOptions(items.map((item) => ({ slug: item.slug, title: item.translations[ru ? "ru" : "en"]?.title ?? item.translations.en?.title ?? item.translations.ru?.title ?? item.slug }))); })
      .catch(() => undefined);
    fetch("/api/admin/bunny/videos", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json() as { items?: VideoItem[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load Bunny videos.");
        return data.items ?? [];
      })
      .then((items) => { if (active) setVideos(items); })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Could not load Bunny videos.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || uploading) return;
    if (!file.type.startsWith("video/")) {
      setError(ru ? "Выбери видеофайл." : "Choose a video file.");
      return;
    }
    const cleanTitle = title.trim() || file.name.replace(/\.[^.]+$/, "");
    setUploading(true);
    setProgress(0);
    setError("");
    setNotice("");
    try {
      const credentialsResponse = await fetch("/api/admin/bunny/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          productSlug: productSlug || null,
          kind,
          fileType: file.type || "video/mp4",
        }),
      });
      const credentialsData = await credentialsResponse.json() as Credentials & { error?: string };
      if (!credentialsResponse.ok) throw new Error(credentialsData.error ?? "Could not prepare Bunny upload.");

      const upload = new tus.Upload(file, {
        endpoint: credentialsData.endpoint,
        retryDelays: [0, 3000, 5000, 10000, 20000, 60000, 60000],
        chunkSize: 8 * 1024 * 1024,
        headers: {
          AuthorizationSignature: credentialsData.signature,
          AuthorizationExpire: String(credentialsData.expirationTime),
          VideoId: credentialsData.videoId,
          LibraryId: credentialsData.libraryId,
        },
        metadata: {
          filetype: credentialsData.fileType,
          title: credentialsData.title,
        },
        onError(uploadError) {
          setError(uploadError.message || (ru ? "Ошибка загрузки в Bunny." : "Bunny upload failed."));
          setUploading(false);
          uploadRef.current = null;
        },
        onProgress(bytesUploaded, bytesTotal) {
          setProgress(bytesTotal > 0 ? Math.round((bytesUploaded / bytesTotal) * 100) : 0);
        },
        onSuccess() {
          setUploading(false);
          uploadRef.current = null;
          setNotice(ru ? "Передача файла завершена. Проверяем, подтвердил ли Bunny получение видео…" : "File transfer finished. Checking whether Bunny has confirmed the video…");
          setFile(null);
          setTitle("");
          if (inputRef.current) inputRef.current.value = "";
          void (async () => {
            let confirmed = false;
            for (let attempt = 0; attempt < 10; attempt += 1) {
              await new Promise((resolve) => setTimeout(resolve, 2000));
              const latest = await loadVideos();
              const uploadedVideo = latest?.find((item) => item.videoId === credentialsData.videoId);
              if (uploadedVideo && uploadedVideo.status !== "CREATED") {
                setNotice(ru ? "Bunny подтвердил получение файла. Видео обрабатывается." : "Bunny has confirmed the file. Video processing has started.");
                confirmed = true;
                break;
              }
            }
            if (!confirmed) {
              setNotice(ru
                ? "Передача из браузера завершилась, но Bunny пока всё ещё показывает «ОЖИДАЕТ ФАЙЛ». Не загружай этот файл повторно; обнови список и проверь запись в Bunny Stream."
                : "The browser transfer finished, but Bunny still reports “WAITING FOR FILE”. Do not upload the same file again yet; refresh the list and check the video in Bunny Stream.");
            }
          })();
        },
      });
      uploadRef.current = upload;
      upload.start();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload could not be started.");
      setUploading(false);
      uploadRef.current = null;
    }
  }

  function cancelUpload() {
    uploadRef.current?.abort(true);
    uploadRef.current = null;
    setUploading(false);
    setProgress(0);
    setNotice(ru ? "Загрузка отменена. Созданную запись можно удалить в Bunny Dashboard." : "Upload cancelled. The empty video entry can be removed in Bunny Dashboard.");
  }

  function formatDuration(seconds: number | null) {
    if (!seconds) return "—";
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return minutes ? `${minutes}:${String(remainder).padStart(2, "0")}` : `0:${String(remainder).padStart(2, "0")}`;
  }

  function statusLabel(status: VideoItem["status"]) {
    if (status === "READY") return ru ? "ГОТОВО" : "READY";
    if (status === "FAILED") return ru ? "ОШИБКА" : "FAILED";
    if (status === "CREATED") return ru ? "ОЖИДАЕТ ФАЙЛ" : "WAITING FOR FILE";
    return ru ? `ОБРАБОТКА ${Math.round(0)}%` : "PROCESSING";
  }

  return <section className="bunny-manager">
    <div className="bunny-manager__heading">
      <div><p className="eyebrow">BUNNY STREAM / VIDEO LIBRARY 855114</p><h3>{ru ? "Видеотека Frame Up" : "Frame Up video library"}</h3><p>{ru ? "Видео загружаются напрямую с твоего устройства в Bunny, без передачи файлов через Railway." : "Videos upload directly from your device to Bunny without passing through Railway."}</p></div>
      <button type="button" className="bunny-refresh" onClick={()=>{setLoading(true);setError("");void loadVideos()}} disabled={loading}>{ru?"ОБНОВИТЬ":"REFRESH"} ↻</button>
    </div>

    <form className="bunny-upload-form" onSubmit={handleUpload}>
      <div className="bunny-upload-form__top"><div><p className="eyebrow">{ru ? "НОВОЕ ВИДЕО" : "NEW VIDEO"}</p><h4>{ru ? "Загрузить урок" : "Upload a lesson"}</h4></div><span className="bunny-direct-badge">{ru?"ПРЯМАЯ ЗАГРУЗКА":"DIRECT UPLOAD"}</span></div>
      <label>{ru ? "Название видео" : "Video title"}<input value={title} onChange={event=>setTitle(event.target.value)} placeholder={ru?"Например: Arms Technique — Class 01":"e.g. Arms Technique — Class 01"} maxLength={200}/></label>
      <div className="bunny-form-row">
        <label>{ru ? "Привязать к продукту" : "Attach to product"}<select value={productSlug} onChange={event=>setProductSlug(event.target.value)}><option value="">{ru?"Не привязывать пока":"Do not link yet"}</option>{productOptions.map((product)=><option value={product.slug} key={product.slug}>{product.title}</option>)}</select></label>
        <label>{ru ? "Тип видео" : "Video type"}<select value={kind} onChange={event=>setKind(event.target.value as "TRAILER"|"FULL")}><option value="TRAILER">{ru?"Трейлер / превью":"Trailer / preview"}</option><option value="FULL">{ru?"Полный урок":"Full lesson"}</option></select></label>
      </div>
      <label className="bunny-file-picker">{ru ? "Видеофайл" : "Video file"}<input ref={inputRef} type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v,video/mpeg,video/x-matroska" onChange={event=>setFile(event.target.files?.[0]??null)} disabled={uploading}/><span className="bunny-file-picker__surface"><strong>{file ? file.name : (ru?"Выбрать видеофайл с компьютера":"Choose a video file from your device")}</strong><small>{file ? `${(file.size/1024/1024).toFixed(1)} MB` : (ru?"MP4, MOV, WebM и другие распространённые форматы":"MP4, MOV, WebM and other common formats")}</small></span></label>
      {uploading && <div className="bunny-progress"><div className="bunny-progress__label"><span>{ru?"Загрузка в Bunny":"Uploading to Bunny"}</span><strong>{progress}%</strong></div><div className="bunny-progress__track"><span style={{width:`${progress}%`}}/></div><button type="button" className="bunny-cancel" onClick={cancelUpload}>{ru?"ОТМЕНИТЬ":"CANCEL UPLOAD"}</button></div>}
      <button className="button-primary bunny-submit" type="submit" disabled={!file||uploading}>{uploading?(ru?"ЗАГРУЖАЕТСЯ…":"UPLOADING…"):(ru?"ЗАГРУЗИТЬ В BUNNY":"UPLOAD TO BUNNY")} <span>↗</span></button>
    </form>

    {error&&<p className="bunny-message bunny-message--error" role="alert">{error}</p>}
    {notice&&<p className="bunny-message" role="status">{notice}</p>}

    <div className="bunny-library-list">
      <div className="bunny-library-list__heading"><div><p className="eyebrow">{ru?"БИБЛИОТЕКА":"LIBRARY"}</p><h4>{ru?"Загруженные видео":"Uploaded videos"}</h4></div><span>{videos.length} {ru?"ВИДЕО":"VIDEOS"}</span></div>
      {loading&&<p className="bunny-list-state">{ru?"Загружаем список видео…":"Loading videos…"}</p>}
      {!loading&&videos.length===0&&<p className="bunny-list-state">{ru?"Пока нет загруженных видео. Загруженные файлы появятся здесь.":"No uploaded videos yet. Your uploads will appear here."}</p>}
      {!loading&&videos.map(video=><article className="bunny-video-row" key={video.videoId}>
        <div className="bunny-video-row__thumb" style={video.thumbnailUrl?{backgroundImage:`url("${video.thumbnailUrl}")`}:undefined}>{!video.thumbnailUrl&&<span>▶</span>}</div>
        <div className="bunny-video-row__info"><strong>{video.title}</strong><small>{video.productSlug?productOptions.find((product)=>product.slug===video.productSlug)?.title??video.productSlug:(ru?"Без привязки к продукту":"Not linked to a product")} · {video.kind==="TRAILER"?(ru?"ТРЕЙЛЕР":"TRAILER"):(ru?"ПОЛНЫЙ УРОК":"FULL LESSON")}</small><small>{video.durationSeconds?formatDuration(video.durationSeconds):video.availableResolutions||video.videoId}</small>{video.status==="PROCESSING"&&<div className="bunny-mini-progress"><span style={{width:`${video.encodeProgress}%`}}/></div>}</div>
        <span className={`bunny-video-status bunny-video-status--${video.status.toLowerCase()}`}>{video.status==="PROCESSING"?(ru?`КОДИРОВАНИЕ · ${video.encodeProgress}%`:`ENCODING · ${video.encodeProgress}%`):statusLabel(video.status)}</span>
      </article>)}
    </div>
    <p className="bunny-manager__footnote">{ru?"Полные уроки здесь сохраняются в библиотеке, но не публикуются на открытой странице товара. Для выдачи доступа ученикам позже подключим покупки и защищённый видеоплеер.":"Full lessons are stored in the library but are not exposed on public product pages. We will connect purchases and protected playback before granting student access."}</p>
  </section>;
}
