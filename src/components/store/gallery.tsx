"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({
  images,
  name,
}: {
  images: { id: string; url: string; alt: string; isPrimary?: boolean }[];
  name: string;
}) {
  const primaryIndex = images.findIndex((image) => image.isPrimary);
  const [active, setActive] = useState(primaryIndex >= 0 ? primaryIndex : 0);
  const current = images[active] ?? images[0];

  if (!current) {
    return <div className="grid aspect-square place-items-center bg-neutral-100 text-neutral-400">No image</div>;
  }

  return (
    <div className="min-w-0">
      <div className="relative aspect-square overflow-hidden bg-neutral-100">
        <Image src={current.url} alt={current.alt || name} fill preload sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div
          className="mt-3 w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:thin]"
          style={{ touchAction: "pan-x" }}
        >
          <div className="flex w-max gap-2">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1}`}
                className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden bg-neutral-100 ${index === active ? "ring-2 ring-sky" : "ring-1 ring-neutral-200"}`}
              >
                <Image src={image.url} alt="" fill sizes="72px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
