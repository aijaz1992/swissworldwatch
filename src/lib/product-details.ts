/** Warranty choices on the admin product form and product spec table. */
export const WARRANTY_OPTIONS = ["1 Year", "2 Years", "3 Years", "4 Years", "5 Years"] as const;

/**
 * Extra detail fields shown when creating/editing a Swiss ETA watch.
 * Stored as ProductSpec rows. Labels must stay stable so an edit can round-trip.
 */
export const SWISS_ETA_SPECS = [
  { name: "etaQuality", label: "Quality" },
  { name: "etaFunctions", label: "Functions" },
  { name: "etaWinding", label: "Winding" },
  { name: "etaPrecision", label: "Precision" },
  { name: "etaOscillator", label: "Oscillator" },
  { name: "etaPowerReserve", label: "Power reserve" },
  { name: "etaWindingCrown", label: "Winding crown" },
  { name: "etaBackCase", label: "Back case" },
  { name: "etaBezel", label: "Bezel" },
  { name: "etaCrystal", label: "Crystal" },
  { name: "etaBraceletType", label: "Bracelet type" },
  { name: "etaClasp", label: "Clasp" },
  { name: "etaBox", label: "Box" },
] as const;

export const SWISS_ETA_SPEC_LABELS: Set<string> = new Set(SWISS_ETA_SPECS.map((field) => field.label));

export function isSwissEtaCollection(collection: { slug: string; name: string }) {
  return collection.slug === "swiss-eta" || /swiss\s*eta/i.test(collection.name);
}

export function isSwissEtaProduct(product: {
  name: string;
  movement: string | null;
  collection: { slug: string; name: string } | null;
  specs: { label: string }[];
}) {
  return (
    Boolean(product.collection && isSwissEtaCollection(product.collection)) ||
    product.specs.some((spec) => SWISS_ETA_SPEC_LABELS.has(spec.label)) ||
    Boolean(product.movement && /eta/i.test(product.movement)) ||
    /\beta\b/i.test(product.name)
  );
}
