import { createContext } from "react";

// Split into its own file (not exported alongside the AuthProvider component)
// so Vite's fast-refresh boundary stays component-only, per
// react-refresh/only-export-components.
export const AuthContext = createContext(null);
