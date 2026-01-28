import Link from "next/link";
import { prisma } from "@/server/db";
import { requireOrgAccess } from "@/server/auth/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createTicketAction } from "../action";
import { TicketForm } from "../_components/ticket-form";

export const runtime = "nodejs";

type PageProps = { params: Promise<{ orgSlug: string }> };

export default async function NewTicketPage({ params }: PageProps) {
  const { orgSlug } = await params;
  const { org } = await requireOrgAccess(orgSlug);

  const assets = await prisma.asset.findMany({
    where: { orgId: org.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const action = createTicketAction.bind(null, orgSlug);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
            Tickets / New
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            New Ticket{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Intake
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Org: <span className="text-foreground">{org.name}</span>
          </p>
        </div>

        <Button variant="outline" asChild className="web3-btn-outline web3-ring">
          <Link href={`/app/${orgSlug}/tickets`}>Back to Tickets</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">Ticket Details</CardTitle>
          </CardHeader>
          <CardContent>
            <TicketForm
              action={action}
              assets={assets}
              submitLabel="Create Ticket"
              confirmSubmit={{
                title: "Buat ticket baru?",
                description: "Ticket akan dibuat dengan status OPEN.",
                confirmText: "Yes, Create",
              }}
            />
          </CardContent>
        </Card>

        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-5">
          <CardHeader className="space-y-2">
            <CardTitle className="text-base">Routing Tips</CardTitle>
            <Badge className="web3-chip">MVP → Phase 2</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Title = ringkas + jelas</div>
              <div className="mt-1">Contoh: “AC Lobby 2F leaking”, bukan “AC rusak”.</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Asset linking</div>
              <div className="mt-1">Kalau ada asset, pilih agar histori & maintenance nyambung.</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
