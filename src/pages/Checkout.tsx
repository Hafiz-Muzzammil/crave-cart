import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgePercent,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Ticket,
  User,
  XCircle,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/hooks/useAuth";
import { LOGIN_PATH } from "@/const";
import { formatPrice } from "@/lib/format";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, PAYMENT_METHODS, TAX_RATE, money } from "@contracts/shop";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type PaymentMethod = (typeof PAYMENT_METHODS)[number]["id"];

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: LOGIN_PATH,
  });
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("card");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user?.name) setCustomerName(user.name);
  }, [user]);

  // Coupon validation (only when applied)
  const { data: couponResult, isFetching: couponChecking } = trpc.coupon.validate.useQuery(
    { code: appliedCoupon!, subtotal },
    { enabled: !!appliedCoupon && isAuthenticated, retry: false },
  );

  const discount = couponResult?.valid ? couponResult.discount : 0;
  const freeDelivery =
    subtotal >= FREE_DELIVERY_THRESHOLD || (couponResult?.valid && couponResult.freeDelivery);
  const deliveryFee = subtotal === 0 || freeDelivery ? 0 : DELIVERY_FEE;
  const tax = money(subtotal * TAX_RATE);
  const total = money(Math.max(0, subtotal + deliveryFee + tax - discount));

  const createOrder = trpc.order.create.useMutation();

  const valid = useMemo(
    () =>
      customerName.trim().length >= 2 &&
      phone.trim().length >= 7 &&
      address.trim().length >= 10 &&
      items.length > 0,
    [customerName, phone, address, items],
  );

  const placeOrder = async () => {
    if (!valid || processing) return;
    setProcessing(true);
    // Simulate payment processing for non-COD methods
    if (payment !== "cod") {
      await new Promise((r) => setTimeout(r, 1600));
    }
    createOrder.mutate(
      {
        items: items.map((i) => ({ foodId: i.foodId, quantity: i.quantity })),
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        instructions: instructions.trim() || undefined,
        paymentMethod: payment,
        couponCode: appliedCoupon ?? undefined,
      },
      {
        onSuccess: (res) => {
          clear();
          navigate(`/order-success/${res.orderId}`);
        },
        onError: (err) => {
          setProcessing(false);
          toast.error(err.message || "Could not place order. Please try again.");
        },
      },
    );
  };

  if (authLoading) {
    return (
      <div className="grid min-h-[60vh] place-items-center pt-20">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 pb-24 pt-40 text-center">
        <span className="text-6xl">🧾</span>
        <h1 className="font-display text-3xl font-bold">Nothing to check out</h1>
        <p className="text-sm text-muted-foreground">Your cart is empty — add some dishes first.</p>
        <button
          onClick={() => navigate("/menu")}
          className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      <button
        onClick={() => navigate("/cart")}
        className="group flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
        Back to cart
      </button>

      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight">
        Secure <span className="text-gradient">Checkout</span>
      </h1>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck size={13} className="text-green-500" />
        Your details are encrypted and safe with us
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Left: forms */}
        <div className="space-y-6">
          {/* Delivery details */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-border/60 bg-card p-6"
          >
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/12 text-sm font-bold text-primary">1</span>
              Delivery Details
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <User size={12} /> Full name
                </span>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition-colors focus:border-primary/60"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <Phone size={12} /> Phone number
                </span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 000 1234"
                  className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition-colors focus:border-primary/60"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <MapPin size={12} /> Delivery address
                </span>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Apt 4B, 88 Flavor Street, Foodie District, NY 10001"
                  rows={2}
                  className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary/60"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-muted-foreground">
                  Delivery instructions (optional)
                </span>
                <input
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. Leave at door, ring the bell twice"
                  className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition-colors focus:border-primary/60"
                />
              </label>
            </div>
          </motion.section>

          {/* Payment method */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-3xl border border-border/60 bg-card p-6"
          >
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/12 text-sm font-bold text-primary">2</span>
              Payment Method
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPayment(m.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all",
                    payment === m.id
                      ? "border-primary bg-primary/8 shadow-md shadow-orange-500/10"
                      : "border-border hover:border-primary/40",
                  )}
                >
                  <span className="text-2xl">{m.icon}</span>
                  <span className="flex-1 text-sm font-bold">{m.label}</span>
                  <span
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-full border-2 transition-all",
                      payment === m.id ? "border-primary bg-primary" : "border-muted-foreground/40",
                    )}
                  >
                    {payment === m.id && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                </button>
              ))}
            </div>

            {payment === "card" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 grid gap-3 overflow-hidden rounded-2xl border border-dashed border-border bg-background/50 p-4 sm:grid-cols-2"
              >
                <input
                  placeholder="Card number  ••••  ••••  ••••  4242"
                  className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60 sm:col-span-2"
                />
                <input
                  placeholder="MM / YY"
                  className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60"
                />
                <input
                  placeholder="CVV"
                  type="password"
                  maxLength={4}
                  className="h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60"
                />
                <p className="text-[11px] text-muted-foreground sm:col-span-2">
                  🔒 Demo checkout — no real payment is processed.
                </p>
              </motion.div>
            )}
            {payment === "upi" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 overflow-hidden rounded-2xl border border-dashed border-border bg-background/50 p-4"
              >
                <input
                  placeholder="yourname@upi"
                  className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60"
                />
                <p className="mt-2 text-[11px] text-muted-foreground">
                  🔒 Demo checkout — no real payment is processed.
                </p>
              </motion.div>
            )}
          </motion.section>
        </div>

        {/* Right: summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="rounded-3xl border border-border/60 bg-card p-6"
          >
            <h2 className="font-display text-xl font-bold">Order Summary</h2>

            <div className="no-scrollbar mt-4 max-h-56 space-y-3 overflow-y-auto pr-1">
              {items.map((i) => (
                <div key={i.foodId} className="flex items-center gap-3">
                  <img src={i.image} alt={i.name} className="h-11 w-11 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="text-[13px] font-semibold leading-tight">{i.name}</p>
                    <p className="text-[11px] text-muted-foreground">× {i.quantity}</p>
                  </div>
                  <span className="text-[13px] font-bold">{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="mt-5">
              {appliedCoupon && couponResult?.valid ? (
                <div className="flex items-center justify-between rounded-2xl border border-green-500/40 bg-green-500/10 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={17} className="text-green-500" />
                    <div>
                      <p className="text-sm font-bold text-green-500">{appliedCoupon}</p>
                      <p className="text-[11px] text-green-500/80">{couponResult.message}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput("");
                    }}
                    className="text-green-500/70 hover:text-green-500"
                    aria-label="Remove coupon"
                  >
                    <XCircle size={17} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-background px-3.5">
                    <Ticket size={15} className="text-muted-foreground" />
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code"
                      className="h-11 flex-1 bg-transparent text-sm font-bold uppercase outline-none placeholder:font-normal placeholder:normal-case"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!couponInput.trim()) return;
                      setAppliedCoupon(couponInput.trim());
                    }}
                    disabled={couponChecking || !couponInput.trim()}
                    className="rounded-xl border border-primary/50 px-4 text-xs font-bold text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
                  >
                    {couponChecking ? "…" : "Apply"}
                  </button>
                </div>
              )}
              {appliedCoupon && couponResult && !couponResult.valid && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-destructive">
                  <XCircle size={13} /> {couponResult.message}
                </p>
              )}
              {!appliedCoupon && (
                <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <BadgePercent size={12} className="text-primary" />
                  Try WELCOME20 · CRAVE10 · FREEDEL · FLAT5
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="mt-5 space-y-2.5 border-t border-dashed border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery fee</span>
                <span className="font-semibold">
                  {deliveryFee === 0 ? <span className="text-green-500">FREE</span> : formatPrice(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Taxes (8%)</span>
                <span className="font-semibold">{formatPrice(tax)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-500">
                  <span>Coupon discount</span>
                  <span className="font-semibold">−{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-dashed border-border pt-3">
                <span className="font-display text-lg font-bold">Total</span>
                <span className="font-display text-2xl font-bold text-primary">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              onClick={placeOrder}
              disabled={!valid || processing || createOrder.isPending}
              className={cn(
                "mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-white transition-all active:scale-[0.98]",
                valid
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:brightness-110"
                  : "cursor-not-allowed bg-muted text-muted-foreground shadow-none",
              )}
            >
              {processing || createOrder.isPending ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  {payment === "cod" ? "Placing order…" : "Processing payment…"}
                </>
              ) : (
                <>Pay {formatPrice(total)} · Place Order</>
              )}
            </button>
            {!valid && (
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                Fill in your name, phone and full address to continue
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
