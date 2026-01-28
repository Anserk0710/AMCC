import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth/guard";
import { prisma } from "@/server/db";

export default async function AppRoot() {
  const user = await requireUser();

  const first = await prisma.membership.findFirst({
    where: { userId: user.id },
    include: { org: true },
    orderBy: { createdAt: "asc" },
  });

  if (!first) redirect("/");
  redirect(`/app/${first.org.slug}/dashboard`);
}
