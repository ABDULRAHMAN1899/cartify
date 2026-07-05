import { Link, Outlet } from "react-router";
import { OrderDetailSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import { useOrderDetailPage } from "../hooks/useOrderDetailPage";
import { ArrowLeftIcon, TruckIcon } from "lucide-react";
import { formatOrderWhen, formatPrice } from "../utils/format";

const STATUS_BADGE = {
  pending: "badge-warning",
  paid: "badge-info",
  shipped: "badge-primary",
  delivered: "badge-success",
  cancelled: "badge-error",
};

// Mirrors ORDER_STATUS_TRANSITIONS on the backend — kept in sync manually
// since this is a small app without a shared types package.
const NEXT_STATUS = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function OrderDetailPage() {
  const { order, items, isStaff, isLoading, error, statusMutation } = useOrderDetailPage();

  if (isLoading) {
    return <OrderDetailSkeleton />;
  }

  if (error || !order) {
    return (
      <PageError message="Order not found." action={{ to: "/orders", label: "Back to orders" }} />
    );
  }

  const nextOptions = NEXT_STATUS[order.status] ?? [];

  return (
    <div className="space-y-8 text-left">
      <Link
        to="/orders"
        className="btn btn-ghost btn-sm gap-2 px-0 text-base-content/70 hover:text-primary"
      >
        <ArrowLeftIcon className="size-4" aria-hidden />
        Back to orders
      </Link>

      <div className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-lg">
        <div className="bg-linear-to-br from-primary/12 via-base-100 to-base-200/90 px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Order details
              </p>

              <h1 className="mt-1 font-mono text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
                #{order.id.slice(0, 8)}
              </h1>

              <p className="mt-2 text-sm text-base-content/70">
                {formatOrderWhen(order.createdAt, { dateStyle: "full" })}
              </p>
              <p className="mt-2 break-all font-mono text-xs text-base-content/45">{order.id}</p>
            </div>

            <div className="flex flex-col gap-3 border-t border-base-300/80 pt-4 lg:border-t-0 lg:pt-0 lg:text-right">
              <span
                className={`badge badge-lg w-fit capitalize lg:ml-auto ${
                  STATUS_BADGE[order.status] ?? "badge-ghost"
                }`}
              >
                {order.status}
              </span>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-base-content/50">
                  Order total
                </p>
                <p className="text-2xl font-bold tabular-nums text-base-content sm:text-3xl">
                  {formatPrice(order.totalCents, "usd")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {isStaff && nextOptions.length > 0 ? (
          <div className="flex flex-wrap items-center gap-3 border-t border-base-300 bg-base-200/40 px-5 py-4 sm:px-8">
            <span className="flex items-center gap-2 text-sm font-medium text-base-content/80">
              <TruckIcon className="size-4 text-primary" aria-hidden />
              Update status:
            </span>
            {nextOptions.map((status) => (
              <button
                key={status}
                type="button"
                className="btn btn-sm btn-outline capitalize"
                disabled={statusMutation.isPending}
                onClick={() => statusMutation.mutate(status)}
              >
                Mark {status}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <div className="mt-2">
          <Outlet context={{ order, items }} />
        </div>
      </div>
    </div>
  );
}
export default OrderDetailPage;
