import { OrderBoard } from "@/components/admin/order-board";
import { primaryImage } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

type Search = { scope?: string; brand?: string; collection?: string };

export default async function DisplayOrderPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const scope = params.scope === "brand" || params.scope === "collection" ? params.scope : "homepage";
  const [brands, collections] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.collection.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const brandId = brands.some((brand) => brand.id === params.brand) ? params.brand! : (brands[0]?.id ?? "");
  const collectionId = collections.some((collection) => collection.id === params.collection)
    ? params.collection!
    : (collections[0]?.id ?? "");

  const products = await prisma.product.findMany({
    where:
      scope === "homepage"
        ? { featured: true }
        : scope === "brand"
          ? { brandId }
          : { collectionId },
    include: { images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 } },
    orderBy:
      scope === "homepage"
        ? [{ sortOrder: "asc" }, { createdAt: "desc" }]
        : scope === "brand"
          ? [{ brandSortOrder: "asc" }, { createdAt: "desc" }]
          : [{ collectionSortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Display order</h1>
      <div className="mt-4 space-y-3 text-sm leading-6 text-neutral-700">
        <p>
          Use this page to choose which watch appears first, second, and so on. The store reads this sequence on the homepage Signature row, on a brand page, or on a collection page.
        </p>
        <p>
          Pick Homepage, Brand, or Collection, move watches with Up and Down, then save. Position 1 is shown first. This only changes order. Names, prices, details, and photos stay as they are.
        </p>
        <p>
          To change the photo sequence on one watch, open that watch in Products and use Move left / Move right on its images. The first photo is the main picture unless you mark another as Main.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <ScopeLink href="/admin/order?scope=homepage" active={scope === "homepage"}>
          Homepage featured
        </ScopeLink>
        <ScopeLink href={`/admin/order?scope=brand&brand=${brandId}`} active={scope === "brand"}>
          Brand
        </ScopeLink>
        <ScopeLink href={`/admin/order?scope=collection&collection=${collectionId}`} active={scope === "collection"}>
          Collection
        </ScopeLink>
      </div>

      {scope === "brand" && (
        <Picker
          label="Brand"
          name="brand"
          scope="brand"
          value={brandId}
          options={brands}
        />
      )}
      {scope === "collection" && (
        <Picker
          label="Collection"
          name="collection"
          scope="collection"
          value={collectionId}
          options={collections}
        />
      )}

      <OrderBoard
        key={`${scope}-${scope === "brand" ? brandId : scope === "collection" ? collectionId : "home"}`}
        scope={scope}
        scopeId={scope === "brand" ? brandId : scope === "collection" ? collectionId : ""}
        products={products.map((product) => ({
          id: product.id,
          name: product.name,
          sku: product.sku,
          imageUrl: primaryImage(product),
        }))}
      />
    </div>
  );
}

function ScopeLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className={`border px-3 py-2 ${active ? "border-sky bg-sky text-white" : "border-neutral-300 bg-white"}`}>
      {children}
    </Link>
  );
}

function Picker({
  label,
  name,
  scope,
  value,
  options,
}: {
  label: string;
  name: string;
  scope: "brand" | "collection";
  value: string;
  options: { id: string; name: string }[];
}) {
  return (
    <form className="mt-4" action="/admin/order">
      <input type="hidden" name="scope" value={scope} />
      <label className="block text-sm">
        <span className="mb-1 block font-medium">{label}</span>
        <select className="input max-w-sm" name={name} defaultValue={value}>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </label>
      <button className="mt-2 border border-neutral-300 bg-white px-3 py-2 text-sm">Show watches</button>
    </form>
  );
}
