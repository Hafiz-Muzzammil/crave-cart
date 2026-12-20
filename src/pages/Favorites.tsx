import { Link } from "react-router";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { LOGIN_PATH } from "@/const";
import { FoodCard } from "@/components/FoodCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Favorites() {
  const { isAuthenticated, isLoading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: LOGIN_PATH,
  });
  const { data: foods, isLoading } = trpc.favorite.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
        <Skeleton className="h-10 w-72" />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-primary">Saved by you</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
        Your <span className="text-gradient">Favorites</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {foods?.length ? `${foods.length} dish${foods.length > 1 ? "es" : ""} you love` : "Tap the ❤️ on any dish to save it here"}
      </p>

      {!foods || foods.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-5 text-center">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="grid h-28 w-28 place-items-center rounded-full bg-red-500/10"
          >
            <Heart size={48} className="text-red-400" />
          </motion.div>
          <h2 className="font-display text-2xl font-bold">No favorites yet</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Found something you can't stop thinking about? Save it with the heart button.
          </p>
          <Link
            to="/menu"
            className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30"
          >
            Discover dishes
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {foods.map((f, i) => (
            <FoodCard key={f.id} food={f} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
