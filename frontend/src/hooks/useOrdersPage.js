import { apiFetch } from "../lib/api.js";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./useAuth.js";

function useOrdersPage() {
  const { getToken, isSignedIn, user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ["orders"],
    queryFn: () => apiFetch("/api/orders", { getToken }),
    enabled: isSignedIn,
  });

  const staff = user?.role === "support" || user?.role === "admin";
  const orders = data?.orders ?? [];

  return {
    isLoading,
    error,
    orders,
    staff,
  };
}

export default useOrdersPage;
