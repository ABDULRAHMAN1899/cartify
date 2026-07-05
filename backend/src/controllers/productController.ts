import type { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { products } from "../db/schema";
import { and, asc, count, desc, eq, ilike, or, SQL } from "drizzle-orm";

const MAX_PAGE_SIZE = 50;
const DEFAULT_PAGE_SIZE = 12;

/**
 * GET /api/products?category=&q=&page=&pageSize=&sort=price_asc|price_desc|newest
 *
 * Pagination + search were added on top of the original catalog listing:
 * the base project only supported a category filter.
 */
export async function listProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const cat = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const sort = typeof req.query.sort === "string" ? req.query.sort : "newest";

    const page = Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1);
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Number.parseInt(String(req.query.pageSize ?? String(DEFAULT_PAGE_SIZE)), 10) || DEFAULT_PAGE_SIZE),
    );

    const filters: SQL[] = [eq(products.active, true)];
    if (cat) filters.push(eq(products.category, cat));
    if (q) {
      const term = `%${q}%`;
      const searchClause = or(ilike(products.name, term), ilike(products.description, term));
      if (searchClause) filters.push(searchClause);
    }

    const whereClause = and(...filters);

    const orderBy =
      sort === "price_asc"
        ? asc(products.priceCents)
        : sort === "price_desc"
          ? desc(products.priceCents)
          : desc(products.createdAt);

    const [rows, [{ total }]] = await Promise.all([
      db
        .select()
        .from(products)
        .where(whereClause)
        .orderBy(orderBy)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db.select({ total: count() }).from(products).where(whereClause),
    ]);

    res.json({
      products: rows,
      pagination: {
        page,
        pageSize,
        total: Number(total),
        totalPages: Math.max(1, Math.ceil(Number(total) / pageSize)),
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db
      .select({ category: products.category })
      .from(products)
      .where(eq(products.active, true));

    const categories = [...new Set(rows.map((r) => r.category))].sort((a, b) => a.localeCompare(b));

    res.json({ categories });
  } catch (e) {
    next(e);
  }
}

export async function getProductBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const [row] = await db
      .select()
      .from(products)
      .where(eq(products.slug, req.params.slug as string))
      .limit(1);

    if (!row || !row.active) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    res.json({ product: row });
  } catch (e) {
    next(e);
  }
}
