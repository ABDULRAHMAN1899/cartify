import type { Request, Response, NextFunction } from "express";
import z from "zod";
import { db } from "../db";
import { orderItems, orders, products } from "../db/schema";
import { and, eq, inArray } from "drizzle-orm";

const cartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

/**
 * POST /api/checkout — creates an order directly from the cart.
 * The original project delegated this to Polar (hosted checkout + webhook).
 * That's replaced here with a straightforward internal flow: validate the
 * cart against current product prices/availability, then create the order
 * and its line items in a single transaction. The order starts "pending"
 * and moves through the status workflow via PATCH /api/orders/:id/status.
 */
export async function createCheckout(req: Request, res: Response, next: NextFunction) {
  try {
    const currentUser = req.user!;

    const parsed = cartSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid cart", details: parsed.error.flatten() });
      return;
    }

    const ids = parsed.data.items.map((i) => i.productId);

    const prodRows = await db
      .select()
      .from(products)
      .where(and(inArray(products.id, ids), eq(products.active, true)));

    if (prodRows.length !== new Set(ids).size) {
      res.status(400).json({ error: "One or more products are invalid or unavailable" });
      return;
    }

    const byId = new Map(prodRows.map((p) => [p.id, p]));
    let totalCents = 0;
    const lines: { productId: string; quantity: number; unitPriceCents: number }[] = [];

    for (const line of parsed.data.items) {
      const p = byId.get(line.productId)!;
      totalCents += p.priceCents * line.quantity;
      lines.push({ productId: p.id, quantity: line.quantity, unitPriceCents: p.priceCents });
    }

    const order = await db.transaction(async (tx) => {
      const [createdOrder] = await tx
        .insert(orders)
        .values({ userId: currentUser.id, status: "pending", totalCents })
        .returning();

      await tx.insert(orderItems).values(
        lines.map((line) => ({
          orderId: createdOrder.id,
          productId: line.productId,
          quantity: line.quantity,
          unitPriceCents: line.unitPriceCents,
        })),
      );

      return createdOrder;
    });

    res.status(201).json({ order });
  } catch (e) {
    next(e);
  }
}
