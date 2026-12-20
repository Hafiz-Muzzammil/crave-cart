import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  size = 14,
  className,
}: {
  rating: number;
  size?: number;
  className?: string;
}) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.4;
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: 5 }).map((_, i) => {
        if (i < full)
          return <Star key={i} size={size} className="fill-amber-400 text-amber-400" />;
        if (i === full && half)
          return (
            <span key={i} className="relative inline-flex" style={{ width: size, height: size }}>
              <Star size={size} className="absolute text-amber-400/30" />
              <StarHalf size={size} className="absolute fill-amber-400 text-amber-400" />
            </span>
          );
        return <Star key={i} size={size} className="text-amber-400/30" />;
      })}
    </div>
  );
}

export function InteractiveStars({
  value,
  onChange,
  size = 28,
}: {
  value: number;
  onChange: (v: number) => void;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          className="transition-transform hover:scale-125 active:scale-95"
          aria-label={`Rate ${i + 1} stars`}
        >
          <Star
            size={size}
            className={
              i < value
                ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
                : "text-muted-foreground/40 hover:text-amber-300"
            }
          />
        </button>
      ))}
    </div>
  );
}
