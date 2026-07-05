import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../lib/auth";
import { getUserById } from "../lib/users";
import { isAdmin } from "../lib/roles";
import type { UserRole } from "../db/schema";

// Augment Express's Request type with the authenticated user.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { id: string; role: UserRole; email: string; displayName: string | null };
    }
  }
}

/** Reads the Bearer token, verifies it, and loads the local user onto req.user. */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;

    if (!token) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const payload = verifyToken(token);
    const user = await getUserById(payload.sub);

    if (!user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    req.user = {
      id: user.id,
      role: user.role,
      email: user.email,
      displayName: user.displayName,
    };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (!isAdmin(req.user.role)) {
    res.status(403).json({ error: "Admin only" });
    return;
  }
  next();
}
