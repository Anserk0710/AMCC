import { prisma } from "@/server/db";
import { requireOrgAccess } from "@/server/auth/guard";
import { TicketPriority, TicketStatus } from "@prisma/client";
import TicketsClient from "./tickets-client";

export const runtime = "nodejs";

const PAGE_SIZE = 12;

type StatusFilter = "ALL" | TicketStatus;
type PriorityFilter = "ALL" | TicketPriority;

export default async function TicketsPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgSlug: string }>;
  searchParams: Promise<{ q?: string; status?: string; priority?: string; page?: string }>;
}) {
  const { orgSlug } = await params;
  const { org, membership, user } = await requireOrgAccess(orgSlug);

  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const skip = (page - 1) * PAGE_SIZE;

  const status: StatusFilter =
    (Object.values(TicketStatus) as string[]).includes(sp.status ?? "")
      ? (sp.status as TicketStatus)
      : "ALL";

  const priority: PriorityFilter =
    (Object.values(TicketPriority) as string[]).includes(sp.priority ?? "")
      ? (sp.priority as TicketPriority)
      : "ALL";

  const where: any = {
    orgId: org.id,
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status !== "ALL" ? { status } : {}),
    ...(priority !== "ALL" ? { priority } : {}),
  };

  const statuses = [
    TicketStatus.OPEN,
    TicketStatus.ASSIGNED,
    TicketStatus.IN_PROGRESS,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ];

  const [total, ticketsRaw, counts] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: PAGE_SIZE,
      skip,
      select: {
        id: true,
        title: true,
        status: true,
        priority: true,
        updatedAt: true,
        assigneeUserId: true,
        assignee: { select: { email: true, id: true } },
        asset: { select: { id: true, name: true } },
      },
    }),
    Promise.all(
      statuses.map(async (s) => ({
        status: s,
        count: await prisma.ticket.count({ where: { orgId: org.id, status: s } }),
      }))
    ),
  ]);

  const tickets = ticketsRaw.map((t) => ({
    id: t.id,
    title: t.title,
    status: t.status,
    priority: t.priority,
    updatedAtISO: t.updatedAt.toISOString(),
    assigneeUserId: t.assigneeUserId,
    assigneeEmail: t.assignee?.email ?? null,
    assetId: t.asset?.id ?? null,
    assetName: t.asset?.name ?? null,
  }));

  const hasPrev = page > 1;
  const hasNext = skip + tickets.length < total;

  const countMap = {
    OPEN: counts.find((c) => c.status === TicketStatus.OPEN)?.count ?? 0,
    ASSIGNED: counts.find((c) => c.status === TicketStatus.ASSIGNED)?.count ?? 0,
    IN_PROGRESS: counts.find((c) => c.status === TicketStatus.IN_PROGRESS)?.count ?? 0,
    RESOLVED: counts.find((c) => c.status === TicketStatus.RESOLVED)?.count ?? 0,
    CLOSED: counts.find((c) => c.status === TicketStatus.CLOSED)?.count ?? 0,
  };

  return (
    <TicketsClient
      orgSlug={orgSlug}
      orgName={org.name}
      role={membership.role}
      userId={user.id}
      q={q}
      status={status}
      priority={priority}
      page={page}
      pageSize={PAGE_SIZE}
      total={total}
      skip={skip}
      hasPrev={hasPrev}
      hasNext={hasNext}
      counts={countMap}
      tickets={tickets}
    />
  );
}
