"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d={direction === "left" ? "M15 5 8 12l7 7" : "M9 5l7 7-7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Gallery({
  images,
  name,
}: {
  images: { id: string; url: string; alt: string; isPrimary?: boolean }[];
  name: string;
}) {
  const primaryIndex = images.findIndex((image) => image.isPrimary);
  const [active, setActive] = useState(primaryIndex >= 0 ? primaryIndex : 0);
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const current = images[active] ?? images[0];
  const many = images.length > 1;

  useEffect(() => {
    const row = scroller.current;
    const thumb = row?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!row || !thumb) return;
    const left = thumb.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [active]);

  function show(index: number) {
    if (!images.length) return;
    setActive(((index % images.length) + images.length) % images.length);
  }

  function slideThumbs(direction: -1 | 1) {
    scroller.current?.scrollBy({ left: direction * 168, behavior: "smooth" });
  }

  if (!current) {
    return <div className="grid aspect-square place-items-center bg-neutral-100 text-neutral-400">No image</div>;
  }

  return (
    <div className="min-w-0">
      <div
        className="relative aspect-square overflow-hidden bg-neutral-100"
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          if (!drag.current || !many) {
            drag.current = null;
            return;
          }
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          drag.current = null;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
          show(dx < 0 ? active + 1 : active - 1);
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <Image src={current.url} alt={current.alt || name} fill preload sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
        {many ? (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => show(active - 1)}
              className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-sm"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => show(active + 1)}
              className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-sm"
            >
              <Chevron direction="right" />
            </button>
          </>
        ) : null}
      </div>
      {many ? (
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            aria-label="Slide images left"
            onClick={() => slideThumbs(-1)}
            className="grid h-11 w-11 shrink-0 place-items-center border border-neutral-200 bg-white text-ink"
          >
            <Chevron direction="left" />
          </button>
          <div
            ref={scroller}
            className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:thin]"
            style={{ touchAction: "pan-x" }}
          >
            <div className="flex w-max gap-2">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  data-index={index}
                  onClick={() => show(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={index === active ? "true" : undefined}
                  className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden bg-neutral-100 ${index === active ? "ring-2 ring-sky" : "ring-1 ring-neutral-200"}`}
                >
                  <Image src={image.url} alt="" fill sizes="72px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            aria-label="Slide images right"
            onClick={() => slideThumbs(1)}
            className="grid h-11 w-11 shrink-0 place-items-center border border-neutral-200 bg-white text-ink"
          >
            <Chevron direction="right" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
