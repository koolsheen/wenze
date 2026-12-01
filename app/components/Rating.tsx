import { Star } from "lucide-react";
import { ratingLabel, type Lang } from "@roomi/shared";

export function RatingBadge({ rating, reviews, lang, compact }: { rating: number; reviews?: number; lang: Lang; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <span className="rounded-md bg-brand-600 px-1.5 py-0.5 text-xs font-bold text-white">{rating.toFixed(1)}</span>
      {!compact && <span className="font-semibold">{ratingLabel(lang, rating)}</span>}
      {reviews != null && <span className="text-muted">({reviews})</span>}
    </span>
  );
}

export function Stars({ count }: { count: number }) {
  return (
    <span className="inline-flex" aria-label={`${count} stars`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="h-3 w-3 fill-sun-400 text-sun-400" />
      ))}
    </span>
  );
}
