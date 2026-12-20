import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import {
  ChefHat,
  DollarSign,
  LayoutDashboard,
  Loader2,
  Package,
  Pencil,
  Plus,
  ShieldAlert,
  Star,
  Ticket,
  Trash2,
  TrendingUp,
  Users as UsersIcon,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { LOGIN_PATH } from "@/const";
import { STATUS_META } from "@contracts/shop";
import { formatPrice, formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Overview tab
// ---------------------------------------------------------------------------
function OverviewTab() {
  const { data: stats, isLoading } = trpc.admin.stats.useQuery();

  if (isLoading || !stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-3xl" />
        ))}
      </div>
    );
  }

  const cards = [
    { icon: DollarSign, label: "Total revenue", value: formatPrice(stats.revenue), sub: `${stats.totalOrders} orders`, color: "from-green-500 to-emerald-600" },
    { icon: Package, label: "Orders", value: String(stats.totalOrders), sub: `avg ${formatPrice(stats.avgOrderValue)}`, color: "from-orange-500 to-red-500" },
    { icon: UsersIcon, label: "Customers", value: String(stats.totalUsers), sub: "registered", color: "from-sky-500 to-blue-600" },
    { icon: Star, label: "Avg rating", value: stats.avgRating.toFixed(1), sub: `${stats.totalReviews} reviews`, color: "from-amber-500 to-orange-500" },
  ];

  const statusTotal = Object.values(stats.ordersByStatus).reduce((s, n) => s + n, 0) || 1;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-3xl border border-border/60 bg-card p-5"
          >
            <span className={cn("grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg", c.color)}>
              <c.icon size={20} />
            </span>
            <p className="mt-4 font-display text-3xl font-bold">{c.value}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{c.label}</p>
            <p className="mt-1 text-[11px] text-muted-foreground/70">{c.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders by status */}
        <div className="rounded-3xl border border-border/60 bg-card p-6">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold">
            <TrendingUp size={18} className="text-primary" /> Orders by status
          </h3>
          <div className="mt-5 space-y-3">
            {Object.entries(STATUS_META).map(([key, meta]) => {
              const n = stats.ordersByStatus[key] ?? 0;
              const pct = Math.round((n / statusTotal) * 100);
              return (
                <div key={key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold">{meta.icon} {meta.label}</span>
                    <span className="text-muted-foreground">{n} · {pct}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top foods */}
        <div className="rounded-3xl border border-border/60 bg-card p-6">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold">
            <ChefHat size={18} className="text-primary" /> Best sellers
          </h3>
          <div className="mt-4 space-y-2.5">
            {stats.topFoods.length === 0 && (
              <p className="text-sm text-muted-foreground">No orders yet — best sellers will appear here.</p>
            )}
            {stats.topFoods.map((f, i) => (
              <div key={f.foodId} className="flex items-center gap-3 rounded-2xl bg-muted/40 px-4 py-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary/12 font-display text-sm font-bold text-primary">
                  {i + 1}
                </span>
                <span className="flex-1 truncate text-sm font-semibold">{f.name}</span>
                <span className="text-xs font-bold text-muted-foreground">{f.qty} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-3xl border border-border/60 bg-card p-6">
        <h3 className="font-display text-lg font-bold">Recent orders</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-3 font-semibold">Order</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Items</th>
                <th className="pb-3 font-semibold">Total</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Placed</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((o) => {
                const meta = STATUS_META[o.status];
                return (
                  <tr key={o.id} className="border-b border-border/50 last:border-0">
                    <td className="py-3 font-bold">#{String(o.id).padStart(6, "0")}</td>
                    <td className="py-3">{o.user?.name ?? o.customerName}</td>
                    <td className="py-3 text-muted-foreground">{o.items.length}</td>
                    <td className="py-3 font-bold text-primary">{formatPrice(o.total)}</td>
                    <td className="py-3">
                      <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ backgroundColor: `${meta.color}1f`, color: meta.color }}>
                        {meta.icon} {meta.label}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-muted-foreground">{formatDate(o.createdAt)}</td>
                  </tr>
                );
              })}
              {stats.recentOrders.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Orders tab
// ---------------------------------------------------------------------------
function OrdersTab() {
  const [filter, setFilter] = useState("all");
  const utils = trpc.useUtils();
  const { data: orders, isLoading } = trpc.admin.orders.useQuery(
    { status: filter },
    { refetchInterval: 10_000 },
  );
  const updateStatus = trpc.admin.updateOrderStatus.useMutation({
    onSuccess: () => {
      utils.admin.orders.invalidate();
      utils.admin.stats.invalidate();
      toast.success("Order status updated");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="rounded-3xl border border-border/60 bg-card p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold">All orders</h3>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {["all", "placed", "preparing", "out_for_delivery", "delivered", "cancelled"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all",
                filter === s
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white"
                  : "border border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {s === "all" ? "All" : STATUS_META[s]?.label ?? s}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-3 font-semibold">Order</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Items</th>
                <th className="pb-3 font-semibold">Total</th>
                <th className="pb-3 font-semibold">Payment</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Placed</th>
              </tr>
            </thead>
            <tbody>
              {orders?.map((o) => (
                <tr key={o.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3.5 font-bold">#{String(o.id).padStart(6, "0")}</td>
                  <td className="py-3.5">
                    <p className="font-semibold">{o.user?.name ?? o.customerName}</p>
                    <p className="text-xs text-muted-foreground">{o.phone}</p>
                  </td>
                  <td className="max-w-[200px] py-3.5">
                    <p className="truncate text-xs text-muted-foreground">
                      {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </p>
                  </td>
                  <td className="py-3.5 font-bold text-primary">{formatPrice(o.total)}</td>
                  <td className="py-3.5 text-xs uppercase text-muted-foreground">{o.paymentMethod}</td>
                  <td className="py-3.5">
                    <select
                      value={o.status}
                      onChange={(e) =>
                        updateStatus.mutate({ id: o.id, status: e.target.value as typeof o.status })
                      }
                      className="cursor-pointer rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold outline-none [&>option]:bg-card"
                    >
                      {Object.entries(STATUS_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.icon} {meta.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 text-xs text-muted-foreground">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
              {(!orders || orders.length === 0) && (
                <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">No orders in this view</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Foods tab
// ---------------------------------------------------------------------------
type FoodForm = {
  categoryId: number;
  name: string;
  description: string;
  price: number;
  image: string;
  isVeg: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
  prepTime: number;
  calories: number;
  spicyLevel: number;
};

const EMPTY_FORM: FoodForm = {
  categoryId: 0,
  name: "",
  description: "",
  price: 9.99,
  image: "",
  isVeg: false,
  isFeatured: false,
  isAvailable: true,
  prepTime: 20,
  calories: 500,
  spicyLevel: 0,
};

function FoodDialog({
  open,
  onClose,
  initial,
  foodId,
}: {
  open: boolean;
  onClose: () => void;
  initial: FoodForm;
  foodId?: number;
}) {
  const [form, setForm] = useState<FoodForm>(initial);
  const utils = trpc.useUtils();
  const { data: categories } = trpc.admin.categories.useQuery();

  useEffect(() => {
    setForm(initial);
  }, [initial, open]);

  const invalidate = () => {
    utils.admin.foods.invalidate();
    utils.admin.stats.invalidate();
    utils.menu.foods.invalidate();
    utils.menu.categories.invalidate();
  };

  const create = trpc.admin.createFood.useMutation({
    onSuccess: () => { invalidate(); toast.success("Dish created"); onClose(); },
    onError: (e) => toast.error(e.message),
  });
  const update = trpc.admin.updateFood.useMutation({
    onSuccess: () => { invalidate(); toast.success("Dish updated"); onClose(); },
    onError: (e) => toast.error(e.message),
  });

  const set = <K extends keyof FoodForm>(k: K, v: FoodForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const pending = create.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {foodId ? "Edit dish" : "Add a new dish"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (foodId) update.mutate({ id: foodId, data: form });
            else create.mutate(form);
          }}
          className="mt-2 grid gap-4 sm:grid-cols-2"
        >
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Name</span>
            <input required value={form.name} onChange={(e) => set("name", e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Category</span>
            <select required value={form.categoryId} onChange={(e) => set("categoryId", Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none [&>option]:bg-card">
              <option value={0} disabled>Select…</option>
              {categories?.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Price ($)</span>
            <input required type="number" step="0.01" min="0.5" value={form.price}
              onChange={(e) => set("price", Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Image URL</span>
            <input required type="url" value={form.image} onChange={(e) => set("image", e.target.value)}
              placeholder="https://images.unsplash.com/…"
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Description</span>
            <textarea required rows={3} value={form.description} onChange={(e) => set("description", e.target.value)}
              className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Prep time (min)</span>
            <input type="number" min="1" value={form.prepTime} onChange={(e) => set("prepTime", Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Calories</span>
            <input type="number" min="0" value={form.calories} onChange={(e) => set("calories", Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-muted-foreground">Spice level (0–3)</span>
            <input type="number" min="0" max="3" value={form.spicyLevel} onChange={(e) => set("spicyLevel", Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          </label>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-2.5">
            {([
              ["isVeg", "Vegetarian"],
              ["isFeatured", "Chef's pick"],
              ["isAvailable", "Available"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-xs font-bold">
                <Switch checked={form[key]} onCheckedChange={(v) => set(key, v)} />
                {label}
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={pending}
            className="mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:brightness-110 disabled:opacity-60 sm:col-span-2"
          >
            {pending && <Loader2 size={15} className="animate-spin" />}
            {foodId ? "Save changes" : "Create dish"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FoodsTab() {
  const { data: foods, isLoading } = trpc.admin.foods.useQuery();
  const utils = trpc.useUtils();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<{ id: number; form: FoodForm } | null>(null);

  const invalidate = () => {
    utils.admin.foods.invalidate();
    utils.menu.foods.invalidate();
    utils.menu.categories.invalidate();
  };

  const toggleAvail = trpc.admin.toggleFoodAvailability.useMutation({
    onSuccess: (r) => { invalidate(); toast.success(r.isAvailable ? "Dish is now available" : "Dish hidden from menu"); },
  });
  const del = trpc.admin.deleteFood.useMutation({
    onSuccess: () => { invalidate(); toast.success("Dish deleted"); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="rounded-3xl border border-border/60 bg-card p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold">Menu items ({foods?.length ?? 0})</h3>
        <button
          onClick={() => { setEditing(null); setDialogOpen(true); }}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/25 hover:brightness-110"
        >
          <Plus size={14} /> Add dish
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-3 font-semibold">Dish</th>
                <th className="pb-3 font-semibold">Category</th>
                <th className="pb-3 font-semibold">Price</th>
                <th className="pb-3 font-semibold">Featured</th>
                <th className="pb-3 font-semibold">Available</th>
                <th className="pb-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {foods?.map((f) => (
                <tr key={f.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <img src={f.image} alt={f.name} className="h-11 w-11 rounded-xl object-cover" />
                      <div>
                        <p className="font-semibold">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{f.isVeg ? "🌱 Veg" : "🍖 Non-veg"} · {f.prepTime} min</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-xs">{f.category.icon} {f.category.name}</td>
                  <td className="py-3 font-bold text-primary">{formatPrice(f.price)}</td>
                  <td className="py-3">{f.isFeatured ? "⭐" : "—"}</td>
                  <td className="py-3">
                    <Switch checked={f.isAvailable} onCheckedChange={() => toggleAvail.mutate({ id: f.id })} />
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setEditing({
                            id: f.id,
                            form: {
                              categoryId: f.categoryId,
                              name: f.name,
                              description: f.description,
                              price: f.price,
                              image: f.image,
                              isVeg: f.isVeg,
                              isFeatured: f.isFeatured,
                              isAvailable: f.isAvailable,
                              prepTime: f.prepTime,
                              calories: f.calories,
                              spicyLevel: f.spicyLevel,
                            },
                          });
                          setDialogOpen(true);
                        }}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:border-primary/50 hover:text-primary"
                        aria-label="Edit"
                      >
                        <Pencil size={13} />
                      </button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="grid h-8 w-8 place-items-center rounded-lg border border-destructive/40 text-destructive hover:bg-destructive/10" aria-label="Delete">
                            <Trash2 size={13} />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete "{f.name}"?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This removes the dish along with its reviews and favorites. Past orders keep their records.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep it</AlertDialogCancel>
                            <AlertDialogAction onClick={() => del.mutate({ id: f.id })}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FoodDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        initial={editing?.form ?? (EMPTY_FORM as FoodForm)}
        foodId={editing?.id}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Users tab
// ---------------------------------------------------------------------------
function UsersTab() {
  const { data: users, isLoading } = trpc.admin.users.useQuery();
  return (
    <div className="rounded-3xl border border-border/60 bg-card p-6">
      <h3 className="mb-5 font-display text-lg font-bold">Customers ({users?.length ?? 0})</h3>
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-2xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-3 font-semibold">User</th>
                <th className="pb-3 font-semibold">Email</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u) => (
                <tr key={u.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-orange-500/25 to-red-500/25 text-sm font-bold text-primary">
                        {(u.name ?? "U").slice(0, 1).toUpperCase()}
                      </span>
                      <span className="font-semibold">{u.name ?? "—"}</span>
                    </div>
                  </td>
                  <td className="py-3 text-muted-foreground">{u.email ?? "—"}</td>
                  <td className="py-3">
                    <span className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-bold",
                      u.role === "admin" ? "bg-amber-500/15 text-amber-500" : "bg-muted text-muted-foreground",
                    )}>
                      {u.role === "admin" ? "👑 Admin" : "Customer"}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-muted-foreground">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Coupons tab
// ---------------------------------------------------------------------------
function CouponsTab() {
  const { data: coupons, isLoading } = trpc.admin.coupons.useQuery();
  const utils = trpc.useUtils();
  const [code, setCode] = useState("");
  const [desc, setDesc] = useState("");
  const [type, setType] = useState<"percent" | "fixed" | "free_delivery">("percent");
  const [value, setValue] = useState(10);
  const [minOrder, setMinOrder] = useState(15);

  const create = trpc.admin.createCoupon.useMutation({
    onSuccess: () => {
      utils.admin.coupons.invalidate();
      toast.success("Coupon created");
      setCode(""); setDesc("");
    },
    onError: (e) => toast.error(e.message),
  });
  const toggle = trpc.admin.toggleCoupon.useMutation({
    onSuccess: () => utils.admin.coupons.invalidate(),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
      <div className="h-fit rounded-3xl border border-border/60 bg-card p-6">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold">
          <Ticket size={18} className="text-primary" /> New coupon
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate({ code, description: desc, discountType: type, value: type === "free_delivery" ? 0 : value, minOrder });
          }}
          className="mt-4 space-y-3"
        >
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CODE (e.g. TREAT25)"
            className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm font-bold uppercase outline-none focus:border-primary/60" />
          <input required value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description"
            className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none [&>option]:bg-card">
            <option value="percent">Percent off</option>
            <option value="fixed">Fixed $ off</option>
            <option value="free_delivery">Free delivery</option>
          </select>
          {type !== "free_delivery" && (
            <input type="number" min="1" value={value} onChange={(e) => setValue(Number(e.target.value))}
              placeholder={type === "percent" ? "Percent (e.g. 15)" : "Amount $"}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          )}
          <input type="number" min="0" value={minOrder} onChange={(e) => setMinOrder(Number(e.target.value))} placeholder="Min order $"
            className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary/60" />
          <button type="submit" disabled={create.isPending}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:brightness-110 disabled:opacity-60">
            {create.isPending && <Loader2 size={14} className="animate-spin" />} Create coupon
          </button>
        </form>
      </div>

      <div className="rounded-3xl border border-border/60 bg-card p-6">
        <h3 className="mb-4 font-display text-lg font-bold">Active coupons</h3>
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-2xl" />)}</div>
        ) : (
          <div className="space-y-3">
            {coupons?.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 px-4 py-3">
                <div>
                  <p className="font-mono text-sm font-bold text-primary">{c.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.description} · min {formatPrice(c.minOrder)}
                    {c.discountType === "percent" && ` · ${c.value}% off${c.maxDiscount ? ` (max ${formatPrice(c.maxDiscount)})` : ""}`}
                    {c.discountType === "fixed" && ` · ${formatPrice(c.value)} off`}
                    {c.discountType === "free_delivery" && " · free delivery"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-[11px] font-bold", c.isActive ? "text-green-500" : "text-muted-foreground")}>
                    {c.isActive ? "Active" : "Off"}
                  </span>
                  <Switch checked={c.isActive} onCheckedChange={() => toggle.mutate({ id: c.id })} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Admin page
// ---------------------------------------------------------------------------
export default function Admin() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate(LOGIN_PATH);
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-6 h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-40 text-center">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-destructive/10">
          <ShieldAlert size={44} className="text-destructive" />
        </span>
        <h1 className="font-display text-3xl font-bold">Admins only</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This dashboard is restricted to restaurant administrators.
        </p>
        <button onClick={() => navigate("/")} className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30">
          Back to home
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/30">
          <LayoutDashboard size={22} />
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Admin <span className="text-gradient">Dashboard</span>
          </h1>
          <p className="text-xs text-muted-foreground">Welcome back, {user.name ?? "Chef"} 👋</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="mt-8">
        <TabsList className="h-auto flex-wrap justify-start gap-1 rounded-2xl bg-card p-1.5">
          {[
            ["overview", "📊 Overview"],
            ["orders", "📦 Orders"],
            ["foods", "🍔 Menu Items"],
            ["users", "👥 Customers"],
            ["coupons", "🎟 Coupons"],
          ].map(([v, label]) => (
            <TabsTrigger key={v} value={v}
              className="rounded-xl px-4 py-2.5 text-xs font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="mt-6">
          <TabsContent value="overview"><OverviewTab /></TabsContent>
          <TabsContent value="orders"><OrdersTab /></TabsContent>
          <TabsContent value="foods"><FoodsTab /></TabsContent>
          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="coupons"><CouponsTab /></TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
