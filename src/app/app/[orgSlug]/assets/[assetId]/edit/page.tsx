import Link from "next/link";
import { prisma } from "@/server/db";
import { requireOrgAccess, requireAdmin } from "@/server/auth/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updateAssetAction } from "../../action";
import { AssetForm } from "../../_components/asset-form";

export const runtime = "nodejs";

type PageProps = {
  params: Promise<{ orgSlug: string; assetId: string }>;
};

export default async function EditAssetPage({ params }: PageProps) {
  const { orgSlug, assetId } = await params;

  const { org, membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  const asset = await prisma.asset.findFirst({
    where: { id: assetId, orgId: org.id },
  });

  if (!asset) {
    return <div className="text-sm text-muted-foreground">Asset not found.</div>;
  }

  const action = updateAssetAction.bind(null, orgSlug, asset.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
            Assets / Edit
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Edit Asset{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              {asset.name}
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Org: <span className="text-foreground">{org.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild className="web3-btn-outline web3-ring">
            <Link href={`/app/${orgSlug}/assets/${asset.id}`}>Back</Link>
          </Button>
          <Button variant="outline" asChild className="web3-btn-outline web3-ring">
            <Link href={`/app/${orgSlug}/assets`}>List</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-7">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Asset Details</CardTitle>
              <Badge variant="secondary" className="bg-white/5 border border-white/10">
                {asset.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Update metadata untuk dashboard, due-soon, dan search.
            </p>
          </CardHeader>

          <CardContent>
            <AssetForm
              action={action}
              submitLabel="Save Changes"
              defaults={{
                name: asset.name,
                location: asset.location,
                serialNumber: asset.serialNumber,
                status: asset.status,
                nextServiceDate: asset.nextServiceDate
                  ? asset.nextServiceDate.toISOString().slice(0, 10)
                  : "",
              }}
              orgSlug={orgSlug}
              confirmSubmit={{
                title: "Simpan perubahan asset ini?",
                description:
                  "Perubahan akan mempengaruhi pencarian, status KPI, dan indikator Due Soon.",
                confirmText: "Yes, Save",
              }}
              afterSuccessHref={`/app/${orgSlug}/assets/${asset.id}`}
            />
          </CardContent>
        </Card>

        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-5">
          <CardHeader className="space-y-2">
            <CardTitle className="text-base">Quality Checks</CardTitle>
            <Badge className="web3-chip">Admin</Badge>
          </CardHeader>

          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Naming</div>
              <div className="mt-1">Gunakan pola konsisten agar search & reporting rapi.</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Location</div>
              <div className="mt-1">Contoh: “Building A • Floor 2 • Lobby”.</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-foreground font-medium">Next Service Date</div>
              <div className="mt-1">
                Menggerakkan indikator “Due Soon (7d)” di list & dashboard.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
