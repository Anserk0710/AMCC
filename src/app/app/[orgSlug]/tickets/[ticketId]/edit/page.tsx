import Link from "next/link";
import { prisma } from "@/server/db";
import { requireOrgAccess, requireAdmin } from "@/server/auth/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updateTicketAction } from "../../action";
import { TicketForm } from "../../_components/ticket-form";

export const runtime = "nodejs";

export default async function EditTicketPage({
  params,
}: {
  params: Promise<{ orgSlug: string; ticketId: string }>;
}) {
  const { orgSlug, ticketId } = await params;
  const { org, membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  const ticket = await prisma.ticket.findFirst({
    where: { id: ticketId, orgId: org.id },
    select: { id: true, title: true, description: true, priority: true, assetId: true, status: true },
  });

  if (!ticket) return <div className="text-sm text-muted-foreground">Ticket not found.</div>;

  const assets = await prisma.asset.findMany({
    where: { orgId: org.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const action = updateTicketAction.bind(null, orgSlug, ticket.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
            Tickets / Edit
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Edit Ticket{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              {ticket.title}
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Org: <span className="text-foreground">{org.name}</span>
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" asChild className="web3-btn-outline web3-ring">
            <Link href={`/app/${orgSlug}/tickets/${ticket.id}`}>Back</Link>
          </Button>
          <Button variant="outline" asChild className="web3-btn-outline web3-ring">
            <Link href={`/app/${orgSlug}/tickets`}>List</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-7">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Ticket Fields</CardTitle>
              <Badge variant="secondary" className="bg-white/5 border border-white/10">
                {ticket.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <TicketForm
              action={action}
              assets={assets}
              submitLabel="Save Changes"
              defaults={{
                title: ticket.title,
                description: ticket.description,
                priority: ticket.priority,
                assetId: ticket.assetId,
              }}
              confirmSubmit={{
                title: "Simpan perubahan ticket ini?",
                description: "Perubahan akan mempengaruhi board, search, dan operasi tim.",
                confirmText: "Yes, Save",
              }}
              afterSuccessHref={`/app/${orgSlug}/tickets/${ticket.id}`}
            />
          </CardContent>
        </Card>

        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-5">
          <CardHeader className="space-y-2">
            <CardTitle className="text-base">Admin Notes</CardTitle>
            <Badge className="web3-chip">Policy</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              Edit field (title/desc/priority) diset admin-only untuk menjaga kualitas data MVP.
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              Gunakan Asset link agar maintenance/riwayat gampang ditelusuri.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
