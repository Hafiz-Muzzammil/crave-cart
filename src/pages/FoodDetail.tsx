import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Flame,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Timer,
  Trash2,
  Zap,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/hooks/useAuth";
import { FoodCard } from "@/components/FoodCard";
import { FavoriteButton } from "@/components/FavoriteButton";
import { RatingStars, InteractiveStars } from "@/components/RatingStars";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDate } from "@/lib/format";
import { toast } from "sonner";

function ReviewSection({ foodId }: { foodId: number }) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const utils = trpc.useUtils();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);

  const { data: mine } = trpc.review.mine.useQuery({ foodId }, { enabled: isAuthenticated });

  const upsert = trpc.review.upsert.useMutation({
    onSuccess: () => {
      utils.menu.foodById.invalidate({ id: foodId });
      utils.menu.foods.invalidate();
      utils.review.mine.invalidate({ foodId });
      setEditing(false);
      toast.success("Review saved! Thanks for sharing ⭐");
    },
  });

  const del = trpc.review.delete.useMutation({
    onSuccess: () => {
      utils.menu.foodById.invalidate({ id: foodId });
      utils.menu.foods.invalidate();
      utils.review.mine.invalidate({ foodId });
      toast.success("Review deleted");
    },
  });

  const startEdit = () => {
    setRating(mine?.rating ?? 5);
    setComment(mine?.comment ?? "");
    setEditing(true);
  };

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center">
        <p className="text-sm text-muted-foreground">
          <button onClick={() => navigate("/login")} className="font-bold text-primary hover:underline">
            Sign in
          </button>{" "}
          to rate and review this dish
        </p>
      </div>
    );
  }

  if (mine && !editing) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Your review</p>
            <div className="mt-2 flex items-center gap-2">
              <RatingStars rating={mine.rating} size={16} />
              <span className="text-sm font-bold">{mine.rating}/5</span>
            </div>
            {mine.comment && <p className="mt-2 text-sm text-foreground/85">{mine.comment}</p>}
          </div>
          <div className="flex gap-2">
            <button
              onClick={startEdit}
              className="rounded-full border border-border px-4 py-1.5 text-xs font-bold hover:bg-accent"
            >
              Edit
            </button>
            <button
              onClick={() => del.mutate({ foodId })}
              className="grid h-8 w-8 place-items-center rounded-full border border-destructive/40 text-destructive hover:bg-destructive/10"
              aria-label="Delete review"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        upsert.mutate({ foodId, rating, comment: comment.trim() || undefined });
      }}
      className="rounded-2xl border border-border bg-card p-5"
    >
      <p className="font-display text-base font-bold">
        {editing ? "Edit your review" : "Rate this dish"}
      </p>
      <div className="mt-3">
        <InteractiveStars value={rating} onChange={setRating} />
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={`How was it, ${user?.name?.split(" ")[0] ?? "foodie"}? (optional)`}
        rows={3}
        className="mt-3 w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary/60"
      />
      <div className="mt-3 flex gap-2">
        <button
          type="submit"
          disabled={upsert.isPending}
          className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:brightness-110 disabled:opacity-50"
        >
          {upsert.isPending ? "Saving…" : editing ? "Update review" : "Post review"}
        </button>
        {editing && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-accent"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function FoodDetail() {
  const { id } = useParams<{ id: string }>();
  const foodId = Number(id);
  const { data: food, isLoading } = trpc.menu.foodById.useQuery({ id: foodId });
  const { addItem, setIsOpen } = useCart();
  const [qty, setQty] = useState(1);
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
        <Skeleton className="h-6 w-32" />
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-48" />
          </div>
        </div>
      </div>
    );
  }

  if (!food) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-40 text-center">
        <span className="text-6xl">🍽️</span>
        <h2 className="font-display text-2xl font-bold">Dish not found</h2>
        <Link to="/menu" className="font-bold text-primary hover:underline">
          ← Back to menu
        </Link>
      </div>
    );
  }

  const handleAdd = (openCart = false) => {
    addItem({ foodId: food.id, name: food.name, price: food.price, image: food.image }, qty);
    toast.success(`${qty} × ${food.name} added to cart`, { icon: "🛒" });
    if (openCart) setIsOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6">
      {/* Breadcrumb */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
        Back
      </button>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-border/60"
        >
          <img src={food.image} alt={food.name} className="aspect-[4/3] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
          {food.isFeatured && (
            <span className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg">
              ⭐ Chef's Pick
            </span>
          )}
          <FavoriteButton foodId={food.id} className="absolute right-4 top-4" size={20} />
          <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-2xl bg-black/50 px-4 py-2 backdrop-blur-md">
            <Star size={15} className="fill-amber-400 text-amber-400" />
            <span className="text-sm font-bold text-white">
              {food.rating > 0 ? food.rating.toFixed(1) : "New"}
            </span>
            <span className="text-xs text-white/70">· {food.reviewCount} reviews</span>
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex items-center gap-2">
            <Link
              to={`/menu?cat=${food.category.slug}`}
              className="rounded-full bg-primary/12 px-3 py-1 text-xs font-bold text-primary transition-colors hover:bg-primary/20"
            >
              {food.category.icon} {food.category.name}
            </Link>
            <span
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                food.isVeg ? "bg-green-500/12 text-green-500" : "bg-red-500/12 text-red-400"
              }`}
            >
              <Leaf size={11} />
              {food.isVeg ? "Vegetarian" : "Non-veg"}
            </span>
          </div>

          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {food.name}
          </h1>

          <div className="mt-3 flex items-center gap-2">
            <RatingStars rating={food.rating} size={17} />
            <span className="text-sm font-bold">{food.rating > 0 ? food.rating.toFixed(1) : "—"}</span>
            <span className="text-sm text-muted-foreground">({food.reviewCount} reviews)</span>
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">{food.description}</p>

          {/* Meta chips */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { icon: Clock, label: "Prep time", value: `${food.prepTime} min` },
              { icon: Zap, label: "Calories", value: `${food.calories} kcal` },
              {
                icon: Flame,
                label: "Spice level",
                value: ["Mild", "Mild+", "Medium", "Hot 🌶"][food.spicyLevel],
              },
            ].map((m) => (
              <div key={m.label} className="rounded-2xl border border-border/60 bg-card p-3.5 text-center">
                <m.icon size={17} className="mx-auto text-primary" />
                <p className="mt-1.5 text-sm font-bold">{m.value}</p>
                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  {m.label}
                </p>
              </div>
            ))}
          </div>

          {/* Price + actions */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <span className="font-display text-4xl font-bold text-primary">
              {formatPrice(food.price)}
            </span>
            <div className="flex items-center gap-1 rounded-full border border-border bg-card px-2 py-1.5">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span className="min-w-8 text-center font-display text-lg font-bold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => handleAdd(false)}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:shadow-orange-500/50 hover:brightness-110 active:scale-95"
            >
              <ShoppingBag size={17} />
              Add to Cart • {formatPrice(food.price * qty)}
            </button>
            <button
              onClick={() => {
                handleAdd(true);
              }}
              className="flex items-center gap-2 rounded-2xl border-2 border-primary/50 px-7 py-3.5 text-sm font-bold text-primary transition-all hover:bg-primary/10 active:scale-95"
            >
              <Timer size={17} />
              Order Now
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={14} className="text-green-500" />
            Prepared fresh after you order · Secure checkout · 30-min delivery
          </div>
        </motion.div>
      </div>

      {/* Reviews */}
      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        {/* Rating summary */}
        <div>
          <h2 className="font-display text-2xl font-bold">Ratings & Reviews</h2>
          <div className="mt-5 rounded-3xl border border-border/60 bg-card p-6">
            <div className="flex items-center gap-5">
              <div className="text-center">
                <p className="font-display text-5xl font-bold text-primary">
                  {food.rating > 0 ? food.rating.toFixed(1) : "—"}
                </p>
                <RatingStars rating={food.rating} size={14} className="mt-2 justify-center" />
                <p className="mt-1.5 text-xs text-muted-foreground">{food.reviewCount} reviews</p>
              </div>
              <div className="flex-1 space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const n = food.ratingDist[star - 1];
                  const pct = food.reviewCount ? (n / food.reviewCount) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-2">
                      <span className="w-3 text-xs font-bold text-muted-foreground">{star}</span>
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.1 }}
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
                        />
                      </div>
                      <span className="w-6 text-right text-xs text-muted-foreground">{n}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-6">
              <ReviewSection foodId={food.id} />
            </div>
          </div>
        </div>

        {/* Review list */}
        <div>
          <h3 className="font-display text-lg font-bold">What foodies say</h3>
          <div className="mt-4 space-y-4">
            {food.reviews.length === 0 && (
              <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No reviews yet — be the first to share your thoughts!
              </p>
            )}
            {food.reviews.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.06, 0.3) }}
                className="rounded-2xl border border-border/60 bg-card p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-orange-500/25 to-red-500/25 font-display text-sm font-bold text-primary">
                      {r.userName.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-bold">{r.userName}</p>
                      <p className="text-[11px] text-muted-foreground">{formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <RatingStars rating={r.rating} size={13} />
                </div>
                {r.comment && (
                  <p className="mt-3 text-sm leading-relaxed text-foreground/85">{r.comment}</p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Related */}
      {food.related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-bold">
            Pairs perfectly with <span className="text-gradient">these</span>
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {food.related.map((f, i) => (
              <FoodCard key={f.id} food={f} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
