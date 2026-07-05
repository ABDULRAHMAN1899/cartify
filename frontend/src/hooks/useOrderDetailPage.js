import { useParams } from "react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { apiFetch } from "../lib/api.js";
import { useAuth } from "./useAuth.js";

export function useOrderDetailPage() {
  const { id } = useParams();
  const { getToken, user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["order", id],
    queryFn: () => apiFetch(`/api/orders/${id}`, { getToken }),
    enabled: Boolean(id),
  });

  const order = data?.order ?? null;
  const items = data?.items ?? [];
  const paid = order?.status === "paid";
  const isStaff = user?.role === "support" || user?.role === "admin";

  // Order status workflow: staff/admin can advance an order's status.
  const statusMutation = useMutation({
    mutationFn: (status) =>
      apiFetch(`/api/orders/${id}/status`, { getToken, method: "PATCH", body: { status } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return {
    id,
    order,
    items,
    paid,
    isStaff,
    isLoading,
    error,
    statusMutation,
  };
}
