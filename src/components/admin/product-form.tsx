"use client";

import { createProduct, updateProduct, type FormState } from "@/actions/admin";
import { DetailsEditor } from "@/components/admin/details-editor";
import { SubmitButton } from "@/components/store/submit-button";
import { prepareImageUploads } from "@/lib/client-images";
import { isSwissEtaCollection, SWISS_ETA_SPEC_LABELS, SWISS_ETA_SPECS, WARRANTY_OPTIONS } from "@/lib/product-details";
import Image from "next/image";
import { useActionState, useState } from "react";

type Option = { id: string; name: string };
type CollectionOption = Option & { slug: string };

type ProductInput = {
  id: string;
  name: string;
  sku: string;
  brandId: string;
  categoryId: string;
  collectionId: string | null;
  description: string;
  details: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  gender: "MEN" | "WOMEN" | "UNISEX";
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  movement: string | null;
  caseMaterial: string | null;
  strapMaterial: string | null;
  dialColor: string | null;
  caseSize: string | null;
  waterResistance: string | null;
  warranty: string | null;
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  slug: string;
  images: { id: string; url: string; isPrimary: boolean }[];
  specs: { label: string; value: string }[];
};

export function ProductForm({
  brands,
  categories,
  collections,
  product,
}: {
  brands: Option[];
  categories: Option[];
  collections: CollectionOption[];
  product?: ProductInput;
}) {
  const action = product ? updateProduct : createProduct;
  const [state, formAction] = useActionState<FormState, FormData>(async (prev, formData) => {
    const tooLarge = await prepareImageUploads(formData, ["images"]);
    if (tooLarge) return { error: tooLarge };
    return action(prev, formData);
  }, {});
  const swissEtaIds = new Set(collections.filter(isSwissEtaCollection).map((collection) => collection.id));
  const [collectionId, setCollectionId] = useState(product?.collectionId ?? "");
  const startedAsEta =
    Boolean(product?.collectionId && swissEtaIds.has(product.collectionId)) ||
    Boolean(product?.specs.some((spec) => SWISS_ETA_SPEC_LABELS.has(spec.label))) ||
    Boolean(product?.movement && /eta/i.test(product.movement)) ||
    Boolean(product?.name && /\beta\b/i.test(product.name));
  const [etaWatch, setEtaWatch] = useState(startedAsEta);
  const isEta = etaWatch || swissEtaIds.has(collectionId);
  const [images, setImages] = useState(product?.images ?? []);
  const [specs, setSpecs] = useState(() => {
    const all = product?.specs ?? [];
    const rows = startedAsEta ? all.filter((spec) => !SWISS_ETA_SPEC_LABELS.has(spec.label)) : all;
    return rows.length ? rows : [{ label: "", value: "" }];
  });
  const specValue = (label: string) => product?.specs.find((spec) => spec.label === label)?.value ?? "";
  const defaultCategoryId =
    product?.categoryId ?? categories.find((category) => category.name === "Classic")?.id ?? categories[0]?.id ?? "";

  return (
    <form action={formAction} className="space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="categoryId" value={defaultCategoryId} />
      {state.error && (
        <p role="alert" className="border border-sale bg-red-50 px-3 py-2 text-sm text-sale">
          {state.error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Product name" name="name" defaultValue={product?.name} required />
        <Field label="SKU" name="sku" defaultValue={product?.sku} required />
        <Select label="Brand" name="brandId" defaultValue={product?.brandId ?? ""} options={brands} />
        <Select
          label="Collection"
          name="collectionId"
          defaultValue={collectionId}
          options={collections}
          optional
          onChange={(value) => {
            setCollectionId(value);
            if (swissEtaIds.has(value)) setEtaWatch(true);
          }}
        />
        <Select
          label="Gender"
          name="gender"
          defaultValue={product?.gender ?? "UNISEX"}
          options={[
            { id: "MEN", name: "Men" },
            { id: "WOMEN", name: "Women" },
            { id: "UNISEX", name: "Unisex" },
          ]}
        />
        <Select
          label="Status"
          name="status"
          defaultValue={product?.status ?? "ACTIVE"}
          options={[
            { id: "ACTIVE", name: "Active — visible on the store" },
            { id: "DRAFT", name: "Hidden" },
            { id: "ARCHIVED", name: "Archived" },
          ]}
        />
        <Field label="Price (INR)" name="price" type="number" defaultValue={product ? String(product.price) : ""} required />
        <Field label="Compare-at price" name="compareAtPrice" type="number" defaultValue={product?.compareAtPrice ? String(product.compareAtPrice) : ""} />
        <Field label="Stock" name="stock" type="number" defaultValue={product ? String(product.stock) : "0"} required />
        {!isEta && (
          <>
            <Field label="Movement" name="movement" defaultValue={product?.movement ?? ""} />
            <Field label="Case material" name="caseMaterial" defaultValue={product?.caseMaterial ?? ""} />
            <Field label="Strap / bracelet" name="strapMaterial" defaultValue={product?.strapMaterial ?? ""} />
            <Field label="Dial color" name="dialColor" defaultValue={product?.dialColor ?? ""} />
            <Field label="Case size" name="caseSize" defaultValue={product?.caseSize ?? ""} />
            <Field label="Water resistance" name="waterResistance" defaultValue={product?.waterResistance ?? ""} />
            <WarrantySelect defaultValue={product?.warranty ?? ""} />
          </>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="swissEta"
          checked={isEta}
          onChange={(event) => {
            if (!event.target.checked && swissEtaIds.has(collectionId)) return;
            setEtaWatch(event.target.checked);
          }}
        />
        Swiss ETA watch — show movement, case, bracelet, dial, warranty, and box fields
      </label>

      {isEta && <SwissEtaDetails product={product} specValue={specValue} />}

      <label className="block text-sm">
        <span className="mb-1 block font-medium">Description</span>
        <textarea name="description" required rows={4} defaultValue={product?.description} className="input" />
      </label>
      <DetailsEditor defaultValue={product?.details} />
      <div className="flex flex-wrap gap-4 text-sm">
        <Check name="featured" label="Featured" defaultChecked={product?.featured} />
        <Check name="bestSeller" label="Best seller" defaultChecked={product?.bestSeller} />
        <Check name="isNew" label="New" defaultChecked={product?.isNew} />
        {product && <Check name="regenerateSlug" label={`Refresh URL (current: /watches/${product.slug})`} />}
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">Specifications</legend>
        {specs.map((spec, index) => (
          <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className="input" name="specLabel" placeholder="Label" value={spec.label} onChange={(event) => updateSpec(index, "label", event.target.value)} />
            <input className="input" name="specValue" placeholder="Value" value={spec.value} onChange={(event) => updateSpec(index, "value", event.target.value)} />
            <button type="button" className="text-sm text-sale" onClick={() => setSpecs((rows) => rows.filter((_, row) => row !== index))}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="text-sm text-sky" onClick={() => setSpecs((rows) => [...rows, { label: "", value: "" }])}>
          Add specification
        </button>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">Images</legend>
        <p className="mt-1 text-xs text-neutral-500">
          JPG, PNG, or WebP, up to 5MB. Files are stored in the database. The first image is the main photo unless you pick another. To replace a photo, upload the new file and tick Remove on the old one, then save.
        </p>
        {images.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((image, index) => (
              <label key={image.id} className="border border-neutral-200 p-2 text-xs">
                <input type="hidden" name="imageOrder" value={image.id} />
                <span className="relative block aspect-square overflow-hidden bg-neutral-100">
                  <Image src={image.url} alt="" fill className="object-cover" sizes="160px" />
                </span>
                <span className="mt-2 block text-neutral-500">Position {index + 1}</span>
                <span className="mt-2 flex items-center gap-2">
                  <input type="radio" name="primaryImage" value={image.id} defaultChecked={image.isPrimary} /> Main
                </span>
                <span className="mt-1 flex items-center gap-2">
                  <input type="checkbox" name="deleteImage" value={image.id} /> Remove
                </span>
                <span className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className="text-sky disabled:text-neutral-300"
                    disabled={index === 0}
                    onClick={() =>
                      setImages((rows) => {
                        const next = [...rows];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        return next;
                      })
                    }
                  >
                    Move left
                  </button>
                  <button
                    type="button"
                    className="text-sky disabled:text-neutral-300"
                    disabled={index === images.length - 1}
                    onClick={() =>
                      setImages((rows) => {
                        const next = [...rows];
                        [next[index + 1], next[index]] = [next[index], next[index + 1]];
                        return next;
                      })
                    }
                  >
                    Move right
                  </button>
                </span>
              </label>
            ))}
          </div>
        )}
        <input className="mt-3 block text-sm" type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple />
      </fieldset>

      <SubmitButton className="btn-sky px-6 py-2.5" pendingLabel="Saving…">
        {product ? "Save watch" : "Add watch"}
      </SubmitButton>
    </form>
  );

  function updateSpec(index: number, key: "label" | "value", value: string) {
    setSpecs((rows) => rows.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)));
  }
}

function SwissEtaDetails({
  product,
  specValue,
}: {
  product?: ProductInput;
  specValue: (label: string) => string;
}) {
  const extra = Object.fromEntries(SWISS_ETA_SPECS.map((field) => [field.name, specValue(field.label)]));
  return (
    <div className="space-y-6 border border-neutral-200 p-4">
      <p className="text-sm font-semibold">Swiss ETA details</p>
      <DetailGroup title="Movement">
        <Field label="Movement" name="movement" defaultValue={product?.movement ?? ""} />
        <Field label="Functions" name="etaFunctions" defaultValue={extra.etaFunctions} />
        <Field label="Winding" name="etaWinding" defaultValue={extra.etaWinding} />
        <Field label="Precision" name="etaPrecision" defaultValue={extra.etaPrecision} />
        <Field label="Oscillator" name="etaOscillator" defaultValue={extra.etaOscillator} />
        <Field label="Power reserve" name="etaPowerReserve" defaultValue={extra.etaPowerReserve} />
        <Field label="Water resistance" name="waterResistance" defaultValue={product?.waterResistance ?? ""} />
      </DetailGroup>
      <DetailGroup title="Case">
        <Field label="Material" name="caseMaterial" defaultValue={product?.caseMaterial ?? ""} />
        <Field label="Diameter" name="caseSize" defaultValue={product?.caseSize ?? ""} />
        <Field label="Winding crown" name="etaWindingCrown" defaultValue={extra.etaWindingCrown} />
        <Field label="Back case" name="etaBackCase" defaultValue={extra.etaBackCase} />
        <Field label="Bezel" name="etaBezel" defaultValue={extra.etaBezel} />
        <Field label="Crystal" name="etaCrystal" defaultValue={extra.etaCrystal} />
      </DetailGroup>
      <DetailGroup title="Bracelet">
        <Field label="Material" name="strapMaterial" defaultValue={product?.strapMaterial ?? ""} />
        <Field label="Bracelet type" name="etaBraceletType" defaultValue={extra.etaBraceletType} />
        <Field label="Clasp" name="etaClasp" defaultValue={extra.etaClasp} />
      </DetailGroup>
      <DetailGroup title="Dial">
        <Field label="Dial" name="dialColor" defaultValue={product?.dialColor ?? ""} />
      </DetailGroup>
      <DetailGroup title="Warranty">
        <WarrantySelect defaultValue={product?.warranty ?? ""} />
      </DetailGroup>
      <DetailGroup title="Box">
        <Field label="Box" name="etaBox" defaultValue={extra.etaBox} />
      </DetailGroup>
      <DetailGroup title="Quality">
        <Field label="Quality" name="etaQuality" defaultValue={extra.etaQuality} />
      </DetailGroup>
    </div>
  );
}

function DetailGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">{title}</legend>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function WarrantySelect({ defaultValue }: { defaultValue: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">Warranty</span>
      <select className="input" name="warranty" defaultValue={defaultValue}>
        <option value="">None</option>
        {WARRANTY_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <input className="input" name={name} type={type} defaultValue={defaultValue} required={required} min={type === "number" ? 0 : undefined} />
    </label>
  );
}

function Select({
  label,
  name,
  defaultValue,
  options,
  optional,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: Option[];
  optional?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <select
        className="input"
        name={name}
        defaultValue={defaultValue}
        required={!optional}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
      >
        {optional && <option value="">None</option>}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex items-center gap-2">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}
