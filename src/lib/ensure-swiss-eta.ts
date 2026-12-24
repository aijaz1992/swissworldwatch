import { SWISS_ETA_COLLECTION } from "@/lib/nav-menu";
import { prisma } from "@/lib/prisma";

/** Makes sure the Swiss ETA collection exists so the admin form can offer it. Does not edit watches. */
export async function ensureSwissEtaCollection() {
  await prisma.collection.upsert({
    where: { slug: SWISS_ETA_COLLECTION },
    update: {},
    create: {
      name: "Swiss ETA",
      slug: SWISS_ETA_COLLECTION,
      description: "Watches with Swiss ETA movements.",
    },
  });
}
