import { useCart } from "../store/cart";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "./useAuth.js";

export default function useCartPage() {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const removeItem = useCart((s) => s.removeItem);
  const clearCart = useCart((s) => s.clear);

  const {
    data,
    isLoading: productsLoading,
    isError: productsError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: () => apiFetch("/api/products"),
    enabled: items.length > 0,
  });

  const products = data?.products ?? [];
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = items.map((line) => ({
    line,
    product: byId.get(line.productId) ?? null,
  }));

  const subtotal = lines.reduce((sum, { line, product: p }) => {
    if (!p) return sum;
    return sum + p.priceCents * line.quantity;
  }, 0);

  // Checkout now creates the order directly (no external payment redirect —
  // the original project's Polar hosted-checkout flow was removed). The
  // order starts "pending" and staff move it forward via the status workflow.
  async function checkout() {
    setCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const body = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      };

      const res = await apiFetch("/api/checkout", { getToken, method: "POST", body });

      clearCart();
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      navigate(`/orders/${res.order.id}`);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setCheckoutLoading(false);
    }
  }

  return {
    items,
    setQty,
    removeItem,
    productsLoading,
    productsError,
    lines,
    subtotal,
    checkout,
    checkoutLoading,
    checkoutError,
  };
}
