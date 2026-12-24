import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DIRECT_URL || process.env.DATABASE_URL },
  },
});

async function main() {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  `;
  const roles = await prisma.$queryRaw<{ rolname: string }[]>`
    SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
  `;
  const roleNames = new Set(roles.map((role) => role.rolname));

  for (const { tablename } of tables) {
    const ident = `"${tablename.replace(/"/g, '""')}"`;
    await prisma.$executeRawUnsafe(`ALTER TABLE public.${ident} ENABLE ROW LEVEL SECURITY`);
    if (roleNames.has("anon")) {
      await prisma.$executeRawUnsafe(`REVOKE ALL ON TABLE public.${ident} FROM anon`);
    }
    if (roleNames.has("authenticated")) {
      await prisma.$executeRawUnsafe(`REVOKE ALL ON TABLE public.${ident} FROM authenticated`);
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
