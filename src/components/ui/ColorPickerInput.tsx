"use client";

import { useId } from "react";

interface ColorPickerInputProps {
  value: string;
  onChange: (value: string) => void;
  "aria-label"?: string;
  className?: string;
}

export function ColorPickerInput({
  value,
  onChange,
  "aria-label": ariaLabel = "색상 선택",
  className = "",
}: ColorPickerInputProps) {
  const inputId = useId();

  return (
    <div className={`relative inline-flex size-9 shrink-0 ${className}`}>
      <div
        className="pointer-events-none size-full rounded-lg border border-zinc-200"
        style={{ backgroundColor: value }}
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="color-picker-input absolute inset-0 size-full cursor-pointer"
      />
    </div>
  );
}
