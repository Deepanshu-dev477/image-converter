export type OutputFormat = "image/png" | "image/jpeg" | "image/webp" | "image/gif" | "image/bmp";

export interface ConvertOptions {
  format: OutputFormat;
  quality: number; // 0–1
  maxWidth?: number;
  maxHeight?: number;
}

export interface ConversionResult {
  blob: Blob;
  url: string;
  size: number;
  width: number;
  height: number;
}

export const FORMAT_LABELS: Record<OutputFormat, string> = {
  "image/png": "PNG",
  "image/jpeg": "JPEG",
  "image/webp": "WebP",
  "image/gif": "GIF",
  "image/bmp": "BMP",
};

export const FORMAT_EXTENSIONS: Record<OutputFormat, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/bmp": "bmp",
};

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}

export async function convertImage(
  file: File,
  options: ConvertOptions
): Promise<ConversionResult> {
  const img = await loadImage(file);

  let { naturalWidth: w, naturalHeight: h } = img;

  if (options.maxWidth && w > options.maxWidth) {
    h = Math.round((h * options.maxWidth) / w);
    w = options.maxWidth;
  }
  if (options.maxHeight && h > options.maxHeight) {
    w = Math.round((w * options.maxHeight) / h);
    h = options.maxHeight;
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // White background for JPEG/BMP which don't support transparency
  if (options.format === "image/jpeg" || options.format === "image/bmp") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }

  ctx.drawImage(img, 0, 0, w, h);

  const quality =
    options.format === "image/png" || options.format === "image/gif" || options.format === "image/bmp"
      ? undefined
      : options.quality;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Conversion failed"));
          return;
        }
        const url = URL.createObjectURL(blob);
        resolve({ blob, url, size: blob.size, width: w, height: h });
      },
      options.format,
      quality
    );
  });
}

export function getOutputFilename(originalName: string, format: OutputFormat): string {
  const nameWithoutExt = originalName.replace(/\.[^.]+$/, "");
  return `${nameWithoutExt}.${FORMAT_EXTENSIONS[format]}`;
}
