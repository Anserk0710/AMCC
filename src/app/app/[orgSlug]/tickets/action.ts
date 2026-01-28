"use server";

import { z } from "zod";
import { TicketPriority, TicketStatus } from "@prisma/client";
import { prisma } from "@/server/db";
import { requireOrgAccess, requireAdmin } from "@/server/auth/guard";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

type ActionState =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

const ticketSchema = z.object({
  title: z.string().min(3, "Title minimal 3 karakter").max(120),
  description: z.string().min(5, "Description minimal 5 karakter").max(5000),
  priority: z.nativeEnum(TicketPriority),
  assetId: z.string().optional().or(z.literal("")),
});

function allowedNextStatuses(current: TicketStatus): TicketStatus[] {
  switch (current) {
    case TicketStatus.OPEN:
      return [TicketStatus.ASSIGNED];
    case TicketStatus.ASSIGNED:
      return [TicketStatus.IN_PROGRESS];
    case TicketStatus.IN_PROGRESS:
      return [TicketStatus.RESOLVED];
    case TicketStatus.RESOLVED:
      return [TicketStatus.CLOSED];
    case TicketStatus.CLOSED:
      return [];
    default:
      return [];
  }
}

export async function createTicketAction(
  orgSlug: string,
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const { org, user } = await requireOrgAccess(orgSlug);

  const parsed = ticketSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    priority: formData.get("priority"),
    assetId: formData.get("assetId") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: "Validasi gagal.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  // assetId optional, tapi harus milik org yang sama jika diisi
  let assetId: string | null = null;
  if (parsed.data.assetId && parsed.data.assetId !== "") {
    const asset = await prisma.asset.findFirst({
      where: { id: parsed.data.assetId, orgId: org.id },
      select: { id: true },
    });
    if (!asset) return { ok: false, message: "Asset tidak valid untuk organisasi ini." };
    assetId = asset.id;
  }

  const ticket = await prisma.ticket.create({
    data: {
      orgId: org.id,
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      status: TicketStatus.OPEN,
      assetId,
      createByUserId: user.id,
    },
  });

  revalidatePath(`/app/${orgSlug}/tickets`);
  redirect(`/app/${orgSlug}/tickets/${ticket.id}`);
}

export async function updateTicketAction(
  orgSlug: string,
  ticketId: string,
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const { org, membership } = await requireOrgAccess(orgSlug);
  // Editing title/desc/priority dianggap admin-only untuk MVP agar rapi
  requireAdmin(membership.role);

  const parsed = ticketSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    priority: formData.get("priority"),
    assetId: formData.get("assetId") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: "Validasi gagal.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const existing = await prisma.ticket.findFirst({
    where: { id: ticketId, orgId: org.id },
    select: { id: true },
  });
  if (!existing) return { ok: false, message: "Ticket tidak ditemukan." };

  let assetId: string | null = null;
  if (parsed.data.assetId && parsed.data.assetId !== "") {
    const asset = await prisma.asset.findFirst({
      where: { id: parsed.data.assetId, orgId: org.id },
      select: { id: true },
    });
    if (!asset) return { ok: false, message: "Asset tidak valid untuk organisasi ini." };
    assetId = asset.id;
  }

  await prisma.ticket.update({
    where: { id: ticketId },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      assetId,
    },
  });

  revalidatePath(`/app/${orgSlug}/tickets`);
  redirect(`/app/${orgSlug}/tickets/${ticketId}`);
}

export async function changeTicketStatusAction(orgSlug: string, ticketId: string, formData: FormData) {
  const { org } = await requireOrgAccess(orgSlug);

  const next = z.nativeEnum(TicketStatus).safeParse(formData.get("status"));
  if (!next.success) return;

  const ticket = await prisma.ticket.findFirst({
    where: { id: ticketId, orgId: org.id },
    select: { id: true, status: true },
  });
  if (!ticket) return;

  const allowed = allowedNextStatuses(ticket.status);
  if (!allowed.includes(next.data)) return; // invalid transition

  await prisma.ticket.update({
    where: { id: ticketId },
    data: { status: next.data },
  });

  revalidatePath(`/app/${orgSlug}/tickets`);
  revalidatePath(`/app/${orgSlug}/tickets/${ticketId}`);
}

export async function assignTicketAction(orgSlug: string, ticketId: string, formData: FormData) {
  const { org, user, membership } = await requireOrgAccess(orgSlug);

  const assigneeUserId = z.string().optional().safeParse(formData.get("assigneeUserId"));
  if (!assigneeUserId.success) return;

  // ADMIN bisa assign siapa pun (anggota org).
  // TECHNICIAN hanya boleh assign ke dirinya sendiri (atau kosongkan).
  const targetId = (assigneeUserId.data ?? "").trim();

  if (membership.role !== "ADMIN") {
    if (targetId !== "" && targetId !== user.id) return;
  }

  if (targetId !== "") {
    const member = await prisma.membership.findFirst({
      where: { orgId: org.id, userId: targetId },
      select: { userId: true },
    });
    if (!member) return;
  }

  // Pastikan ticket milik org ini
  const ticket = await prisma.ticket.findFirst({
    where: { id: ticketId, orgId: org.id },
    select: { id: true, status: true },
  });
  if (!ticket) return;

  await prisma.ticket.update({
    where: { id: ticketId },
    data: {
      assigneeUserId: targetId === "" ? null : targetId,
      // Optional: jika di-assign dari OPEN, naikkan ke ASSIGNED
      status: ticket.status === TicketStatus.OPEN ? TicketStatus.ASSIGNED : ticket.status,
    },
  });

  revalidatePath(`/app/${orgSlug}/tickets`);
  revalidatePath(`/app/${orgSlug}/tickets/${ticketId}`);
}

export async function deleteTicketAction(orgSlug: string, ticketId: string) {
  const { org, membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  await prisma.ticket.deleteMany({ where: { id: ticketId, orgId: org.id } });
  revalidatePath(`/app/${orgSlug}/tickets`);
  redirect(`/app/${orgSlug}/tickets`);
}
