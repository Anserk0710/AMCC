import { requireOrgAccess, requireAdmin } from "@/server/auth/guard";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  const { membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  return (
    <div className="text-sm text-muted-foreground">
      Settings (Admin only) — akan diisi nanti (branding, members, dll).
    </div>
  );
}
