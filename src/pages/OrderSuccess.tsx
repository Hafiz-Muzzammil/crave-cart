import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { Bike, Check, Home, PackageCheck } from "lucide-react";

const CONFETTI = ["🍕", "🍔", "🎉", "⭐", "🍜", "🧡", "🌮", "🍰", "🔥", "✨", "🥗", "🍣"];

export default function OrderSuccess() {
  const { id } = useParams<{ id: string }>();
  const [pieces, setPieces] = useState<{ id: number; x: number; delay: number; emoji: string; size: number }[]>([]);

  useEffect(() => {
    setPieces(
      Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 1.2,
        emoji: CONFETTI[i % CONFETTI.length],
        size: 16 + Math.random() * 22,
      })),
    );
  }, []);

  return (
    <div className="relative flex min-h-[85vh] flex-col items-center justify-center overflow-hidden px-4 pb-20 pt-24 text-center">
      {/* Confetti rain */}
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: "-10vh", x: `${p.x}vw`, opacity: 0, rotate: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0.6], rotate: 360 }}
          transition={{ duration: 3.2 + Math.random() * 2, delay: p.delay, ease: "easeIn" }}
          className="pointer-events-none absolute top-0"
          style={{ fontSize: p.size }}
        >
          {p.emoji}
        </motion.span>
      ))}

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="relative"
      >
        <div className="absolute inset-0 -m-6 rounded-full bg-green-500/20 blur-2xl" />
        <div className="relative grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-green-400 to-emerald-600 shadow-2xl shadow-green-500/40">
          <motion.div
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.35, type: "spring", stiffness: 300, damping: 15 }}
          >
            <Check size={56} strokeWidth={3.5} className="text-white" />
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <h1 className="mt-8 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Order confirmed! <span className="text-gradient">Woohoo!</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Your order <span className="font-bold text-primary">#{id?.padStart(6, "0")}</span> has
          been sent to the kitchen. Our chefs are already firing up the pans. 🔥
        </p>

        <div className="mx-auto mt-8 flex max-w-xs items-center justify-between rounded-3xl border border-border/60 bg-card p-5">
          {[
            { icon: PackageCheck, label: "Placed", active: true },
            { icon: Bike, label: "~30 min", active: false },
            { icon: Home, label: "Your door", active: false },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span
                className={`grid h-11 w-11 place-items-center rounded-2xl ${
                  s.active ? "bg-green-500/15 text-green-500" : "bg-primary/10 text-primary"
                }`}
              >
                <s.icon size={20} />
              </span>
              <span className="text-[11px] font-bold text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to={`/orders/${id}`}
            className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:brightness-110"
          >
            Track Order Live 🚴
          </Link>
          <Link
            to="/menu"
            className="rounded-full border-2 border-border px-8 py-3.5 text-sm font-bold text-muted-foreground transition-all hover:border-primary/50 hover:text-primary"
          >
            Order More
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
