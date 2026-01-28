import { cookies } from "next/headers";
import crypto from "node:crypto";
import { prisma } from "@/server/db";
import { SESSION_COOKIE_NAME, SESSION_TTL_DAYS } from "@/server/auth/constants";

function sha256(input: string) {
    return crypto.createHash("sha256").update(input).digest("hex");
}

export function createSessionToken(): string {
    return crypto.randomBytes(32).toString("base64url");
}

export async function createSession(userId: string) {
    const token = createSessionToken();
    const tokenHash = sha256(token);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + SESSION_TTL_DAYS);

    await prisma.session.create({
        data: { userId, tokenHash, expiresAt },
    });

    (await cookies()).set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: expiresAt,
    });

    return { token, expiresAt };
}

export async function getSessionUser() {
    const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const tokenHash = sha256(token);

    const session = await prisma.session.findUnique({
        where: { tokenHash },
        include: { user: true },
    });

    if (!session) return null;

    // expired session
    if (session.expiresAt.getTime() < Date.now()) {
        await prisma.session.delete({ where: { tokenHash } }).catch(() => {});
        (await cookies()).delete(SESSION_COOKIE_NAME);
        return null;
    }

    return session.user;
}

export async function destroySession() {
    const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
        (await cookies()).delete(SESSION_COOKIE_NAME);
        return;
    }
    const tokenHash = sha256(token);
    await prisma.session.delete({ where: { tokenHash } }).catch(() => {});
    (await cookies()).delete(SESSION_COOKIE_NAME);
}