import { z } from 'zod';

export const orgSlugSchema = z
    .string()
    .min(3, { message: 'Organization slug must be at least 3 characters long' })
    .max(32, { message: 'Organization slug must be at most 32 characters long' })
    .regex(/^[a-z0-9-]+$/, "Organization slug can only contain lowercase letters, numbers, and hyphens")

export const loginSchema = z.object({
    email: z.string().email({ message: 'Invalid email address' }),
    password: z.string().min(8, { message: 'Password must be at least 8 characters long' }),
});

export type LoginInput = z.infer<typeof loginSchema>;