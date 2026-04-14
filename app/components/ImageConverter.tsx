"use client";

import { useState, useCallback, useRef } from "react";
import JSZip from "jszip";
import Dropzone from "./Dropzone";
import ImageCard, { ImageFile } from "./ImageCard";
import FormatSelect from "./FormatSelect";
import QualitySlider from "./QualitySlider";
import {
  convertImage,
  formatBytes,
  getOutputFilename,
  OutputFormat,
  FORMAT_LABELS,
} from "../lib/converter";

let idCounter = 0;

async function buildPreview(file: File): Promise<{ width: number; height: number; url: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight, url });
    img.onerror = () => resolve({ width: 0, height: 0, url });
    img.src = url;
  });
}

export default function ImageConverter() {
  const [items, setItems] = useState<ImageFile[]>([]);
  const [globalFormat, setGlobalFormat] = useState<OutputFormat>("image/webp");
  const [globalQuality, setGlobalQuality] = useState(85);
  const [useGlobal, setUseGlobal] = useState(true);
  const [batchConverting, setBatchConverting] = useState(false);
  const batchAbortRef = useRef(false);

  const addFiles = useCallback(async (files: File[]) => {
    const newItems = await Promise.all(
      files.map(async (file) => {
        const { width, height, url } = await buildPreview(file);
        return { id: `img-${++idCounter}`, file, previewUrl: url, width, height } as ImageFile;
      })
    );
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const clearAll = () => {
    items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setItems([]);
  };

  const convertAll = async () => {
    if (!items.length) return;
    setBatchConverting(true);
    batchAbortRef.current = false;

    const zip = new JSZip();
    const folder = zip.folder("converted-images")!;

    for (const item of items) {
      if (batchAbortRef.current) break;
      try {
        const res = await convertImage(item.file, {
          format: globalFormat,
          quality: globalQuality / 100,
        });
        const buf = await res.blob.arrayBuffer();
        folder.file(getOutputFilename(item.file.name, globalFormat), buf);
        URL.revokeObjectURL(res.url);
      } catch {
        // skip failed items
      }
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `converted-${FORMAT_LABELS[globalFormat].toLowerCase()}-images.zip`;
    a.click();
    setBatchConverting(false);
  };

  const qualityDisabled = ["image/png", "image/gif", "image/bmp"].includes(globalFormat);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: "var(--accent)" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight" style={{ color: "var(--text)" }}>
              ImageConvert
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              100% client-side · no uploads
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium" style={{ background: "rgba(99,102,241,0.12)", color: "var(--accent)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /></svg>
              Private · runs in browser
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Drop zone */}
        <Dropzone onFiles={addFiles} />

        {items.length > 0 && (
          <>
            {/* Global controls bar */}
            <div
              className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>
                  Global settings
                </span>
                <span className="text-xs rounded-full px-2 py-0.5" style={{ background: "var(--surface-2)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                  {items.length} image{items.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="flex flex-1 flex-col sm:flex-row gap-4 sm:items-center">
                {/* Format */}
                <div className="flex items-center gap-2">
                  <span className="text-xs shrink-0" style={{ color: "var(--text-muted)" }}>
                    Convert all to
                  </span>
                  <FormatSelect value={globalFormat} onChange={setGlobalFormat} />
                </div>

                {/* Quality */}
                <div className="flex-1 max-w-xs">
                  <QualitySlider
                    value={globalQuality}
                    onChange={setGlobalQuality}
                    disabled={qualityDisabled}
                  />
                </div>

                {/* Apply toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div
                    onClick={() => setUseGlobal((v) => !v)}
                    className="relative h-5 w-9 rounded-full transition-colors cursor-pointer"
                    style={{ background: useGlobal ? "var(--accent)" : "var(--border)" }}
                  >
                    <div
                      className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform"
                      style={{ transform: useGlobal ? "translateX(16px)" : "translateX(0)" }}
                    />
                  </div>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Apply to all
                  </span>
                </label>
              </div>

              {/* Batch actions */}
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={convertAll}
                  disabled={batchConverting}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all disabled:opacity-50"
                  style={{ background: "var(--accent)", color: "white" }}
                >
                  {batchConverting ? (
                    <>
                      <div className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Zipping…
                    </>
                  ) : (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      Download All
                    </>
                  )}
                </button>
                <button
                  onClick={clearAll}
                  className="rounded-lg px-3 py-2 text-sm transition-colors"
                  style={{ background: "var(--surface-2)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                  title="Clear all"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Grid */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((item) => (
                <ImageCard
                  key={item.id}
                  item={item}
                  globalFormat={globalFormat}
                  globalQuality={globalQuality}
                  useGlobalSettings={useGlobal}
                  onRemove={removeItem}
                />
              ))}
            </div>
          </>
        )}

        {/* Empty state hint */}
        {items.length === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: "🔒",
                title: "Private by design",
                desc: "Your images never leave your device. Everything is processed in the browser.",
              },
              {
                icon: "⚡",
                title: "Blazing fast",
                desc: "Powered by the browser's native Canvas API — no server round-trips.",
              },
              {
                icon: "📦",
                title: "Batch download",
                desc: "Convert many images at once and download them all as a single ZIP.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl p-5 flex flex-col gap-2"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <span className="text-2xl">{f.icon}</span>
                <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{f.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="mt-auto border-t py-6 text-center text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
        ImageConvert — built with Next.js · Tailwind · Radix UI · runs 100% in your browser
      </footer>
    </div>
  );
}
