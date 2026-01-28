import { ReactNode } from "react";
import { prisma } from "@/server/db";
import { requireOrgAccess } from "@/server/auth/guard";
import { IdleLogout } from "@/components/auth/idle-logout";
import OrgShell from "./org-shell";

export default async function OrgLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  const { user, org, membership } = await requireOrgAccess(orgSlug);

  const orgs = await prisma.membership.findMany({
    where: { userId: user.id },
    include: { org: true },
    orderBy: { createdAt: "asc" },
  });

  const isAdmin = membership.role === "ADMIN";

  return (
    // ✅ IMPORTANT: don't use overflow-hidden (breaks sticky); keep only x-hidden
    <div className="relative min-h-screen overflow-x-hidden">
      <IdleLogout timeoutMinutes={30} redirectTo="/login" />

      {/* Ambient Web3 background (tetap) */}
      <div className="absolute inset-0 bg-hero-grid" />
      <div className="pointer-events-none absolute inset-0 bg-web3-noise opacity-[0.06] mix-blend-overlay" />

      <OrgShell
        userEmail={user.email}
        orgSlug={orgSlug}
        orgName={org.name}
        role={membership.role}
        isAdmin={isAdmin}
        orgs={orgs.map((m) => ({ id: m.id, name: m.org.name, slug: m.org.slug }))}
      >
        {children}
      </OrgShell>
    </div>
  );
}
