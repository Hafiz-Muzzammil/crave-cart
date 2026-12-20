import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { FoodCard } from "@/components/FoodCard";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type SortKey = "popular" | "price_asc" | "price_desc" | "rating" | "newest";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "popular", label: "Most Popular" },
  { id: "rating", label: "Top Rated" },
  { id: "price_asc", label: "Price: Low → High" },
  { id: "price_desc", label: "Price: High → Low" },
  { id: "newest", label: "Newest" },
];

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [debounced, setDebounced] = useState(search);
  const category = params.get("cat") ?? undefined;
  const vegOnly = params.get("veg") === "true";
  const featured = params.get("featured") === "true";
  const sort = (params.get("sort") as SortKey) || "popular";

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setSearch(params.get("q") ?? "");
  }, [params]);

  const { data: categories } = trpc.menu.categories.useQuery();
  const { data: foods, isLoading } = trpc.menu.foods.useQuery({
    categorySlug: category,
    search: debounced || undefined,
    vegOnly: vegOnly || undefined,
    featured: featured || undefined,
    sort,
  });

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const activeCount = useMemo(
    () => [category, vegOnly, featured].filter(Boolean).length,
    [category, vegOnly, featured],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Our menu</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Explore <span className="text-gradient">every flavor</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {foods ? `${foods.length} dishes` : "Loading dishes"} across 8 cuisines — made fresh when you order.
        </p>
      </div>

      {/* Search + sort bar */}
      <div className="sticky top-[68px] z-30 -mx-4 mb-8 bg-background/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-1 items-center gap-2 rounded-2xl border border-border/70 bg-card px-4 py-1 transition-all focus-within:border-primary/60">
            <Search size={17} className="shrink-0 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes… try 'ramen'"
              className="h-10 flex-1 bg-transparent text-sm outline-none"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => update({ veg: vegOnly ? null : "true" })}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-bold transition-all",
                vegOnly
                  ? "border-green-500 bg-green-500/15 text-green-500"
                  : "border-border text-muted-foreground hover:border-green-500/50 hover:text-green-500",
              )}
            >
              <Leaf size={13} />
              Veg Only
            </button>
            <button
              onClick={() => update({ featured: featured ? null : "true" })}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-bold transition-all",
                featured
                  ? "border-amber-500 bg-amber-500/15 text-amber-500"
                  : "border-border text-muted-foreground hover:border-amber-500/50 hover:text-amber-500",
              )}
            >
              <Sparkles size={13} />
              Chef's Picks
            </button>
            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1">
              <SlidersHorizontal size={13} className="text-muted-foreground" />
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value })}
                className="h-9 cursor-pointer bg-transparent text-xs font-bold outline-none [&>option]:bg-card"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Category pills */}
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => update({ cat: null })}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all",
              !category
                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/25"
                : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground border border-border",
            )}
          >
            ✨ All
          </button>
          {categories?.map((c) => (
            <button
              key={c.id}
              onClick={() => update({ cat: category === c.slug ? null : c.slug })}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all",
                category === c.slug
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/25"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground border border-border",
              )}
            >
              {c.icon} {c.name}
            </button>
          ))}
          {activeCount > 0 && (
            <button
              onClick={() => setParams({}, { replace: true })}
              className="shrink-0 rounded-full border border-destructive/40 px-4 py-2 text-xs font-bold text-destructive hover:bg-destructive/10"
            >
              Clear filters ✕
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-border/60">
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-8 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : foods && foods.length > 0 ? (
        <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {foods.map((f, i) => (
              <FoodCard key={f.id} food={f} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <span className="text-6xl">🍕</span>
          <h3 className="font-display text-2xl font-bold">No dishes found</h3>
          <p className="max-w-sm text-sm text-muted-foreground">
            We couldn't find anything matching your search. Try a different keyword or clear the filters.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setParams({}, { replace: true });
            }}
            className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
