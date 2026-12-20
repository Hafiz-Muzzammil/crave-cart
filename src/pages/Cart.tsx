import { Link, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, TAX_RATE } from "@contracts/shop";

export default function Cart() {
  const { items, setQuantity, removeItem, subtotal, clear } = useCart();
  const navigate = useNavigate();

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + deliveryFee + tax;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 px-4 pb-24 pt-40 text-center">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="grid h-28 w-28 place-items-center rounded-full bg-primary/10 text-6xl"
        >
          🛒
        </motion.div>
        <h1 className="font-display text-3xl font-bold">Your cart is craving food</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Looks like you haven't added anything yet. Let's fix that immediately.
        </p>
        <Link
          to="/menu"
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:brightness-110"
        >
          Explore the menu <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      <button
        onClick={() => navigate("/menu")}
        className="group flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
        Continue shopping
      </button>

      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight">
        Your <span className="text-gradient">Cart</span>
        <span className="ml-3 rounded-full bg-primary/12 px-3 py-1 align-middle text-sm font-bold text-primary">
          {items.length} item{items.length > 1 ? "s" : ""}
        </span>
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Items */}
        <div>
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.foodId}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}
                className="mb-4 flex gap-4 rounded-3xl border border-border/60 bg-card p-4"
              >
                <Link to={`/food/${item.foodId}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-24 rounded-2xl object-cover transition-transform hover:scale-105 sm:h-28 sm:w-28"
                  />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/food/${item.foodId}`}
                        className="font-display text-lg font-bold leading-snug hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {formatPrice(item.price)} each
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.foodId)}
                      className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center gap-1 rounded-full border border-border px-2 py-1">
                      <button
                        onClick={() => setQuantity(item.foodId, item.quantity - 1)}
                        className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-7 text-center font-bold">{item.quantity}</span>
                      <button
                        onClick={() => setQuantity(item.foodId, item.quantity + 1)}
                        className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="font-display text-xl font-bold text-primary">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <button
            onClick={clear}
            className="text-xs font-semibold text-muted-foreground underline-offset-2 hover:text-destructive hover:underline"
          >
            Clear entire cart
          </button>
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-border/60 bg-card p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <ShoppingBag size={19} className="text-primary" />
              Order Summary
            </h2>
            <div className="mt-5 space-y-3 text-sm">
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
              {subtotal < FREE_DELIVERY_THRESHOLD && (
                <p className="rounded-xl bg-primary/8 px-3 py-2 text-xs text-primary">
                  Add {formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery 🎉
                </p>
              )}
              <div className="border-t border-dashed border-border pt-3">
                <div className="flex justify-between">
                  <span className="font-display text-lg font-bold">Total</span>
                  <span className="font-display text-2xl font-bold text-primary">
                    {formatPrice(total)}
                  </span>
                </div>
                <p className="mt-1 text-right text-[11px] text-muted-foreground">
                  Coupons can be applied at checkout
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/checkout")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 py-4 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:shadow-orange-500/50 hover:brightness-110 active:scale-[0.98]"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
