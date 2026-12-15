import { homeBrandTiles } from "@/lib/nav-menu";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Collections",
  description: "Browse Swiss World Watch collections by brand.",
};

export default function CollectionsPage() {
  const brands = homeBrandTiles();

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-12">
      <h1 className="text-2xl font-bold text-neutral-900 sm:text-3xl">Collections</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-600">Browse watches by brand.</p>
      <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 md:grid-cols-4">
        {brands.map((brand) => (
          <li key={brand.slug}>
            <Link
              href={`/watches/${brand.slug}`}
              className="text-sm text-neutral-800 outline-none transition-colors hover:text-[#a8843f] focus-visible:text-[#a8843f] focus-visible:underline focus-visible:underline-offset-4"
            >
              {brand.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
