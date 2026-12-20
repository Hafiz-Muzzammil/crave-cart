import { useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from "@contracts/shop";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, setQuantity, removeItem, subtotal, clear } = useCart();
  const navigate = useNavigate();

  const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border/60 px-5 py-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2 font-display text-xl">
              <ShoppingBag size={20} className="text-primary" />
              Your Cart
              {items.length > 0 && (
                <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary">
                  {items.length} item{items.length > 1 ? "s" : ""}
                </span>
              )}
            </SheetTitle>
            <button
              onClick={() => setIsOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-accent"
            >
              <X size={18} />
            </button>
          </div>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="grid h-24 w-24 place-items-center rounded-full bg-primary/10 text-5xl"
            >
              🍽️
            </motion.div>
            <div>
              <h3 className="font-display text-lg font-semibold">Your cart is empty</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Hungry? Add some delicious dishes to get started.
              </p>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/menu");
              }}
              className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:brightness-110"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            {/* Free delivery progress */}
            <div className="border-b border-border/60 px-5 py-3">
              {remaining > 0 ? (
                <p className="text-xs text-muted-foreground">
                  Add <span className="font-bold text-primary">{formatPrice(remaining)}</span> more
                  for <span className="font-semibold">FREE delivery</span> 🎉
                </p>
              ) : (
                <p className="text-xs font-semibold text-green-500">
                  🎉 You've unlocked FREE delivery!
                </p>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-green-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={item.foodId}
                    layout
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mb-3 flex gap-3 rounded-2xl border border-border/60 bg-card p-3"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold leading-snug">{item.name}</h4>
                        <button
                          onClick={() => removeItem(item.foodId)}
                          className="text-muted-foreground transition-colors hover:text-destructive"
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-1.5">
                        <div className="flex items-center gap-2 rounded-full border border-border px-1.5 py-0.5">
                          <button
                            onClick={() => setQuantity(item.foodId, item.quantity - 1)}
                            className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="min-w-4 text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => setQuantity(item.foodId, item.quantity + 1)}
                            className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-primary">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                onClick={clear}
                className="mt-1 text-xs font-medium text-muted-foreground underline-offset-2 hover:text-destructive hover:underline"
              >
                Clear cart
              </button>
            </div>

            {/* Footer */}
            <div className="border-t border-border/60 px-5 py-4">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold">{formatPrice(subtotal)}</span>
              </div>
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-semibold">
                  {subtotal >= FREE_DELIVERY_THRESHOLD ? (
                    <span className="text-green-500">FREE</span>
                  ) : (
                    formatPrice(DELIVERY_FEE)
                  )}
                </span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate("/checkout");
                }}
                className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:shadow-orange-500/50 hover:brightness-110 active:scale-[0.98]"
              >
                Go to Checkout • {formatPrice(subtotal)}
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate("/cart");
                }}
                className="mt-2 w-full rounded-2xl border border-border py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                View Full Cart
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
