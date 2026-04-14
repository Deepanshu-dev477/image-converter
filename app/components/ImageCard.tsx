"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import * as Progress from "@radix-ui/react-progress";
import {
  convertImage,
  formatBytes,
  getOutputFilename,
  OutputFormat,
  FORMAT_LABELS,
  ConversionResult,
} from "../lib/converter";
import FormatSelect from "./FormatSelect";
import QualitySlider from "./QualitySlider";

export interface ImageFile {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

const QUALITY_DISABLED: OutputFormat[] = ["image/png", "image/gif", "image/bmp"];

interface ImageCardProps {
  item: ImageFile;
  globalFormat: OutputFormat;
  globalQuality: number;
  useGlobalSettings: boolean;
  onRemove: (id: string) => void;
}

type Status = "idle" | "converting" | "done" | "error";

export default function ImageCard({
  item,
  globalFormat,
  globalQuality,
  useGlobalSettings,
  onRemove,
}: ImageCardProps) {
  const [format, setFormat] = useState<OutputFormat>(globalFormat);
  const [quality, setQuality] = useState(globalQuality);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Sync with global settings
  useEffect(() => {
    if (useGlobalSettings) {
      setFormat(globalFormat);
      setQuality(globalQuality);
    }
  }, [useGlobalSettings, globalFormat, globalQuality]);

  const qualityDisabled = QUALITY_DISABLED.includes(format);

  const convert = useCallback(async () => {
    setStatus("converting");
    setError(null);
    try {
      const res = await convertImage(item.file, {
        format,
        quality: quality / 100,
      });
      setResult(res);
      setStatus("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed");
      setStatus("error");
    }
  }, [item.file, format, quality]);

  const download = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.url;
    a.download = getOutputFilename(item.file.name, format);
    a.click();
  };

  const reset = () => {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
    setStatus("idle");
    setError(null);
  };

  const savings =
    result && item.file.size > result.size
      ? Math.round(((item.file.size - result.size) / item.file.size) * 100)
      : null;

  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      {/* Preview */}
      <div className="relative h-40 w-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
        <Image
          src={status === "done" && result ? result.url : item.previewUrl}
          alt={item.file.name}
          fill
          className="object-contain"
          unoptimized
        />
        {/* Remove button */}
        <button
          onClick={() => onRemove(item.id)}
          className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full transition-colors"
          style={{ background: "rgba(0,0,0,0.5)", color: "#fff" }}
          title="Remove"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Status overlay */}
        {status === "converting" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2" style={{ background: "rgba(8,8,15,0.7)" }}>
            <div className="h-5 w-5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
            <span className="text-xs font-medium" style={{ color: "var(--text)" }}>Converting…</span>
          </div>
        )}

        {status === "done" && (
          <div className="absolute bottom-2 left-2">
            <span className="rounded-md px-2 py-0.5 text-xs font-semibold" style={{ background: "rgba(34,197,94,0.2)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)" }}>
              Done
            </span>
          </div>
        )}
      </div>

      {/* Info & controls */}
      <div className="flex flex-col gap-3 p-3">
        {/* Filename */}
        <div>
          <p className="truncate text-sm font-medium" style={{ color: "var(--text)" }} title={item.file.name}>
            {item.file.name}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {item.width} × {item.height} · {formatBytes(item.file.size)}
          </p>
        </div>

        {/* Format select */}
        <div className="flex items-center gap-2">
          <span className="text-xs shrink-0" style={{ color: "var(--text-muted)", width: 52 }}>To</span>
          <FormatSelect value={format} onChange={(v) => { setFormat(v); reset(); }} />
          <span className="ml-auto text-xs" style={{ color: "var(--text-muted)" }}>
            {FORMAT_LABELS[format]}
          </span>
        </div>

        {/* Quality */}
        <QualitySlider
          value={quality}
          onChange={(v) => { setQuality(v); reset(); }}
          disabled={qualityDisabled}
        />

        {/* Conversion result stats */}
        {status === "done" && result && (
          <div className="flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
            <div className="flex-1">
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Output size</p>
              <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{formatBytes(result.size)}</p>
            </div>
            {savings !== null && savings > 0 && (
              <div className="text-right">
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Saved</p>
                <p className="text-sm font-semibold" style={{ color: "#22c55e" }}>-{savings}%</p>
              </div>
            )}
            {result.size > item.file.size && (
              <div className="text-right">
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Change</p>
                <p className="text-sm font-semibold" style={{ color: "#f59e0b" }}>
                  +{Math.round(((result.size - item.file.size) / item.file.size) * 100)}%
                </p>
              </div>
            )}
          </div>
        )}

        {status === "error" && (
          <p className="text-xs rounded-lg px-3 py-2" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
            {error}
          </p>
        )}

        {/* Progress for converting */}
        {status === "converting" && (
          <Progress.Root
            className="overflow-hidden rounded-full h-1"
            style={{ background: "var(--border)" }}
          >
            <Progress.Indicator
              className="h-full rounded-full animate-pulse"
              style={{ background: "var(--accent)", width: "60%" }}
            />
          </Progress.Root>
        )}

        {/* Action buttons */}
        <div className="flex gap-2">
          {status !== "done" ? (
            <button
              onClick={convert}
              disabled={status === "converting"}
              className="flex-1 rounded-lg py-2 text-sm font-semibold transition-all disabled:opacity-50"
              style={{
                background: status === "converting" ? "var(--surface-2)" : "var(--accent)",
                color: "white",
              }}
            >
              {status === "converting" ? "Converting…" : status === "error" ? "Retry" : "Convert"}
            </button>
          ) : (
            <>
              <button
                onClick={download}
                className="flex-1 rounded-lg py-2 text-sm font-semibold transition-colors"
                style={{ background: "#22c55e", color: "white" }}
              >
                Download
              </button>
              <button
                onClick={reset}
                className="rounded-lg px-3 py-2 text-sm transition-colors"
                style={{ background: "var(--surface-2)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                title="Reset"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 .49-3" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
