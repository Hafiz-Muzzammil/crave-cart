import { Link } from "react-router";
import { motion } from "framer-motion";
import { Heart, LayoutDashboard, Loader2, Mail, Package, ShieldCheck, User } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { LOGIN_PATH } from "@/const";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: LOGIN_PATH,
  });
  const { data: orders } = trpc.order.myOrders.useQuery(undefined, { enabled: isAuthenticated });
  const { data: favIds } = trpc.favorite.ids.useQuery(undefined, { enabled: isAuthenticated });

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-28 sm:px-6">
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    );
  }

  const totalSpent = orders?.reduce((s, o) => s + (o.status !== "cancelled" ? o.total : 0), 0) ?? 0;
  const activeOrders = orders?.filter((o) => !["delivered", "cancelled"].includes(o.status)).length ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-28 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-border/60 bg-card"
      >
        <div className="h-28 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500" />
        <div className="px-6 pb-6">
          <Avatar className="-mt-12 h-24 w-24 border-4 border-card shadow-xl">
            <AvatarImage src={user.avatar ?? undefined} />
            <AvatarFallback className="bg-gradient-to-br from-orange-500 to-red-600 text-3xl font-bold text-white">
              {(user.name ?? "U").slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight">{user.name ?? "Foodie"}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Mail size={13} /> {user.email ?? "No email on file"}
              </p>
            </div>
            {user.role === "admin" && (
              <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-4 py-1.5 text-xs font-bold text-amber-500">
                <ShieldCheck size={13} /> Admin
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          { label: "Total orders", value: String(orders?.length ?? 0), icon: Package },
          { label: "Favorites", value: String(favIds?.length ?? 0), icon: Heart },
          { label: "Total spent", value: `$${totalSpent.toFixed(0)}`, icon: User },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="rounded-2xl border border-border/60 bg-card p-4 text-center sm:p-5"
          >
            <s.icon size={18} className="mx-auto text-primary" />
            <p className="mt-2 font-display text-2xl font-bold">{s.value}</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {s.label}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Quick links */}
      <div className="mt-6 space-y-3">
        {activeOrders > 0 && (
          <Link
            to="/orders"
            className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/5 p-4 transition-colors hover:bg-primary/10"
          >
            <span className="flex items-center gap-2 text-sm font-bold text-primary">
              <Loader2 size={15} className="animate-spin" />
              {activeOrders} order{activeOrders > 1 ? "s" : ""} in progress
            </span>
            <span className="text-xs font-bold text-primary">Track →</span>
          </Link>
        )}
        <Link
          to="/orders"
          className="flex items-center justify-between rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/40"
        >
          <span className="flex items-center gap-3 text-sm font-bold">
            <Package size={17} className="text-primary" /> Order history
          </span>
          <span className="text-xs text-muted-foreground">→</span>
        </Link>
        <Link
          to="/favorites"
          className="flex items-center justify-between rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/40"
        >
          <span className="flex items-center gap-3 text-sm font-bold">
            <Heart size={17} className="text-primary" /> Favorite dishes
          </span>
          <span className="text-xs text-muted-foreground">→</span>
        </Link>
        {user.role === "admin" && (
          <Link
            to="/admin"
            className="flex items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 transition-colors hover:bg-amber-500/10"
          >
            <span className="flex items-center gap-3 text-sm font-bold text-amber-500">
              <LayoutDashboard size={17} /> Admin dashboard
            </span>
            <span className="text-xs text-amber-500">→</span>
          </Link>
        )}
      </div>
    </div>
  );
}
