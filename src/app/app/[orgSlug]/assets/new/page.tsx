import Link from "next/link";
import { requireOrgAccess, requireAdmin } from "@/server/auth/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createAssetAction } from "../action";
import { AssetForm } from "../_components/asset-form";

export const runtime = "nodejs";

export default async function NewAssetPage({ params }: { params: Promise<{ orgSlug: string }> }) {
  const { orgSlug } = await params;
  const { org, membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
            Assets / New
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            New Asset{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Creation
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Org: <span className="text-foreground">{org.name}</span>
          </p>
        </div>

        <Button variant="outline" asChild className="web3-btn-outline web3-ring">
          <Link href={`/app/${orgSlug}/assets`}>Back to Assets</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">Asset Details</CardTitle>
          </CardHeader>
          <CardContent>
            <AssetForm action={createAssetAction} submitLabel="Create Asset" orgSlug={orgSlug} />
          </CardContent>
        </Card>

        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-5">
          <CardHeader className="space-y-2">
            <CardTitle className="text-base">Tips (MVP → Phase 2)</CardTitle>
            <Badge className="web3-chip">Web3 UX</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              Isi <span className="text-foreground">Name</span> yang konsisten, misalnya:
              <div className="mt-2 font-mono text-xs text-foreground/80">
                AC Lobby 2F • Pump Room A • Generator 01
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Next Service Date</div>
              <div className="mt-1">
                Mengunci “Due Soon” widget di dashboard dan list.
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Phase 2 ready</div>
              <div className="mt-1">
                Data rapi → mudah dipakai untuk Preventive Maintenance + Checklists.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
