"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/db";
import { createSession } from "@/server/auth/session";

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
});

export async function loginAction(_: unknown, formData: FormData) {
    const parsed = loginSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
    });

    if (!parsed.success) {
        return { ok: false, message: "Email atau Password tidak valid." };
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { ok: false, message: "Email atau Password salah." };

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return { ok: false, message: "Email atau Password salah." };

    await createSession(user.id);

    const memberships = await prisma.membership.findMany({
        where: { userId: user.id },
        include: { org: true },
        orderBy: { createdAt: "asc" },
    });

    if (memberships.length === 0) return { ok: false, message: "Akun belum terdaftar di organisasi." };

    return { ok: true, redirectTo: `/app/${memberships[0].org.slug}/dashboard` };
}