import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Resolve a serverless-safe Postgres connection string.
 *
 * Prefer `DATABASE_URL` (Supabase Transaction Pooler on port 6543) over
 * `DIRECT_URL` (Session Mode on port 5432, whose tiny `max_clients` cap causes
 * `MaxClientsInSessionMode` errors under concurrent Vercel requests). When
 * targeting `*.pooler.supabase.com` on port 6543, ensure `pgbouncer=true` is
 * attached so Prisma disables prepared statements (`42P05` prevention) and cap
 * `connection_limit` so each serverless instance stays lightweight.
 */
const resolveDatabaseUrl = (): string | undefined => {
  const raw = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
  if (!raw) return undefined;

  try {
    const url = new URL(raw);
    const isSupabasePooler = url.hostname.endsWith(".pooler.supabase.com");

    if (isSupabasePooler) {
      if (
        process.env.NODE_ENV === "production" &&
        (!url.port || url.port === "5432")
      ) {
        url.port = "6543";
      }
      if (url.port === "6543" && !url.searchParams.has("pgbouncer")) {
        url.searchParams.set("pgbouncer", "true");
      }
      if (!url.searchParams.has("connection_limit")) {
        url.searchParams.set(
          "connection_limit",
          process.env.NODE_ENV === "production" ? "1" : "5",
        );
      }
      if (!url.searchParams.has("pool_timeout")) {
        url.searchParams.set("pool_timeout", "20");
      }
      if (!url.searchParams.has("connect_timeout")) {
        url.searchParams.set("connect_timeout", "15");
      }
    }

    return url.toString();
  } catch {
    return raw;
  }
};

const datasourceUrl = resolveDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(datasourceUrl ? { datasourceUrl } : undefined);

// Cache across warm Vercel invocations as well as dev HMR so we don't spawn
// multiple PrismaClient pools per container.
globalForPrisma.prisma = prisma;
