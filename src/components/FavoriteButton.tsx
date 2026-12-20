import { Heart } from "lucide-react";
import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function FavoriteButton({
  foodId,
  className,
  size = 17,
}: {
  foodId: number;
  className?: string;
  size?: number;
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const utils = trpc.useUtils();
  const { data: favIds } = trpc.favorite.ids.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const favorited = favIds?.includes(foodId) ?? false;

  const toggle = trpc.favorite.toggle.useMutation({
    onSuccess: (res) => {
      utils.favorite.ids.invalidate();
      utils.favorite.list.invalidate();
      toast.success(res.favorited ? "Added to favorites" : "Removed from favorites", {
        icon: res.favorited ? "❤️" : "💔",
      });
    },
  });

  return (
    <button
      type="button"
      aria-label="Toggle favorite"
      className={cn(
        "grid place-items-center rounded-full p-2 transition-all duration-300",
        "bg-black/35 backdrop-blur-md hover:bg-black/55 hover:scale-110 active:scale-90",
        className,
      )}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isAuthenticated) {
          toast.info("Sign in to save favorites");
          navigate("/login");
          return;
        }
        toggle.mutate({ foodId });
      }}
    >
      <Heart
        size={size}
        className={cn(
          "transition-all duration-300",
          favorited ? "fill-red-500 text-red-500 scale-110" : "text-white",
        )}
      />
    </button>
  );
}
