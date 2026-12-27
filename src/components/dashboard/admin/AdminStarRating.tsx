import { Star } from "lucide-react";

export function AdminStarRating({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "md" | "lg";
}) {
  const starClass =
    size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const rounded = Math.round(rating);

  return (
    <span
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      className="inline-flex items-center gap-0.5"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`${starClass} ${
            index < rounded
              ? "fill-tertiary text-tertiary"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </span>
  );
}
