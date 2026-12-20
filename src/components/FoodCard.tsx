import { motion } from "framer-motion";
import { Link } from "react-router";
import { Clock, Flame, Plus, Star } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { FavoriteButton } from "./FavoriteButton";
import { formatPrice } from "@/lib/format";
import { toast } from "sonner";

export type FoodCardData = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  isVeg: boolean;
  isFeatured: boolean;
  prepTime: number;
  calories: number;
  spicyLevel: number;
  rating: number;
  reviewCount: number;
};

export function FoodCard({ food, index = 0 }: { food: FoodCardData; index?: number }) {
  const { addItem } = useCart();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ foodId: food.id, name: food.name, price: food.price, image: food.image });
    toast.success(`${food.name} added to cart`, { icon: "🛒" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: (index % 8) * 0.05, ease: "easeOut" }}
    >
      <Link
        to={`/food/${food.id}`}
        className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_20px_50px_-20px_hsl(var(--primary)/0.4)]"
      >
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={food.image}
            alt={food.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/10" />

          {/* Veg badge */}
          <span
            className={`absolute left-3 top-3 grid h-5 w-5 place-items-center rounded-md border-2 bg-black/45 backdrop-blur-sm ${
              food.isVeg ? "border-green-500" : "border-red-500"
            }`}
            title={food.isVeg ? "Vegetarian" : "Non-vegetarian"}
          >
            <span
              className={`h-2 w-2 rounded-full ${food.isVeg ? "bg-green-500" : "bg-red-500"}`}
            />
          </span>

          {food.isFeatured && (
            <span className="absolute left-3 top-11 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
              ⭐ Chef's Pick
            </span>
          )}

          <FavoriteButton foodId={food.id} className="absolute right-3 top-3" />

          {/* Rating chip */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-md">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-white">
              {food.rating > 0 ? food.rating.toFixed(1) : "New"}
            </span>
            {food.reviewCount > 0 && (
              <span className="text-[10px] text-white/70">({food.reviewCount})</span>
            )}
          </div>

          {/* Prep time */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-md">
            <Clock size={11} className="text-white/80" />
            <span className="text-[11px] font-medium text-white">{food.prepTime} min</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-1.5 p-4">
          <h3 className="font-display text-[17px] font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
            {food.name}
          </h3>
          <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
            {food.description}
          </p>

          <div className="mt-auto flex items-end justify-between pt-3">
            <div>
              {food.spicyLevel > 0 && (
                <div className="mb-1 flex items-center gap-0.5">
                  {Array.from({ length: food.spicyLevel }).map((_, i) => (
                    <Flame key={i} size={11} className="fill-red-500/80 text-red-500" />
                  ))}
                  <span className="ml-1 text-[10px] font-medium uppercase tracking-wide text-red-400">
                    Spicy
                  </span>
                </div>
              )}
              <span className="font-display text-xl font-bold text-primary">
                {formatPrice(food.price)}
              </span>
            </div>
            <button
              onClick={handleAdd}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-3.5 py-2 text-[13px] font-bold text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:shadow-orange-500/50 hover:brightness-110 active:scale-90"
            >
              <Plus size={15} strokeWidth={3} />
              Add
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
