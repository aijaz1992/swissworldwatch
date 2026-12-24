import { cached } from "@/lib/cache";
import { MEN_BRAND_NAMES, NAV_BRANDS } from "@/lib/nav-menu";
import { isSwissEtaProduct, SWISS_ETA_SPEC_LABELS } from "@/lib/product-details";
import { prisma } from "@/lib/prisma";
import { Prisma, type Gender } from "@prisma/client";

export const productCardInclude = {
  brand: { select: { id: true, name: true, slug: true } },
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: [{ sortOrder: "asc" }, { isPrimary: "desc" }, { id: "asc" }] },
} satisfies Prisma.ProductInclude;

export type ProductCardData = Prisma.ProductGetPayload<{ include: typeof productCardInclude }>;

const productDetailInclude = {
  brand: true,
  category: true,
  collection: true,
  images: { orderBy: [{ sortOrder: "asc" }, { isPrimary: "desc" }, { id: "asc" }] },
  specs: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.ProductInclude;

export type ProductDetail = Prisma.ProductGetPayload<{ include: typeof productDetailInclude }>;

export type CatalogFilters = {
  q?: string;
  brand?: string;
  category?: string;
  collection?: string;
  gender?: Gender;
  min?: number;
  max?: number;
  sort: "newest" | "price-asc" | "price-desc" | "name";
  availability?: "in" | "out";
  sale: boolean;
  movement?: string;
  hub?: string;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
}

export function parseFilters(params: RawParams, locked: Partial<CatalogFilters> = {}): CatalogFilters {
  const genderRaw = one(params.gender);
  const gender = genderRaw === "MEN" || genderRaw === "WOMEN" || genderRaw === "UNISEX" ? genderRaw : undefined;
  const sortRaw = one(params.sort);
  const sort =
    sortRaw === "price-asc" || sortRaw === "price-desc" || sortRaw === "name" || sortRaw === "newest"
      ? sortRaw
      : "newest";
  const availabilityRaw = one(params.availability);
  const availability = availabilityRaw === "in" || availabilityRaw === "out" ? availabilityRaw : undefined;
  const min = Number(one(params.min));
  const max = Number(one(params.max));
  const page = Math.max(1, Number(one(params.page)) || 1);

  return {
    q: one(params.q),
    brand: locked.brand ?? one(params.brand),
    category: locked.category ?? one(params.category),
    collection: locked.collection ?? one(params.collection),
    gender: locked.gender ?? gender,
    min: Number.isFinite(min) && min > 0 ? min : undefined,
    max: Number.isFinite(max) && max > 0 ? max : undefined,
    sort,
    availability,
    sale: locked.sale ?? (one(params.sale) === "1" || one(params.sale) === "on"),
    movement: locked.movement ?? one(params.movement),
    hub: one(params.hub),
    page,
  };
}

export function filtersToQuery(filters: CatalogFilters, overrides: Partial<CatalogFilters> = {}) {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.brand) params.set("brand", merged.brand);
  if (merged.category) params.set("category", merged.category);
  if (merged.collection) params.set("collection", merged.collection);
  if (merged.gender) params.set("gender", merged.gender);
  if (merged.min) params.set("min", String(merged.min));
  if (merged.max) params.set("max", String(merged.max));
  if (merged.sort !== "newest") params.set("sort", merged.sort);
  if (merged.availability) params.set("availability", merged.availability);
  if (merged.sale) params.set("sale", "1");
  if (merged.movement) params.set("movement", merged.movement);
  if (merged.hub) params.set("hub", merged.hub);
  if (merged.page > 1) params.set("page", String(merged.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

const PAGE_SIZE = 12;

export const queryProducts = cached(async (filters: CatalogFilters) => {
  const where: Prisma.ProductWhereInput = { status: "ACTIVE" };
  let min = filters.min;
  let max = filters.max;
  if (min && max && min > max) [min, max] = [max, min];

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
      { sku: { contains: filters.q, mode: "insensitive" } },
      { brand: { name: { contains: filters.q, mode: "insensitive" } } },
      { dialColor: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.brand) where.brand = { slug: filters.brand };
  if (filters.category) where.category = { slug: filters.category };
  if (filters.collection) where.collection = { slug: filters.collection };
  if (filters.gender) where.gender = filters.gender;
  if (filters.movement) where.movement = { contains: filters.movement, mode: "insensitive" };
  if (filters.availability === "in") where.stock = { gt: 0 };
  if (filters.availability === "out") where.stock = { lte: 0 };
  if (filters.sale) where.compareAtPrice = { not: null };
  if (min || max) {
    where.price = {
      ...(min ? { gte: min } : {}),
      ...(max ? { lte: max } : {}),
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[] =
    filters.sort === "price-asc"
      ? { price: "asc" }
      : filters.sort === "price-desc"
        ? { price: "desc" }
        : filters.sort === "name"
          ? { name: "asc" }
          : filters.collection
            ? [{ collectionSortOrder: "asc" }, { createdAt: "desc" }]
            : filters.brand
              ? [{ brandSortOrder: "asc" }, { createdAt: "desc" }]
              : [{ sortOrder: "asc" }, { createdAt: "desc" }];

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: productCardInclude,
      orderBy,
      skip: (filters.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return {
    products,
    total,
    pageSize: PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}, "query-products");

export const getProductBySlug = cached(
  (slug: string) =>
    prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      include: productDetailInclude,
    }),
  "product-by-slug",
);

/** Resolves a /watches/[slug] URL to a brand or category (cached). */
export const getTaxonomyBySlug = cached(async (slug: string) => {
  const brand = await prisma.brand.findUnique({ where: { slug }, select: { name: true, slug: true, description: true } });
  if (brand) return { kind: "brand" as const, ...brand };
  const category = await prisma.category.findUnique({ where: { slug }, select: { name: true, slug: true, description: true } });
  if (category) return { kind: "category" as const, ...category };
  return null;
}, "taxonomy-by-slug");

/** Brand and category names for navigation and filters (cached). */
export const getNavTaxonomy = cached(async () => {
  const db = await prisma.brand.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true, featured: true } });
  const bySlug = new Map(db.map((brand) => [brand.slug, brand]));
  const brands = Object.entries(NAV_BRANDS).map(([name, slug]) => bySlug.get(slug) ?? { name, slug, featured: true });
  return { brands, categories: [] as { name: string; slug: string }[] };
}, "nav-taxonomy");

export const getRelatedProducts = cached(async (product: { id: string; categoryId: string; brandId: string }) => {
  const related = await prisma.product.findMany({
    where: { status: "ACTIVE", id: { not: product.id }, categoryId: product.categoryId },
    include: productCardInclude,
    take: 4,
    orderBy: { createdAt: "desc" },
  });
  if (related.length >= 4) return related;
  const more = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      id: { notIn: [product.id, ...related.map((item) => item.id)] },
      brandId: product.brandId,
    },
    include: productCardInclude,
    take: 4 - related.length,
  });
  return [...related, ...more];
}, "related-products");

export function primaryImage(product: { images: { url: string; isPrimary: boolean }[]; name?: string }) {
  return product.images.find((image) => image.isPrimary)?.url ?? product.images[0]?.url ?? null;
}

function specValue(product: ProductDetail, label: string) {
  return product.specs.find((spec) => spec.label === label)?.value ?? null;
}

export function specRows(product: ProductDetail) {
  const eta = isSwissEtaProduct(product);
  const rows = [
    ["Brand", product.brand.name],
    ["Category", product.category.name],
    ["Collection", product.collection?.name],
    ["SKU", product.sku],
    ["Movement", product.movement],
    ...(eta
      ? ([
          ["Functions", specValue(product, "Functions")],
          ["Winding", specValue(product, "Winding")],
          ["Precision", specValue(product, "Precision")],
          ["Oscillator", specValue(product, "Oscillator")],
          ["Power reserve", specValue(product, "Power reserve")],
        ] as [string, string | null][])
      : []),
    ["Case material", product.caseMaterial],
    ["Case size", product.caseSize],
    ...(eta
      ? ([
          ["Winding crown", specValue(product, "Winding crown")],
          ["Back case", specValue(product, "Back case")],
          ["Bezel", specValue(product, "Bezel")],
          ["Crystal", specValue(product, "Crystal")],
        ] as [string, string | null][])
      : []),
    ["Strap / bracelet", product.strapMaterial],
    ...(eta
      ? ([
          ["Bracelet type", specValue(product, "Bracelet type")],
          ["Clasp", specValue(product, "Clasp")],
        ] as [string, string | null][])
      : []),
    ["Dial", product.dialColor],
    ["Water resistance", product.waterResistance],
    ["Warranty", product.warranty],
    ...(eta ? ([["Box", specValue(product, "Box")], ["Quality", specValue(product, "Quality")]] as [string, string | null][]) : []),
    ["Gender", product.gender === "MEN" ? "Men" : product.gender === "WOMEN" ? "Women" : "Unisex"],
    ...product.specs
      .filter((spec) => !eta || !SWISS_ETA_SPEC_LABELS.has(spec.label))
      .map((spec) => [spec.label, spec.value] as [string, string]),
  ];
  return rows.filter((row): row is [string, string] => Boolean(row[0] && row[1]));
}

/** Homepage brand tiles: configured names, with a stored brand or product image when one exists. */
export const getHomeBrandTiles = cached(async () => {
  const slugs = Object.values(NAV_BRANDS);
  const [brands, products] = await Promise.all([
    prisma.brand.findMany({
      where: { slug: { in: slugs } },
      select: { slug: true, name: true, imageUrl: true },
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE", brand: { slug: { in: slugs } }, images: { some: {} } },
      select: {
        brand: { select: { slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1, select: { url: true } },
      },
    }),
  ]);
  const brandBySlug = new Map(brands.map((brand) => [brand.slug, brand]));
  const productImageBySlug = new Map<string, string>();
  for (const product of products) {
    const url = product.images[0]?.url;
    if (url && !productImageBySlug.has(product.brand.slug)) productImageBySlug.set(product.brand.slug, url);
  }
  return MEN_BRAND_NAMES.map((name) => {
    const slug = NAV_BRANDS[name];
    const stored = brandBySlug.get(slug);
    return {
      id: slug,
      slug,
      name: stored?.name ?? name,
      imageUrl: stored?.imageUrl || productImageBySlug.get(slug) || null,
    };
  });
}, "home-brand-tiles");
