import { redirect, notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { getSessionUser } from "./session";

export async function requireUser() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    return user;
}

export async function requireOrgAccess(orgSlug: string) {
    const user = await requireUser();
    if (!orgSlug || typeof orgSlug !== "string") {
        notFound();
    }

    const org = await prisma.organization.findUnique({
        where: { slug: orgSlug },
    });
    if (!org) notFound();
    
    const membership = await prisma.membership.findUnique({
        where: {
            userId_orgId: {
                userId: user.id,
                orgId: org.id,
            },
        },
    });
    if (!membership) notFound();

    return { user, org, membership };
}

export function requireAdmin(role: string) {
    if (role !== "ADMIN") redirect("/app");
}