import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bike,
  ChefHat,
  Clock3,
  CreditCard,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  UtensilsCrossed,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { FoodCard } from "@/components/FoodCard";
import { Skeleton } from "@/components/ui/skeleton";

function HeroSearch() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        navigate(q.trim() ? `/menu?q=${encodeURIComponent(q.trim())}` : "/menu");
      }}
      className="flex w-full max-w-lg items-center gap-2 rounded-2xl border border-border/70 bg-card/80 p-2 shadow-xl shadow-black/10 backdrop-blur-md transition-all focus-within:border-primary/60 focus-within:shadow-orange-500/10"
    >
      <Search size={19} className="ml-3 shrink-0 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for pizza, sushi, burgers…"
        className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
      />
      <button
        type="submit"
        className="h-11 shrink-0 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:brightness-110 active:scale-95"
      >
        Find Food
      </button>
    </form>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-noise">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-40 top-10 h-[480px] w-[480px] rounded-full bg-orange-500/12 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-red-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-amber-400/8 blur-[100px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-32 sm:px-6 lg:grid-cols-2 lg:pb-24 lg:pt-40">
        {/* Copy */}
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary lg:mx-0"
          >
            <Sparkles size={13} />
            #1 rated food delivery
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="mt-5 font-display text-[44px] font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-[68px]"
          >
            Crave it.
            <br />
            Click it.
            <br />
            <span className="text-gradient">Devour it.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground sm:text-base lg:mx-0"
          >
            From wood-fired pizzas to 18-hour ramen — order from 37+ chef-crafted
            dishes and get them delivered hot in under 30 minutes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="mt-7 flex justify-center lg:justify-start"
          >
            <HeroSearch />
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-9 flex items-center justify-center gap-8 lg:justify-start"
          >
            {[
              { icon: UtensilsCrossed, value: "37+", label: "Dishes" },
              { icon: Star, value: "4.8", label: "Avg rating" },
              { icon: Timer, value: "30 min", label: "Delivery" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/12 text-primary">
                  <s.icon size={18} />
                </span>
                <div className="text-left">
                  <p className="font-display text-lg font-bold leading-none">{s.value}</p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    {s.label}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          {/* Spinning ring */}
          <div className="absolute inset-0 m-auto aspect-square w-[92%] animate-spin-slower rounded-full border-2 border-dashed border-primary/25" />
          <div className="absolute inset-0 m-auto aspect-square w-[70%] rounded-full bg-gradient-to-br from-orange-500/18 to-red-500/8 blur-2xl" />

          {/* Main burger */}
          <motion.img
            src="/images/hero-burger.png"
            alt="Gourmet burger"
            className="animate-float relative z-10 mx-auto w-[88%] drop-shadow-[0_40px_60px_rgba(249,115,22,0.35)]"
          />

          {/* Floating pizza */}
          <motion.img
            src="/images/hero-pizza.png"
            alt="Pizza slice"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="animate-float-soft absolute -right-2 bottom-6 z-20 w-32 drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)] sm:w-40"
          />

          {/* Floating cards */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass absolute -left-3 top-8 z-20 flex items-center gap-2.5 rounded-2xl border border-border/60 px-4 py-3 shadow-xl sm:left-0"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-green-500/15 text-green-500">
              <Bike size={18} />
            </span>
            <div>
              <p className="text-xs font-bold">Free delivery</p>
              <p className="text-[10px] text-muted-foreground">on orders $35+</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            className="glass absolute -right-2 top-16 z-20 flex items-center gap-2.5 rounded-2xl border border-border/60 px-4 py-3 shadow-xl sm:right-4"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/15 text-amber-500">
              <Star size={18} className="fill-amber-500" />
            </span>
            <div>
              <p className="text-xs font-bold">4.8 / 5.0</p>
              <p className="text-[10px] text-muted-foreground">2,400+ reviews</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = [
    "🔥 FREE delivery over $35",
    "🎉 Code WELCOME20 — 20% off first order",
    "⚡ Average delivery: 27 minutes",
    "🥗 Fresh ingredients, daily",
    "⭐ 4.8 rated by 2,400+ foodies",
    "🚴 Live order tracking",
  ];
  return (
    <div className="relative overflow-hidden border-y border-border/50 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 py-3">
      <motion.div
        className="flex w-max gap-10 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {[...items, ...items].map((t, i) => (
          <span key={i} className="text-sm font-bold text-white">
            {t}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function Categories() {
  const { data: categories, isLoading } = trpc.menu.categories.useQuery();
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Categories</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            What's your craving?
          </h2>
        </div>
        <Link
          to="/menu"
          className="group hidden items-center gap-1.5 text-sm font-bold text-primary sm:flex"
        >
          View all
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-32 shrink-0 rounded-2xl" />
            ))
          : categories?.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/menu?cat=${c.slug}`}
                  className="group flex h-28 w-32 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-primary/5 hover:shadow-lg hover:shadow-orange-500/10"
                >
                  <span className="text-3xl transition-transform duration-300 group-hover:scale-125">
                    {c.icon}
                  </span>
                  <span className="text-sm font-bold">{c.name}</span>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {c.foodCount} items
                  </span>
                </Link>
              </motion.div>
            ))}
      </div>
    </section>
  );
}

function FoodGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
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
  );
}

function Featured() {
  const { data: foods, isLoading } = trpc.menu.foods.useQuery({ featured: true, limit: 8 });
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            ⭐ Chef's picks
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Featured dishes
          </h2>
        </div>
        <Link
          to="/menu?featured=true"
          className="group hidden items-center gap-1.5 text-sm font-bold text-primary sm:flex"
        >
          See all
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      {isLoading ? (
        <FoodGridSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {foods?.map((f, i) => <FoodCard key={f.id} food={f} index={i} />)}
        </div>
      )}
    </section>
  );
}

function OfferBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-8 sm:p-12"
      >
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-black/10 blur-2xl" />
        <img
          src="/images/hero-pizza.png"
          alt="Pizza"
          className="animate-float-soft absolute -right-4 bottom-0 hidden w-64 rotate-12 drop-shadow-2xl md:block lg:w-80"
        />
        <div className="relative max-w-lg">
          <span className="rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">
            Weekend special
          </span>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
            Get 20% off your first order
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
            New to CraveCart? Use code <span className="font-bold text-white">WELCOME20</span> at
            checkout and save 20% on any order over $15. Free delivery over $35, always.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/menu"
              className="rounded-full bg-white px-7 py-3 text-sm font-bold text-orange-600 shadow-xl transition-all hover:scale-105 hover:shadow-2xl active:scale-95"
            >
              Order Now
            </Link>
            <Link
              to="/menu?cat=pizza"
              className="rounded-full border-2 border-white/50 px-7 py-3 text-sm font-bold text-white backdrop-blur transition-all hover:bg-white/10"
            >
              Explore Pizzas
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

const STEPS = [
  {
    icon: Search,
    title: "Browse & pick",
    text: "Explore 37+ dishes across 8 cuisines. Filter by veg, spice, price or rating.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: CreditCard,
    title: "Checkout securely",
    text: "Pay by card, UPI, net banking, wallet or cash. Apply coupons for instant savings.",
    color: "from-orange-500 to-red-500",
  },
  {
    icon: Bike,
    title: "Track it live",
    text: "Watch your order go from kitchen to your door with real-time status updates.",
    color: "from-red-500 to-rose-500",
  },
];

function HowItWorks() {
  return (
    <section className="border-y border-border/50 bg-card/40 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">How it works</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            From craving to couch in 3 steps
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="group relative overflow-hidden rounded-3xl border border-border/60 bg-card p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl hover:shadow-orange-500/10"
            >
              <span className="absolute -right-4 -top-6 font-display text-[110px] font-bold leading-none text-primary/8 transition-colors group-hover:text-primary/15">
                {i + 1}
              </span>
              <span
                className={`relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${s.color} text-white shadow-lg`}
              >
                <s.icon size={24} />
              </span>
              <h3 className="relative mt-5 font-display text-xl font-bold">{s.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                {s.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    name: "Aisha Kapoor",
    role: "Food blogger",
    text: "The tonkotsu ramen rivals my favorite Tokyo spot. Ordered at 7, slurping by 7:25. Unreal.",
    emoji: "🍜",
  },
  {
    name: "Marcus Chen",
    role: "Regular since 2024",
    text: "Live tracking is dangerously addictive — I watch the little rider icon like it's a sport.",
    emoji: "🚴",
  },
  {
    name: "Sofia Reyes",
    role: "Pizza critic",
    text: "That wood-fired margherita with hot honey? I've ordered it eleven times this month. No regrets.",
    emoji: "🍕",
  },
];

function Testimonials() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Wall of love</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Foodies can't stop talking
        </h2>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <motion.figure
            key={t.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12, duration: 0.5 }}
            className="flex flex-col rounded-3xl border border-border/60 bg-card p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-orange-500/8"
          >
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} size={15} className="fill-amber-400 text-amber-400" />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground/90">
              "{t.text}"
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-xl">
                {t.emoji}
              </span>
              <div>
                <p className="text-sm font-bold">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

function TrustStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: ShieldCheck, title: "Secure payments", text: "256-bit encrypted checkout" },
          { icon: Clock3, title: "30-min delivery", text: "Hot & fresh, guaranteed" },
          { icon: ChefHat, title: "Chef-crafted", text: "Made fresh on every order" },
          { icon: Star, title: "Top rated", text: "4.8★ from 2,400+ reviews" },
        ].map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3.5 rounded-2xl border border-border/60 bg-card p-4"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
              <f.icon size={20} />
            </span>
            <div>
              <p className="text-sm font-bold">{f.title}</p>
              <p className="text-xs text-muted-foreground">{f.text}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div>
      <Hero />
      <Marquee />
      <Categories />
      <Featured />
      <OfferBanner />
      <HowItWorks />
      <Testimonials />
      <TrustStrip />
    </div>
  );
}
