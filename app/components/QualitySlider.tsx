"use client";

import * as Slider from "@radix-ui/react-slider";
import * as Tooltip from "@radix-ui/react-tooltip";

interface QualitySliderProps {
  value: number; // 0–100
  onChange: (v: number) => void;
  disabled?: boolean;
}

export default function QualitySlider({ value, onChange, disabled }: QualitySliderProps) {
  return (
    <Tooltip.Provider delayDuration={0}>
      <div className="flex items-center gap-3">
        <span className="text-xs shrink-0" style={{ color: "var(--text-muted)", width: 52 }}>
          Quality
        </span>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-5"
              value={[value]}
              onValueChange={([v]) => onChange(v)}
              min={10}
              max={100}
              step={1}
              disabled={disabled}
              aria-label="Quality"
            >
              <Slider.Track
                className="relative grow rounded-full h-1.5"
                style={{ background: "var(--border)" }}
              >
                <Slider.Range
                  className="absolute h-full rounded-full"
                  style={{ background: disabled ? "var(--border)" : "var(--accent)" }}
                />
              </Slider.Track>
              <Slider.Thumb
                className="block h-4 w-4 rounded-full shadow-md outline-none focus:ring-2 focus:ring-indigo-500 transition-transform hover:scale-110"
                style={{
                  background: disabled ? "var(--text-muted)" : "white",
                  border: "2px solid var(--accent)",
                  opacity: disabled ? 0.4 : 1,
                }}
              />
            </Slider.Root>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              className="rounded-lg px-2.5 py-1 text-xs font-semibold shadow-xl"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)" }}
              sideOffset={6}
            >
              {value}%
              <Tooltip.Arrow style={{ fill: "var(--border)" }} />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
        <span
          className="text-xs font-semibold tabular-nums shrink-0"
          style={{ color: disabled ? "var(--text-muted)" : "var(--text)", width: 32, textAlign: "right" }}
        >
          {value}%
        </span>
      </div>
    </Tooltip.Provider>
  );
}
