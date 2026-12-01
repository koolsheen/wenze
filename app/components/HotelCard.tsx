import { MapPin } from "lucide-react";
import { Link } from "react-router";
import {
  discountPercent,
  fromPrice,
  hasAvailability,
  type Hotel,
  type OfferKind,
} from "@roomi/shared";
import { usePrefs } from "~/lib/usePrefs";
import { HotelArt } from "./HotelArt";
import { KindIcon } from "./KindIcon";
import { RatingBadge, Stars } from "./Rating";

export function HotelCard({
  hotel,
  date,
  kind = "all",
  active,
  onHover,
  layout = "vertical",
}: {
  hotel: Hotel;
  date: string;
  kind?: OfferKind | "all";
  active?: boolean;
  onHover?: (id: string | null) => void;
  layout?: "vertical" | "horizontal";
}) {
  const { lang, money, t } = usePrefs();
  const offer = fromPrice(hotel, kind);
  const available = hasAvailability(hotel, date, kind);
  const discount = offer ? discountPercent(offer) : undefined;
  const kinds = Array.from(new Set(hotel.offers.map((o) => o.kind)));
  const horizontal = layout === "horizontal";

  return (
    <Link
      to={`/hotels/${hotel.slug}?date=${date}${kind !== "all" ? `&kind=${kind}` : ""}`}
      onMouseEnter={() => onHover?.(hotel.id)}
      onMouseLeave={() => onHover?.(null)}
      className={
        "group flex overflow-hidden rounded-2xl bg-white ring-1 transition hover:shadow-lg " +
        (active ? "ring-brand-600 shadow-lg " : "ring-black/5 ") +
        (horizontal ? "flex-col sm:flex-row" : "flex-col")
      }
    >
      <div className={"relative " + (horizontal ? "aspect-[16/10] sm:aspect-auto sm:w-64 sm:shrink-0" : "aspect-[16/10]")}>
        <HotelArt
          palette={hotel.palette}
          kind={offer?.kind ?? "dayroom"}
          seed={hotel.id.length + hotel.reviewCount}
          className="absolute inset-0 transition duration-500 group-hover:scale-105"
          label={hotel.name}
        />
        {discount && (
          <span className="absolute left-3 top-3 rounded-full bg-sun-400 px-2.5 py-1 text-xs font-extrabold text-ink">
            -{discount}%
          </span>
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          {t("common.sample")}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Stars count={hotel.stars} />
            <h3 className="truncate text-base font-bold group-hover:text-brand-700">{hotel.name}</h3>
            <p className="flex items-center gap-1 text-sm text-muted">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {hotel.neighbourhood}
            </p>
          </div>
          <RatingBadge rating={hotel.rating} lang={lang} compact />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {kinds.map((k) => (
            <span key={k} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-800">
              <KindIcon kind={k} className="h-3.5 w-3.5" aria-hidden />
              {t(`kindOne.${k}`)}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between pt-2">
          {available ? (
            <span className="text-xs text-muted">
              {offer && `${offer.durationHours} h · ${offer.slots[0]}–${offer.slots[offer.slots.length - 1]}`}
            </span>
          ) : (
            <span className="text-xs font-semibold text-red-600">{t("search.soldOut")}</span>
          )}
          {offer && (
            <span className="text-right">
              <span className="block text-xs text-muted">{t("search.from")}</span>
              <span className="text-lg font-extrabold">{money(offer.price, hotel.currency)}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
