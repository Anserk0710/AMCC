import Link from "next/link";
import { prisma } from "@/server/db";
import { requireOrgAccess } from "@/server/auth/guard";
import { TicketStatus } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { assignTicketAction, changeTicketStatusAction, deleteTicketAction } from "../action";
import DeleteConfirmButton from "../_components/delete-confirm-button";
import AssigneeSelect from "../_components/assignee-select";

export const runtime = "nodejs";

function nextStatus(current: TicketStatus): TicketStatus | null {
  switch (current) {
    case TicketStatus.OPEN:
      return TicketStatus.ASSIGNED;
    case TicketStatus.ASSIGNED:
      return TicketStatus.IN_PROGRESS;
    case TicketStatus.IN_PROGRESS:
      return TicketStatus.RESOLVED;
    case TicketStatus.RESOLVED:
      return TicketStatus.CLOSED;
    default:
      return null;
  }
}

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ orgSlug: string; ticketId: string }>;
}) {
  const { orgSlug, ticketId } = await params;
  const { org, membership, user } = await requireOrgAccess(orgSlug);
  const isAdmin = membership.role === "ADMIN";

  const ticket = await prisma.ticket.findFirst({
    where: { id: ticketId, orgId: org.id },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      createdAt: true,
      updatedAt: true,
      asset: { select: { id: true, name: true } },
      assigneeUserId: true,
      assignee: { select: { id: true, email: true } },
      createByUserId: true,
      createByUser: { select: { email: true } },
    },
  });

  if (!ticket) return <div className="text-sm text-muted-foreground">Ticket not found.</div>;

  const members = await prisma.membership.findMany({
    where: { orgId: org.id },
    select: { userId: true, user: { select: { email: true } } },
    orderBy: { createdAt: "asc" },
  });

  const nxt = nextStatus(ticket.status);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
            Tickets / Detail
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            {ticket.title}{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Control
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Org: <span className="text-foreground">{org.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild className="web3-btn-outline web3-ring">
            <Link href={`/app/${orgSlug}/tickets`}>Back</Link>
          </Button>

          {isAdmin ? (
            <Button variant="outline" asChild className="web3-btn-outline web3-ring">
              <Link href={`/app/${orgSlug}/tickets/${ticket.id}/edit`}>Edit</Link>
            </Button>
          ) : null}

          {isAdmin ? (
            <form action={deleteTicketAction.bind(null, orgSlug, ticket.id)}>
              <DeleteConfirmButton title={ticket.title} />
            </form>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        {/* Main */}
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-8">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Description</CardTitle>
              <div className="flex gap-2">
                <Badge variant="secondary" className="bg-white/5 border border-white/10">
                  {ticket.status}
                </Badge>
                <Badge variant="secondary" className="bg-white/5 border border-white/10">
                  {ticket.priority}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Created by {ticket.createByUser?.email ?? "—"}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed">
              {ticket.description}
            </div>

            <Separator className="bg-white/10" />

            {/* Status advance */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-muted-foreground">
                Updated:{" "}
                <span className="text-foreground">
                  {ticket.updatedAt.toISOString().slice(0, 10)}
                </span>
              </div>

              {nxt ? (
                <form action={changeTicketStatusAction.bind(null, orgSlug, ticket.id)}>
                  <input type="hidden" name="status" value={nxt} />
                  <Button type="submit" className="bg-white text-black hover:bg-white/90 rounded-2xl">
                    Move to {nxt}
                  </Button>
                </form>
              ) : (
                <Badge className="web3-chip">Final state</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Side */}
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Operations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Assignee</div>
              <div className="mt-1">
                Current:{" "}
                <span className="text-foreground">
                  {ticket.assignee?.email ?? "Unassigned"}
                </span>
              </div>

              <div className="mt-3">
                <form action={assignTicketAction.bind(null, orgSlug, ticket.id)}>
                  <AssigneeSelect
                    members={members.map((m) => ({
                      userId: m.userId,
                      email: m.user.email,
                    }))}
                    currentUserId={user.id}
                    defaultAssigneeUserId={ticket.assigneeUserId ?? null}
                  />
                </form>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Linked Asset</div>
              <div className="mt-1">
                {ticket.asset ? (
                  <Link
                    className="underline-offset-4 hover:underline text-foreground"
                    href={`/app/${orgSlug}/assets/${ticket.asset.id}`}
                  >
                    {ticket.asset.name}
                  </Link>
                ) : (
                  "—"
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
