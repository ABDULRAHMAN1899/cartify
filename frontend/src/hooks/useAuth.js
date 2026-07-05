import { useContext } from "react";
import { AuthContext } from "../context/auth-context.js";

// Named `useAuth` (same as Clerk's hook) so the existing data-fetching hooks
// only need an import-path change, not a rewrite of their call sites.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
