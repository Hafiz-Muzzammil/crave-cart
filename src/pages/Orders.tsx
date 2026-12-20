import { Link, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { ChevronRight, Loader2, PackageOpen, RotateCcw } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/context/CartContext";
import { LOGIN_PATH } from "@/const";
import { STATUS_META } from "@contracts/shop";
import { formatPrice, formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function Orders() {
  const { isAuthenticated, isLoading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: LOGIN_PATH,
  });
  const { data: orders, isLoading, refetch } = trpc.order.myOrders.useQuery(undefined, {
    enabled: isAuthenticated,
    refetchInterval: 15_000,
  });
  const { addItem, setIsOpen } = useCart();
  const navigate = useNavigate();

  const reorder = (orderItems: { foodId: number; name: string; price: number; image: string | null; quantity: number }[]) => {
    orderItems.forEach((i) =>
      addItem({ foodId: i.foodId, name: i.name, price: i.price, image: i.image ?? "" }, i.quantity),
    );
    toast.success("Items added back to your cart", { icon: "🛒" });
    setIsOpen(true);
  };

  if (authLoading || isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 pb-20 pt-28 sm:px-6">
        <Skeleton className="h-10 w-64" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-3xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Your history</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
            My <span className="text-gradient">Orders</span>
          </h1>
        </div>
        <button
          onClick={() => refetch()}
          className="text-xs font-bold text-muted-foreground hover:text-primary"
        >
          ↻ Refresh
        </button>
      </div>

      {!orders || orders.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-5 text-center">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="grid h-28 w-28 place-items-center rounded-full bg-primary/10"
          >
            <PackageOpen size={48} className="text-primary" />
          </motion.div>
          <h2 className="font-display text-2xl font-bold">No orders yet</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Your delicious history will appear here. Time to place your first order!
          </p>
          <button
            onClick={() => navigate("/menu")}
            className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30"
          >
            Start an order
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order, idx) => {
            const meta = STATUS_META[order.status];
            const isActive = !["delivered", "cancelled"].includes(order.status);
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <Link
                  to={`/orders/${order.id}`}
                  className="group block rounded-3xl border border-border/60 bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-orange-500/8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="grid h-12 w-12 place-items-center rounded-2xl text-2xl"
                        style={{ backgroundColor: `${meta.color}1f` }}
                      >
                        {meta.icon}
                      </span>
                      <div>
                        <p className="font-display text-lg font-bold">
                          Order #{String(order.id).padStart(6, "0")}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    <span
                      className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
                      style={{ backgroundColor: `${meta.color}1f`, color: meta.color }}
                    >
                      {isActive && (
                        <Loader2 size={12} className="animate-spin" />
                      )}
                      {meta.label}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {order.items.slice(0, 4).map((item) => (
                      <img
                        key={item.id}
                        src={item.image ?? ""}
                        alt={item.name}
                        title={`${item.quantity}× ${item.name}`}
                        className="h-11 w-11 rounded-xl border border-border object-cover"
                      />
                    ))}
                    {order.items.length > 4 && (
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-muted text-xs font-bold text-muted-foreground">
                        +{order.items.length - 4}
                      </span>
                    )}
                    <p className="ml-1 line-clamp-1 flex-1 text-xs text-muted-foreground">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(" · ")}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-border pt-4">
                    <span className="font-display text-xl font-bold text-primary">
                      {formatPrice(order.total)}
                    </span>
                    <div className="flex items-center gap-2">
                      {order.status === "delivered" && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            reorder(order.items);
                          }}
                          className="flex items-center gap-1.5 rounded-full border border-primary/40 px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/10"
                        >
                          <RotateCcw size={13} /> Reorder
                        </button>
                      )}
                      <span className="flex items-center gap-1 text-xs font-bold text-muted-foreground transition-colors group-hover:text-primary">
                        {isActive ? "Track live" : "View details"}
                        <ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
