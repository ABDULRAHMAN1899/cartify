import type { NextFunction, Response, Request } from "express";
import { isStaff } from "../lib/roles";
import { db } from "../db";
import { orderItems, orders, products } from "../db/schema";
import { ORDER_STATUS_TRANSITIONS, type OrderStatus } from "../db/schema";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const currentUser = req.user!;

    const rows = isStaff(currentUser.role)
      ? await db.select().from(orders).orderBy(desc(orders.createdAt))
      : await db
          .select()
          .from(orders)
          .where(eq(orders.userId, currentUser.id))
          .orderBy(desc(orders.createdAt));

    const orderIds = rows.map((r) => r.id);
    const previewByOrder = new Map<string, { name: string; slug: string; imageUrl: string | null; quantity: number }[]>();

    if (orderIds.length > 0) {
      const itemRows = await db
        .select({
          orderId: orderItems.orderId,
          quantity: orderItems.quantity,
          name: products.name,
          slug: products.slug,
          imageUrl: products.imageUrl,
        })
        .from(orderItems)
        .innerJoin(products, eq(orderItems.productId, products.id))
        .where(inArray(orderItems.orderId, orderIds))
        .orderBy(asc(orderItems.id));

      for (const row of itemRows) {
        const list = previewByOrder.get(row.orderId) ?? [];
        list.push({ name: row.name, slug: row.slug, imageUrl: row.imageUrl, quantity: row.quantity });
        previewByOrder.set(row.orderId, list);
      }
    }

    const ordersPayload = rows.map((o) => ({
      ...o,
      previewItems: previewByOrder.get(o.id) ?? [],
    }));

    res.json({ orders: ordersPayload });
  } catch (e) {
    next(e);
  }
}

export async function getOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const currentUser = req.user!;

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, req.params.id as string))
      .limit(1);

    if (!order) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const canAccess = order.userId === currentUser.id || isStaff(currentUser.role);
    if (!canAccess) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const items = await db
      .select({
        id: orderItems.id,
        quantity: orderItems.quantity,
        unitPriceCents: orderItems.unitPriceCents,
        product: products,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id));

    res.json({ order, items });
  } catch (e) {
    next(e);
  }
}

const statusUpdateSchema = z.object({
  status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled"]),
});

/**
 * PATCH /api/orders/:id/status — staff/admin only.
 * Enforces the forward-only workflow defined in ORDER_STATUS_TRANSITIONS
 * (pending -> paid -> shipped -> delivered, with cancellation from pending/paid).
 * This replaces the original project's Polar-webhook-driven status updates.
 */
export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const currentUser = req.user!;
    if (!isStaff(currentUser.role)) {
      res.status(403).json({ error: "Only support or admin can update order status" });
      return;
    }

    const parsed = statusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
      return;
    }

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, req.params.id as string))
      .limit(1);

    if (!order) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const currentStatus = order.status as OrderStatus;
    const nextStatus = parsed.data.status;
    const allowed = ORDER_STATUS_TRANSITIONS[currentStatus];

    if (!allowed.includes(nextStatus)) {
      res.status(409).json({
        error: `Cannot move order from "${currentStatus}" to "${nextStatus}". Allowed: ${
          allowed.length ? allowed.join(", ") : "none (terminal status)"
        }`,
      });
      return;
    }

    const [updated] = await db
      .update(orders)
      .set({ status: nextStatus, updatedAt: new Date() })
      .where(eq(orders.id, order.id))
      .returning();

    res.json({ order: updated });
  } catch (e) {
    next(e);
  }
}
