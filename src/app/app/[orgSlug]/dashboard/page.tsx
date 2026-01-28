import { prisma } from "@/server/db";
import { requireOrgAccess } from "@/server/auth/guard";
import { TicketStatus } from "@prisma/client";
import DashboardClient from "./dashboard-client";

export const runtime = "nodejs";

type PageProps = {
  params: Promise<{ orgSlug: string }>;
};

function startOfWeekUTC(d: Date) {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = date.getUTCDay();
  const diff = (day === 0 ? -6 : 1) - day;
  date.setUTCDate(date.getUTCDate() + diff);
  return date;
}

export default async function DashboardPage({ params }: PageProps) {
  const { orgSlug } = await params;
  const { org } = await requireOrgAccess(orgSlug);

  const now = new Date();
  const weekStart = startOfWeekUTC(now);
  const dueUntil = new Date(now.getTime());
  dueUntil.setDate(dueUntil.getDate() + 7);

  const [
    openCount,
    inProgressCount,
    resolvedThisWeek,
    dueSoonAssetsRaw,
    recentlyUpdatedTicketsRaw,
  ] = await Promise.all([
    prisma.ticket.count({ where: { orgId: org.id, status: TicketStatus.OPEN } }),
    prisma.ticket.count({ where: { orgId: org.id, status: TicketStatus.IN_PROGRESS } }),
    prisma.ticket.count({
      where: {
        orgId: org.id,
        status: TicketStatus.RESOLVED,
        updatedAt: { gte: weekStart },
      },
    }),
    prisma.asset.findMany({
      where: {
        orgId: org.id,
        nextServiceDate: { not: null, gte: now, lte: dueUntil },
      },
      orderBy: { nextServiceDate: "asc" },
      take: 5,
      select: { id: true, name: true, location: true, nextServiceDate: true },
    }),
    prisma.ticket.findMany({
      where: { orgId: org.id },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, status: true, priority: true, updatedAt: true },
    }),
  ]);

  // IMPORTANT: pass only serializable props to Client Component
  const dueSoonAssets = dueSoonAssetsRaw.map((a) => ({
    id: a.id,
    name: a.name,
    location: a.location,
    nextServiceDateISO: a.nextServiceDate ? a.nextServiceDate.toISOString() : null,
  }));

  const recentTickets = recentlyUpdatedTicketsRaw.map((t) => ({
    id: t.id,
    title: t.title,
    status: t.status,
    priority: t.priority,
    updatedAtISO: t.updatedAt.toISOString(),
  }));

  return (
    <DashboardClient
      orgName={org.name}
      orgSlug={orgSlug}
      openCount={openCount}
      inProgressCount={inProgressCount}
      resolvedThisWeek={resolvedThisWeek}
      dueSoonAssets={dueSoonAssets}
      recentTickets={recentTickets}
    />
  );
}
