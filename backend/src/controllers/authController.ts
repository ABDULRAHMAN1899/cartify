import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { db } from "../db";
import { users } from "../db/schema";
import { getUserByEmail } from "../lib/users";
import { hashPassword, verifyPassword, signToken } from "../lib/auth";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().min(1).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function toPublicUser(u: { id: string; email: string; displayName: string | null; role: string }) {
  return { id: u.id, email: u.email, displayName: u.displayName, role: u.role };
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
      return;
    }

    const existing = await getUserByEmail(parsed.data.email);
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const [user] = await db
      .insert(users)
      .values({
        email: parsed.data.email,
        passwordHash,
        displayName: parsed.data.displayName ?? null,
        role: "customer",
      })
      .returning();

    const token = signToken({ sub: user.id, role: user.role });

    res.status(201).json({ token, user: toPublicUser(user) });
  } catch (e) {
    next(e);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
      return;
    }

    const user = await getUserByEmail(parsed.data.email);
    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = signToken({ sub: user.id, role: user.role });

    res.json({ token, user: toPublicUser(user) });
  } catch (e) {
    next(e);
  }
}

export async function me(req: Request, res: Response) {
  // requireAuth middleware guarantees req.user is set before this runs
  res.json({ user: req.user });
}
