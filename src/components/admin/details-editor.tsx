"use client";

import { useRef, useState } from "react";

export function DetailsEditor({ defaultValue }: { defaultValue?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(defaultValue ?? "");

  function wrap(marker: string) {
    const field = ref.current;
    if (!field) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    const selected = value.slice(start, end) || "text";
    const next = `${value.slice(0, start)}${marker}${selected}${marker}${value.slice(end)}`;
    setValue(next);
    requestAnimationFrame(() => {
      field.focus();
      const cursor = start + marker.length;
      field.setSelectionRange(cursor, cursor + selected.length);
    });
  }

  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">Details</span>
      <span className="mb-2 flex flex-wrap gap-2">
        <button type="button" className="border border-neutral-300 px-2 py-1 text-xs font-bold" onClick={() => wrap("**")}>
          Bold
        </button>
        <button type="button" className="border border-neutral-300 px-2 py-1 text-xs italic" onClick={() => wrap("*")}>
          Italic
        </button>
        <span className="self-center text-xs text-neutral-500">Select words, then Bold or Italic. Line breaks are kept.</span>
      </span>
      <textarea
        ref={ref}
        name="details"
        rows={8}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="input"
      />
    </label>
  );
}
