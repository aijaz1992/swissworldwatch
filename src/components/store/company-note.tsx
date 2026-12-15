export function CompanyNote({ phone, hours }: { phone: string; hours: string }) {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-[1240px] px-4 py-16 lg:py-20">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky">Swiss World Watch</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">A Mumbai desk you can call before you order</h2>
        <div className="mt-8 max-w-4xl space-y-5 text-base leading-8 text-muted sm:text-lg">
          <p>
            Swiss World Watch is a catalog-first store. Every watch on this site is a live product record — name, price, stock, movement, and photographs — so what you browse is what can be ordered. We do not run a brochure with prices that change in a private chat.
          </p>
          <p>
            Prepaid orders take the store discount shown in the header. Cash on delivery is available across India. Most parcels leave within two to three days. If a parcel is wrong or damaged, write within 48 hours with the order number and photos of the box.
          </p>
          <p>
            We keep the desk small on purpose. WhatsApp the number on this site if you want extra photographs, a look at the movement, or a stock check before you pay. Open {hours}. Call or WhatsApp {phone}.
          </p>
        </div>
      </div>
    </section>
  );
}
