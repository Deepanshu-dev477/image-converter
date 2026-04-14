"use client";

import * as Select from "@radix-ui/react-select";
import { OutputFormat, FORMAT_LABELS } from "../lib/converter";

const FORMATS: OutputFormat[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/bmp",
];

interface FormatSelectProps {
  value: OutputFormat;
  onChange: (v: OutputFormat) => void;
}

export default function FormatSelect({ value, onChange }: FormatSelectProps) {
  return (
    <Select.Root value={value} onValueChange={(v) => onChange(v as OutputFormat)}>
      <Select.Trigger
        className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500 transition-colors min-w-[90px]"
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          color: "var(--text)",
        }}
        aria-label="Output format"
      >
        <Select.Value />
        <Select.Icon>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          className="rounded-xl overflow-hidden shadow-2xl z-50"
          style={{
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            minWidth: "120px",
          }}
          position="popper"
          sideOffset={4}
        >
          <Select.Viewport className="p-1">
            {FORMATS.map((fmt) => (
              <Select.Item
                key={fmt}
                value={fmt}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium outline-none cursor-pointer transition-colors"
                style={{ color: "var(--text)" }}
              >
                <Select.ItemText>{FORMAT_LABELS[fmt]}</Select.ItemText>
                <Select.ItemIndicator className="ml-auto">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
