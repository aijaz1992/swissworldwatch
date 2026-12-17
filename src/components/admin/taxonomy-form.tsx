"use client";

import { updateBrand, type FormState } from "@/actions/admin";
import { SubmitButton } from "@/components/store/submit-button";
import { prepareImageUploads } from "@/lib/client-images";
import { useActionState } from "react";

export function TaxonomyForm({
  action,
  label,
  featured,
  image,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  label: string;
  featured?: boolean;
  image?: boolean;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(async (prev, formData) => {
    if (image) {
      const tooLarge = await prepareImageUploads(formData, ["imageFile"]);
      if (tooLarge) return { error: tooLarge };
    }
    return action(prev, formData);
  }, {});
  return (
    <form action={formAction} className="mt-4 space-y-2">
      {state.error && <p className="text-sm text-sale">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700">Saved.</p>}
      <input className="input" name="name" placeholder={label} required />
      <input className="input" name="description" placeholder="Short description" />
      {featured && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" /> Show on the homepage
        </label>
      )}
      {image && (
        <label className="block text-sm">
          Image (JPG, PNG or WebP, up to 5 MB)
          <input type="file" name="imageFile" accept="image/jpeg,image/png,image/webp" className="mt-1 block text-sm" />
        </label>
      )}
      <SubmitButton className="btn-sky" pendingLabel="Saving…">
        Add
      </SubmitButton>
    </form>
  );
}

export function BrandEditForm({
  brand,
}: {
  brand: { id: string; name: string; description: string; imageUrl: string | null; featured: boolean };
}) {
  const [state, formAction] = useActionState<FormState, FormData>(async (prev, formData) => {
    const tooLarge = await prepareImageUploads(formData, ["imageFile"]);
    if (tooLarge) return { error: tooLarge };
    return updateBrand(prev, formData);
  }, {});
  const external = brand.imageUrl && !brand.imageUrl.startsWith("/media/") ? brand.imageUrl : "";
  return (
    <form action={formAction} className="mt-3 space-y-2">
      {state.error && <p className="text-sm text-sale">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700">Saved.</p>}
      <input type="hidden" name="id" value={brand.id} />
      <input className="input" name="name" defaultValue={brand.name} required />
      <input className="input" name="description" placeholder="Short description" defaultValue={brand.description} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={brand.featured} /> Show on the homepage
      </label>
      <label className="block text-sm">
        Image (JPG, PNG or WebP, up to 5 MB)
        <input type="file" name="imageFile" accept="image/jpeg,image/png,image/webp" className="mt-1 block text-sm" />
      </label>
      <input className="input" name="imageUrl" placeholder="…or paste an image link (https://)" defaultValue={external} />
      <SubmitButton className="btn-sky" pendingLabel="Saving…">
        Save
      </SubmitButton>
    </form>
  );
}
