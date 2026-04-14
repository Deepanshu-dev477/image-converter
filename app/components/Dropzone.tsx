"use client";

import { useCallback, useState } from "react";

interface DropzoneProps {
  onFiles: (files: File[]) => void;
}

const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/bmp", "image/svg+xml", "image/tiff", "image/avif"];

export default function Dropzone({ onFiles }: DropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const valid = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
      if (valid.length) onFiles(valid);
    },
    [onFiles]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    handleFiles(e.target.files);

  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      className="relative flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed transition-all duration-200 p-12 cursor-pointer group"
      style={{
        borderColor: dragging ? "var(--accent)" : "var(--border)",
        backgroundColor: dragging ? "rgba(99,102,241,0.06)" : "var(--surface)",
      }}
      onClick={() => document.getElementById("file-input")?.click()}
    >
      <input
        id="file-input"
        type="file"
        multiple
        accept={ACCEPTED.join(",")}
        className="hidden"
        onChange={onInputChange}
      />

      {/* Icon */}
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl transition-colors"
        style={{ background: dragging ? "rgba(99,102,241,0.2)" : "var(--surface-2)" }}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke={dragging ? "#6366f1" : "#64748b"}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>

      <div className="text-center">
        <p className="text-base font-semibold" style={{ color: "var(--text)" }}>
          {dragging ? "Drop images here" : "Drag & drop images"}
        </p>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          or{" "}
          <span style={{ color: "var(--accent)" }} className="font-medium">
            browse files
          </span>{" "}
          · PNG, JPEG, WebP, GIF, BMP…
        </p>
      </div>

      <div className="flex gap-2 flex-wrap justify-center">
        {["PNG", "JPEG", "WebP", "GIF", "BMP", "SVG", "AVIF"].map((fmt) => (
          <span
            key={fmt}
            className="rounded-md px-2 py-0.5 text-xs font-medium"
            style={{ background: "var(--surface-2)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
          >
            {fmt}
          </span>
        ))}
      </div>
    </div>
  );
}
