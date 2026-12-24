"use client";

import { saveDisplayOrder, type FormState } from "@/actions/admin";
import Image from "next/image";
import { useActionState, useState } from "react";

type OrderProduct = {
  id: string;
  name: string;
  sku: string;
  imageUrl: string | null;
};

export function OrderBoard({
  scope,
  scopeId,
  products,
}: {
  scope: "homepage" | "brand" | "collection";
  scopeId: string;
  products: OrderProduct[];
}) {
  const [rows, setRows] = useState(products);
  const [state, formAction] = useActionState<FormState, FormData>(saveDisplayOrder, {});

  function move(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= rows.length) return;
    setRows((current) => {
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  }

  if (rows.length === 0) {
    return <p className="mt-6 text-sm text-neutral-600">No watches in this list yet.</p>;
  }

  return (
    <form action={formAction} className="mt-6">
      <input type="hidden" name="scope" value={scope} />
      <input type="hidden" name="scopeId" value={scopeId} />
      {state.error && (
        <p role="alert" className="mb-4 border border-sale bg-red-50 px-3 py-2 text-sm text-sale">
          {state.error}
        </p>
      )}
      {state.ok && <p className="mb-4 text-sm text-emerald-700">Display order saved. The store will use this sequence.</p>}
      <ol className="space-y-2">
        {rows.map((product, index) => (
          <li key={product.id} className="flex items-center gap-3 border border-neutral-200 bg-white p-3">
            <input type="hidden" name="productOrder" value={product.id} />
            <span className="w-8 text-sm font-semibold text-neutral-500">{index + 1}</span>
            <span className="relative h-14 w-14 shrink-0 overflow-hidden bg-neutral-100">
              {product.imageUrl && <Image src={product.imageUrl} alt="" fill className="object-cover" sizes="56px" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{product.name}</span>
              <span className="block text-xs text-neutral-500">{product.sku}</span>
            </span>
            <span className="flex gap-2">
              <button type="button" className="border border-neutral-300 px-2 py-1 text-xs disabled:text-neutral-300" disabled={index === 0} onClick={() => move(index, -1)}>
                Up
              </button>
              <button
                type="button"
                className="border border-neutral-300 px-2 py-1 text-xs disabled:text-neutral-300"
                disabled={index === rows.length - 1}
                onClick={() => move(index, 1)}
              >
                Down
              </button>
            </span>
          </li>
        ))}
      </ol>
      <button className="btn-sky mt-5 px-5 py-2.5">Save order</button>
    </form>
  );
}
