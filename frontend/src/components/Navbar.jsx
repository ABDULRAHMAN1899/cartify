import { Link, useNavigate } from "react-router";

import {
  LogInIcon,
  LogOutIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  StoreIcon,
} from "lucide-react";
import { useCart } from "../store/cart";
import { useAuth } from "../hooks/useAuth.js";

const Navbar = () => {
  const { isSignedIn, user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role;
  const cartCount = useCart((s) => s.items.reduce((n, line) => n + line.quantity, 0));

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100/95 shadow-sm backdrop-blur-md">
      <div className="navbar mx-auto min-h-14 max-w-7xl px-4 py-2.5 md:px-6 md:py-3">
        <div className="flex-1">
          <Link
            to="/"
            className="btn btn-ghost gap-2 px-2 font-mono text-lg font-semibold uppercase tracking-wide md:text-xl"
          >
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/15 p-1 text-primary">
              <StoreIcon className="size-8" aria-hidden />
            </span>
            <span className="leading-none">Cartify</span>
          </Link>
        </div>

        <nav className="flex items-center gap-1 md:gap-1.5">
          <Link to="/" className="btn btn-ghost gap-2 font-medium">
            <ShoppingBagIcon className="size-6 opacity-90" aria-hidden />
            <span className="hidden sm:inline">Shop</span>
          </Link>

          {isSignedIn ? (
            <>
              <Link to="/orders" className="btn btn-ghost gap-2 font-medium">
                <PackageIcon className="size-6 opacity-90" aria-hidden />
                <span className="hidden sm:inline">Orders</span>
              </Link>

              {role === "admin" ? (
                <Link to="/admin" className="btn btn-ghost gap-2 font-medium text-secondary">
                  <SettingsIcon className="size-6" aria-hidden />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              ) : null}
            </>
          ) : null}

          <Link
            to="/cart"
            className="btn btn-ghost gap-2 font-medium indicator"
            aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : "Cart"}
          >
            {cartCount > 0 ? (
              <span className="indicator-item badge badge-sm badge-primary min-w-2 px-1.5 font-sans text-xs tabular-nums">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            ) : null}
            <ShoppingCartIcon className="size-6 opacity-90" aria-hidden />
            <span className="hidden sm:inline">Cart</span>
          </Link>

          {!isSignedIn ? (
            <Link to="/login" className="btn btn-primary btn-sm gap-1.5 px-3 shadow-md">
              <LogInIcon className="size-4 drop-shadow-sm" aria-hidden />
              Sign in
            </Link>
          ) : (
            <div className="flex items-center gap-2 border-l border-base-300 pl-3">
              <span className="hidden text-sm font-medium text-base-content/80 sm:inline">
                {user?.displayName || user?.email}
              </span>
              {role === "support" || role === "admin" ? (
                <span className="badge badge-primary badge-sm hidden capitalize md:inline-flex">
                  {role}
                </span>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-ghost btn-sm gap-1.5"
                aria-label="Sign out"
              >
                <LogOutIcon className="size-4" aria-hidden />
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
