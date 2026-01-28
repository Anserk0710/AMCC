import { prisma } from "@/server/db";
import { requireOrgAccess } from "@/server/auth/guard";
import AssetsClient from "./assets-client";

export const runtime = "nodejs";

const PAGE_SIZE = 10;

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE" | "RETIRED";

export default async function AssetsPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgSlug: string }>;
  searchParams: Promise<{ q?: string; page?: string; status?: string }>;
}) {
  const { orgSlug } = await params;
  const { org, membership } = await requireOrgAccess(orgSlug);
  const isAdmin = membership.role === "ADMIN";

  const { q: searchQ, page: searchPage, status: rawStatus } = await searchParams;

  const q = (searchQ ?? "").trim();
  const page = Math.max(1, Number(searchPage ?? "1") || 1);
  const skip = (page - 1) * PAGE_SIZE;

  const status: StatusFilter =
    rawStatus === "ACTIVE" || rawStatus === "INACTIVE" || rawStatus === "RETIRED"
      ? (rawStatus as StatusFilter)
      : "ALL";

  const whereBase: any = { orgId: org.id };
  const where = {
    ...whereBase,
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { location: { contains: q, mode: "insensitive" as const } },
            { serialNumber: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status !== "ALL" ? { status } : {}),
  };

  const now = new Date();
  const dueUntil = new Date(now.getTime());
  dueUntil.setDate(dueUntil.getDate() + 7);

  const [
    total,
    assetsRaw,
    activeCount,
    inactiveCount,
    retiredCount,
    dueSoonCount,
  ] = await Promise.all([
    prisma.asset.count({ where }),
    prisma.asset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      skip,
      select: {
        id: true,
        name: true,
        location: true,
        serialNumber: true,
        status: true,
        createdAt: true,
        nextServiceDate: true,
      },
    }),
    prisma.asset.count({ where: { orgId: org.id, status: "ACTIVE" } }),
    prisma.asset.count({ where: { orgId: org.id, status: "INACTIVE" } }),
    prisma.asset.count({ where: { orgId: org.id, status: "RETIRED" } }),
    prisma.asset.count({
      where: {
        orgId: org.id,
        nextServiceDate: { not: null, gte: now, lte: dueUntil },
      },
    }),
  ]);

  const assets = assetsRaw.map((a) => ({
    id: a.id,
    name: a.name,
    location: a.location ?? "—",
    serialNumber: a.serialNumber,
    status: a.status,
    createdAtISO: a.createdAt.toISOString(),
    nextServiceDateISO: a.nextServiceDate ? a.nextServiceDate.toISOString() : null,
  }));

  const hasPrev = page > 1;
  const hasNext = skip + assets.length < total;

  return (
    <AssetsClient
      orgSlug={orgSlug}
      orgName={org.name}
      isAdmin={isAdmin}
      q={q}
      status={status}
      page={page}
      pageSize={PAGE_SIZE}
      total={total}
      skip={skip}
      hasPrev={hasPrev}
      hasNext={hasNext}
      counts={{
        active: activeCount,
        inactive: inactiveCount,
        retired: retiredCount,
        dueSoon: dueSoonCount,
      }}
      assets={assets}
    />
  );
}