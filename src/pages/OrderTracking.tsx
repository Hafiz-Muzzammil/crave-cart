import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bike,
  Check,
  ChefHat,
  ClipboardList,
  Home,
  Loader2,
  MapPin,
  Phone,
  Receipt,
  XCircle,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { LOGIN_PATH } from "@/const";
import { ORDER_FLOW, PAYMENT_METHODS, STATUS_META } from "@contracts/shop";
import { formatPrice, formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const STEP_ICONS = [ClipboardList, ChefHat, Bike, Home];

function TrackingTimeline({ status }: { status: string }) {
  const currentIdx = ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]);
  const cancelled = status === "cancelled";

  if (cancelled) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <XCircle size={44} className="text-destructive" />
        <h3 className="font-display text-xl font-bold text-destructive">Order Cancelled</h3>
        <p className="text-sm text-muted-foreground">
          This order was cancelled. Any payment will be refunded within 3–5 business days.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8">
      <div className="relative flex items-start justify-between">
        {/* Progress line */}
        <div className="absolute left-[13%] right-[13%] top-7 h-1.5 -translate-y-1/2 rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 via-orange-400 to-green-500"
            initial={{ width: "0%" }}
            animate={{ width: `${(currentIdx / (ORDER_FLOW.length - 1)) * 100}%` }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        </div>

        {ORDER_FLOW.map((step, i) => {
          const meta = STATUS_META[step];
          const Icon = STEP_ICONS[i];
          const done = i < currentIdx;
          const current = i === currentIdx;
          return (
            <div key={step} className="relative z-10 flex w-1/4 flex-col items-center gap-2">
              <motion.div
                initial={false}
                animate={{
                  scale: current ? [1, 1.12, 1] : 1,
                }}
                transition={current ? { duration: 1.6, repeat: Infinity } : {}}
                className={cn(
                  "grid h-14 w-14 place-items-center rounded-2xl border-2 transition-all duration-500",
                  done
                    ? "border-green-500 bg-green-500 text-white shadow-lg shadow-green-500/30"
                    : current
                      ? "border-primary bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/40"
                      : "border-border bg-card text-muted-foreground/50",
                )}
              >
                {done ? <Check size={22} strokeWidth={3} /> : <Icon size={22} />}
              </motion.div>
              <div className="text-center">
                <p
                  className={cn(
                    "text-[11px] font-bold sm:text-xs",
                    current ? "text-primary" : done ? "text-green-500" : "text-muted-foreground/60",
                  )}
                >
                  {meta.label}
                </p>
                {current && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-0.5 hidden text-[10px] text-muted-foreground sm:block"
                  >
                    {meta.description}
                  </motion.p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Rider strip when out for delivery */}
      <AnimatePresence>
        {status === "out_for_delivery" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 overflow-hidden"
          >
            <div className="relative rounded-2xl bg-gradient-to-r from-sky-500/10 via-sky-500/5 to-green-500/10 p-4">
              <motion.div
                animate={{ x: ["0%", "78%"] }}
                transition={{ duration: 3.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                className="inline-block text-3xl"
              >
                🚴
              </motion.div>
              <p className="mt-1 text-xs font-semibold text-sky-400">
                Your rider is speeding through the streets…
              </p>
            </div>
          </motion.div>
        )}
        {status === "delivered" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 rounded-2xl bg-green-500/10 p-4 text-center"
          >
            <p className="text-sm font-bold text-green-500">
              🎉 Delivered! Enjoy every bite — and don't forget to rate your dishes.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);
  const { isAuthenticated, isLoading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: LOGIN_PATH,
  });
  const { data: order, isLoading } = trpc.order.byId.useQuery(
    { id: orderId },
    { enabled: isAuthenticated, refetchInterval: 4000 },
  );
  const utils = trpc.useUtils();
  const navigate = useNavigate();
  const [cancelling, setCancelling] = useState(false);

  const cancel = trpc.order.cancel.useMutation({
    onSuccess: () => {
      utils.order.byId.invalidate({ id: orderId });
      utils.order.myOrders.invalidate();
      toast.success("Order cancelled");
    },
    onError: (e) => toast.error(e.message),
  });

  if (authLoading || isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 pb-20 pt-28 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-40 text-center">
        <span className="text-6xl">📦</span>
        <h2 className="font-display text-2xl font-bold">Order not found</h2>
        <Link to="/orders" className="font-bold text-primary hover:underline">
          ← Back to my orders
        </Link>
      </div>
    );
  }

  const meta = STATUS_META[order.status];
  const paymentLabel = PAYMENT_METHODS.find((p) => p.id === order.paymentMethod)?.label;
  const canCancel = order.status === "placed" || order.status === "preparing";

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-24 sm:px-6">
      <button
        onClick={() => navigate("/orders")}
        className="group flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
        All orders
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Order <span className="text-gradient">#{String(order.id).padStart(6, "0")}</span>
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Placed {formatDate(order.createdAt)} ·{" "}
            <span className="font-bold" style={{ color: meta.color }}>
              {meta.icon} {meta.label}
            </span>
          </p>
        </div>
        {!["delivered", "cancelled"].includes(order.status) && (
          <span className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-bold text-primary">
            <Loader2 size={13} className="animate-spin" />
            Updating live
          </span>
        )}
      </div>

      <div className="mt-6">
        <TrackingTimeline status={order.status} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        {/* Items */}
        <div className="rounded-3xl border border-border/60 bg-card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <Receipt size={18} className="text-primary" />
            Order Items
          </h2>
          <div className="mt-4 space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.image ?? ""}
                  alt={item.name}
                  className="h-14 w-14 rounded-2xl border border-border object-cover"
                />
                <div className="flex-1">
                  <p className="text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatPrice(item.price)} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-primary">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2 border-t border-dashed border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span>{order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Taxes</span>
              <span>{formatPrice(order.tax)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-500">
                <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
                <span>−{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-dashed border-border pt-2.5">
              <span className="font-display font-bold">Total paid</span>
              <span className="font-display text-lg font-bold text-primary">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>

        {/* Delivery info */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-border/60 bg-card p-6">
            <h2 className="font-display text-lg font-bold">Delivery Details</h2>
            <div className="mt-4 space-y-3.5 text-sm">
              <div className="flex gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="font-bold">{order.customerName}</p>
                  <p className="mt-0.5 leading-relaxed text-muted-foreground">{order.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={16} className="shrink-0 text-primary" />
                <span className="text-muted-foreground">{order.phone}</span>
              </div>
              {order.instructions && (
                <div className="rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
                  📝 "{order.instructions}"
                </div>
              )}
              <div className="flex items-center justify-between border-t border-dashed border-border pt-3">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-bold">
                  {paymentLabel} ·{" "}
                  <span className={order.paymentStatus === "paid" ? "text-green-500" : "text-amber-500"}>
                    {order.paymentStatus === "paid" ? "Paid" : "Pay on delivery"}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {canCancel && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button className="w-full rounded-2xl border-2 border-destructive/40 py-3 text-sm font-bold text-destructive transition-colors hover:bg-destructive/10">
                  Cancel this order
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel order #{String(order.id).padStart(6, "0")}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This can't be undone. If you paid online, the refund will be processed within
                    3–5 business days.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep my order</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      setCancelling(true);
                      cancel.mutate({ id: orderId });
                    }}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {cancelling ? "Cancelling…" : "Yes, cancel it"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </div>
  );
}
