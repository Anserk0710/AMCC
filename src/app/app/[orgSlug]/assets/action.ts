"use server";

import { z } from "zod";
import { AssetStatus } from "@prisma/client";
import { prisma } from "@/server/db";
import { requireOrgAccess, requireAdmin } from "@/server/auth/guard";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

type ActionState =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

const assetSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(80),
  location: z.string().min(2, "Lokasi minimal 2 karakter").max(80),
  serialNumber: z.string().max(64, "Serial number maksimal 64 karakter").optional().or(z.literal("")),
  status: z.nativeEnum(AssetStatus),
  nextServiceDate: z.string().optional().or(z.literal("")),
});

function parseDateOnlyToUTC(dateStr?: string): Date | null {
  const s = (dateStr ?? "").trim();
  if (!s) return null;

  // Input dari <input type="date"> formatnya "YYYY-MM-DD"
  const d = new Date(`${s}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export async function createAssetAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const orgSlug = String(formData.get("orgSlug") ?? "");
  const { org, membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  const parsed = assetSchema.safeParse({
    name: formData.get("name"),
    location: formData.get("location"),
    serialNumber: formData.get("serialNumber") ?? "",
    status: formData.get("status"),
    nextServiceDate: formData.get("nextServiceDate") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Validasi gagal.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const nextServiceDate = parseDateOnlyToUTC(parsed.data.nextServiceDate);
  if (parsed.data.nextServiceDate?.trim() && !nextServiceDate) {
    return { ok: false, message: "Next Service Date tidak valid." };
  }

  const asset = await prisma.asset.create({
    data: {
      orgId: org.id,
      name: parsed.data.name,
      location: parsed.data.location,
      serialNumber: parsed.data.serialNumber || null,
      status: parsed.data.status,
      nextServiceDate,
    },
  });

  revalidatePath(`/app/${orgSlug}/assets`);
  redirect(`/app/${orgSlug}/assets/${asset.id}`);
}

export async function updateAssetAction(
  orgSlug: string,
  assetId: string,
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const { org, membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  const parsed = assetSchema.safeParse({
    name: formData.get("name"),
    location: formData.get("location"),
    serialNumber: formData.get("serialNumber") ?? "",
    status: formData.get("status"),
    nextServiceDate: formData.get("nextServiceDate") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Validasi gagal.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const nextServiceDate = parseDateOnlyToUTC(parsed.data.nextServiceDate);
  if (parsed.data.nextServiceDate?.trim() && !nextServiceDate) {
    return { ok: false, message: "Next Service Date tidak valid." };
  }

  // Pastikan asset milik org ini (anti cross-tenant)
  const existing = await prisma.asset.findFirst({
    where: { id: assetId, orgId: org.id },
    select: { id: true },
  });
  if (!existing) return { ok: false, message: "Asset tidak ditemukan." };

  await prisma.asset.update({
    where: { id: assetId },
    data: {
      name: parsed.data.name,
      location: parsed.data.location,
      serialNumber: parsed.data.serialNumber || null,
      status: parsed.data.status,
      nextServiceDate,
    },
  });

  revalidatePath(`/app/${orgSlug}/assets`);
  redirect(`/app/${orgSlug}/assets/${assetId}`);
}

export async function deleteAssetAction(orgSlug: string, assetId: string): Promise<void> {
  const { org, membership } = await requireOrgAccess(orgSlug);
  requireAdmin(membership.role);

  const result = await prisma.asset.deleteMany({
    where: { id: assetId, orgId: org.id },
  });

  if (result.count === 0) {
    redirect(`/app/${orgSlug}/assets`);
  }

  revalidatePath(`/app/${orgSlug}/assets`);
  redirect(`/app/${orgSlug}/assets`);
}
