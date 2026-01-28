import Link from "next/link";
import QRCode from "qrcode";
import { headers } from "next/headers";
import { prisma } from "@/server/db";
import { requireOrgAccess } from "@/server/auth/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { deleteAssetAction } from "../action";
import CopyLinkButton from "../_components/copy-link-button";
import DeleteConfirmButton from "../_components/delete-confirm-button";

export const runtime = "nodejs";

async function getBaseUrl() {
  const envBase = process.env.NEXT_PUBLIC_APP_URL;
  if (envBase) return envBase.replace(/\/$/, "");

  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

type PageProps = {
  params: Promise<{ orgSlug: string; assetId: string }>;
};

function fmtISO(iso?: string | null) {
  if (!iso) return "-";
  return iso.slice(0, 10);
}

export default async function AssetDetailPage({ params }: PageProps) {
  const { orgSlug, assetId } = await params;

  const { org, membership } = await requireOrgAccess(orgSlug);
  const isAdmin = membership.role === "ADMIN";

  const asset = await prisma.asset.findFirst({
    where: { id: assetId, orgId: org.id },
  });

  if (!asset) return <div className="text-sm text-muted-foreground">Asset not found.</div>;

  const url = `${await getBaseUrl()}/app/${orgSlug}/assets/${asset.id}`;
  const qrDataUrl = await QRCode.toDataURL(url, { margin: 1, width: 256 });

  const deleteAction = deleteAssetAction.bind(null, orgSlug, asset.id);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground">
            Assets / Detail
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            {asset.name}{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Profile
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Location: <span className="text-foreground">{asset.location}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild className="web3-btn-outline web3-ring">
            <Link href={`/app/${orgSlug}/assets`}>Back to Assets</Link>
          </Button>

          <CopyLinkButton url={url} />

          {isAdmin ? (
            <>
              <Button variant="outline" asChild className="web3-btn-outline web3-ring">
                <Link href={`/app/${orgSlug}/assets/${asset.id}/edit`}>Edit</Link>
              </Button>

              <form action={deleteAction}>
                <DeleteConfirmButton assetName={asset.name} />
              </form>
            </>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        {/* Bento: Details */}
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-7">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Details</CardTitle>
              <Badge variant="secondary" className="bg-white/5 border border-white/10">
                {asset.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Single source of truth untuk asset ini.
            </p>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Serial</span>
                <span className="font-medium">{asset.serialNumber ?? "-"}</span>
              </div>

              <Separator className="my-3 bg-white/10" />

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Next Service</span>
                <span className="font-medium">
                  {fmtISO(asset.nextServiceDate ? asset.nextServiceDate.toISOString() : null)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-muted-foreground text-xs font-mono uppercase tracking-[0.22em]">
                Direct Link
              </div>
              <div className="mt-2 break-all rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs text-foreground/80">
                {url}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bento: QR */}
        <Card className="web3-card border-white/10 bg-background/40 backdrop-blur-md md:col-span-5">
          <CardHeader className="space-y-2">
            <CardTitle className="text-base">QR Label</CardTitle>
            <p className="text-sm text-muted-foreground">
              Scan untuk buka halaman asset detail ini.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="Asset QR Code" className="h-64 w-64 rounded-xl" />
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-muted-foreground">
              Tip: tempel QR di unit aset untuk akses cepat oleh teknisi.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
