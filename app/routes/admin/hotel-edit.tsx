import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import {
  AMENITY_LABELS,
  CITIES,
  COUNTRIES,
  OFFER_KINDS,
  allowedHotelTransitions,
  can,
  canAccessHotel,
  canEditHotel,
  getCity,
  t as guestT,
  type AmenityKey,
  type CurrencyCode,
  type HotelStatus,
  type OfferKind,
} from "@roomi/shared";
import { useBoT, useSignedIn } from "~/admin/context";
import { deleteHotel, newHotelId, saveHotel, setHotelStatus, type ManagedHotel, type ManagedOffer } from "~/admin/store";
import { btnDanger, btnPrimary, btnSecondary, Card, Field, HotelStatusBadge, inputCls, NotAllowed, PageTitle } from "~/admin/ui";

const AMENITIES = Object.keys(AMENITY_LABELS) as AmenityKey[];
const CURRENCIES: CurrencyCode[] = ["USD", "CDF", "ZAR"];
const PALETTES: [string, string][] = [
  ["#0E7C66", "#F4A340"],
  ["#1F3A5F", "#E07A5F"],
  ["#9C4221", "#F6E05E"],
  ["#2A7F9E", "#F6D186"],
];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Offers are edited with start times as free text, then parsed on save. */
type OfferDraft = ManagedOffer & { slotsText: string };

function emptyHotel(): ManagedHotel {
  const city = CITIES[0];
  return {
    id: newHotelId(),
    slug: "",
    name: "",
    cityId: city.id,
    neighbourhood: "",
    address: "",
    stars: 3,
    rating: 0,
    reviewCount: 0,
    lat: city.lat,
    lng: city.lng,
    currency: COUNTRIES[city.country].defaultCurrency,
    amenities: ["wifi", "aircon"],
    description: { en: "", fr: "" },
    highlights: [],
    palette: PALETTES[Math.floor(Math.random() * PALETTES.length)],
    offers: [],
    sample: false,
    status: "draft",
    updatedAt: new Date().toISOString(),
  };
}

function emptyOffer(kind: OfferKind = "dayroom"): OfferDraft {
  return {
    id: `o${Date.now().toString(36)}`,
    kind,
    name: { en: "", fr: "" },
    description: { en: "", fr: "" },
    durationHours: 4,
    slots: [],
    slotsText: "09:00, 12:00, 15:00",
    price: 0,
    maxGuests: 2,
    includes: [],
    unitsPerSlot: 3,
    active: true,
  };
}

export default function AdminHotelEdit() {
  const { id } = useParams();
  const isNew = !id;
  const { state, user, apply } = useSignedIn();
  const { bt, lang } = useBoT();
  const navigate = useNavigate();
  const stored = state.hotels.find((h) => h.id === id);

  const [hotel, setHotel] = useState<ManagedHotel | null>(null);
  const [offers, setOffers] = useState<OfferDraft[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const h = stored ?? (isNew ? emptyHotel() : null);
    setHotel(h);
    setOffers(h ? h.offers.map((o) => ({ ...o, slotsText: o.slots.join(", ") })) : []);
    setErrors({});
    // Reload only when switching hotels, not on every save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (isNew ? !can(user, "hotels.create") : !stored || !canAccessHotel(user, stored.id)) return <NotAllowed notFound={!isNew} />;
  if (!hotel) return null;
  const editable = isNew || canEditHotel(user, hotel.id);

  const set = <K extends keyof ManagedHotel>(k: K, v: ManagedHotel[K]) => {
    setSaved(false);
    setHotel({ ...hotel, [k]: v });
  };
  const setOffer = (i: number, patch: Partial<OfferDraft>) => {
    setSaved(false);
    setOffers(offers.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!hotel.name.trim()) errs.name = bt("bo.required");
    if (!hotel.address.trim()) errs.address = bt("bo.required");
    const parsed: ManagedOffer[] = offers.map(({ slotsText, ...o }, i) => {
      const slots = slotsText
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (!slots.length || !slots.every((s) => TIME.test(s))) errs[`o${i}.slots`] = bt("hotel.err.slots");
      if (!o.name.en.trim() && !o.name.fr.trim()) errs[`o${i}.name`] = bt("bo.required");
      for (const k of ["price", "durationHours", "maxGuests", "unitsPerSlot"] as const) {
        if (!(Number(o[k]) > 0)) errs[`o${i}.${k}`] = bt("hotel.err.number");
      }
      // A missing translation falls back to the other language.
      const name = { en: o.name.en.trim() || o.name.fr.trim(), fr: o.name.fr.trim() || o.name.en.trim() };
      const description = { en: o.description.en.trim() || o.description.fr.trim(), fr: o.description.fr.trim() || o.description.en.trim() };
      return { ...o, name, description, slots: [...new Set(slots)].sort(), nightPrice: o.nightPrice || undefined };
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const city = getCity(hotel.cityId);
    const next: ManagedHotel = {
      ...hotel,
      name: hotel.name.trim(),
      description: {
        en: hotel.description.en.trim() || hotel.description.fr.trim(),
        fr: hotel.description.fr.trim() || hotel.description.en.trim(),
      },
      lat: isNew && city ? city.lat : hotel.lat,
      lng: isNew && city ? city.lng : hotel.lng,
      offers: parsed,
    };
    if (apply((s, u) => saveHotel(s, u, next))) {
      setSaved(true);
      if (isNew) navigate(`/admin/hotels/${next.id}`, { replace: true });
    }
  };

  const transitions = isNew ? [] : allowedHotelTransitions(user, hotel.id, stored!.status);
  const changeStatus = (to: HotelStatus) => apply((s, u) => setHotelStatus(s, u, hotel.id, to));
  const remove = () => {
    if (!window.confirm(bt("hotel.deleteConfirm", { name: hotel.name }))) return;
    if (apply((s, u) => deleteHotel(s, u, hotel.id))) navigate("/admin/hotels");
  };

  return (
    <form onSubmit={save}>
      <PageTitle
        actions={
          <>
            <Link to="/admin/hotels" className={btnSecondary}>
              {bt("bo.back")}
            </Link>
            {editable && (
              <button type="submit" className={btnPrimary}>
                {isNew ? bt("hotel.create") : bt("bo.save")}
              </button>
            )}
          </>
        }
      >
        {isNew ? bt("hotel.newTitle") : hotel.name}
      </PageTitle>
      {saved && <p className="-mt-3 mb-4 text-sm font-semibold text-brand-700">{bt("bo.saved")}</p>}

      {!isNew && (
        <Card className="mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-bold">{bt("hotel.status")}</span>
            <HotelStatusBadge status={stored!.status} />
            <div className="ml-auto flex flex-wrap gap-2">
              {transitions.map((to) => (
                <button key={to} type="button" className={btnSecondary} onClick={() => changeStatus(to)}>
                  {bt(`hotels.to.${to}`)}
                </button>
              ))}
              {can(user, "hotels.delete") && (
                <button type="button" className={btnDanger} onClick={remove}>
                  <Trash2 className="h-4 w-4" aria-hidden /> {bt("bo.delete")}
                </button>
              )}
            </div>
          </div>
          {user.role === "owner" && (stored!.status === "draft" || stored!.status === "rejected") && (
            <p className="mt-2 text-sm text-muted">{bt("hotels.reviewNote")}</p>
          )}
          {stored!.sample && <p className="mt-2 text-xs text-muted">{bt("hotel.sampleNote")}</p>}
        </Card>
      )}

      <fieldset disabled={!editable} className="space-y-6">
        <Card>
          <h2 className="mb-4 font-bold">{bt("hotel.details")}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={bt("hotel.name")} error={errors.name}>
              <input className={inputCls} value={hotel.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label={bt("hotel.city")}>
              <select
                className={inputCls}
                value={hotel.cityId}
                onChange={(e) => {
                  const city = getCity(e.target.value)!;
                  setHotel({ ...hotel, cityId: city.id, currency: COUNTRIES[city.country].defaultCurrency });
                }}
              >
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name[lang]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={bt("hotel.neighbourhood")}>
              <input className={inputCls} value={hotel.neighbourhood} onChange={(e) => set("neighbourhood", e.target.value)} />
            </Field>
            <Field label={bt("hotel.address")} error={errors.address}>
              <input className={inputCls} value={hotel.address} onChange={(e) => set("address", e.target.value)} />
            </Field>
            <Field label={bt("hotel.stars")}>
              <select className={inputCls} value={hotel.stars} onChange={(e) => set("stars", Number(e.target.value) as ManagedHotel["stars"])}>
                {[2, 3, 4, 5].map((s) => (
                  <option key={s} value={s}>
                    {"★".repeat(s)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={bt("hotel.currency")}>
              <select className={inputCls} value={hotel.currency} onChange={(e) => set("currency", e.target.value as CurrencyCode)}>
                {CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label={bt("hotel.descEn")}>
              <textarea
                rows={3}
                className={inputCls}
                value={hotel.description.en}
                onChange={(e) => set("description", { ...hotel.description, en: e.target.value })}
              />
            </Field>
            <Field label={bt("hotel.descFr")}>
              <textarea
                rows={3}
                className={inputCls}
                value={hotel.description.fr}
                onChange={(e) => set("description", { ...hotel.description, fr: e.target.value })}
              />
            </Field>
          </div>
          <p className="mb-2 mt-4 text-sm font-semibold">{bt("hotel.amenities")}</p>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => {
              const on = hotel.amenities.includes(a);
              return (
                <label
                  key={a}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-sm font-semibold ${
                    on ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    onChange={() => set("amenities", on ? hotel.amenities.filter((x) => x !== a) : [...hotel.amenities, a])}
                  />
                  {AMENITY_LABELS[a][lang]}
                </label>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center">
            <h2 className="font-bold">{bt("hotel.offers")}</h2>
            {editable && (
              <button type="button" className={`${btnSecondary} ml-auto`} onClick={() => setOffers([...offers, emptyOffer()])}>
                <Plus className="h-4 w-4" aria-hidden /> {bt("hotel.addOffer")}
              </button>
            )}
          </div>
          {offers.length === 0 && <p className="text-sm text-muted">{bt("hotel.offer.none")}</p>}
          <div className="space-y-4">
            {offers.map((o, i) => (
              <div key={o.id} className="rounded-xl border border-line p-4">
                <div className="grid gap-3 md:grid-cols-4">
                  <Field label={bt("hotel.offer.kind")}>
                    <select className={inputCls} value={o.kind} onChange={(e) => setOffer(i, { kind: e.target.value as OfferKind })}>
                      {OFFER_KINDS.map((k) => (
                        <option key={k} value={k}>
                          {guestT(lang, `kind.${k}`)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={bt("hotel.offer.nameEn")} error={errors[`o${i}.name`]}>
                    <input className={inputCls} value={o.name.en} onChange={(e) => setOffer(i, { name: { ...o.name, en: e.target.value } })} />
                  </Field>
                  <Field label={bt("hotel.offer.nameFr")}>
                    <input className={inputCls} value={o.name.fr} onChange={(e) => setOffer(i, { name: { ...o.name, fr: e.target.value } })} />
                  </Field>
                  <Field label={bt("hotel.offer.active")}>
                    <select className={inputCls} value={o.active ? "1" : "0"} onChange={(e) => setOffer(i, { active: e.target.value === "1" })}>
                      <option value="1">{bt("bo.yes")}</option>
                      <option value="0">{bt("bo.no")}</option>
                    </select>
                  </Field>
                  <div className="md:col-span-2">
                    <Field label={bt("hotel.offer.descEn")}>
                      <input
                        className={inputCls}
                        value={o.description.en}
                        onChange={(e) => setOffer(i, { description: { ...o.description, en: e.target.value } })}
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-2">
                    <Field label={bt("hotel.offer.descFr")}>
                      <input
                        className={inputCls}
                        value={o.description.fr}
                        onChange={(e) => setOffer(i, { description: { ...o.description, fr: e.target.value } })}
                      />
                    </Field>
                  </div>
                  <div className="md:col-span-2">
                    <Field label={bt("hotel.offer.slots")} help={bt("hotel.offer.slotsHelp")} error={errors[`o${i}.slots`]}>
                      <input className={inputCls} value={o.slotsText} onChange={(e) => setOffer(i, { slotsText: e.target.value })} />
                    </Field>
                  </div>
                  <Field label={bt("hotel.offer.duration")} error={errors[`o${i}.durationHours`]}>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      className={inputCls}
                      value={o.durationHours}
                      onChange={(e) => setOffer(i, { durationHours: Number(e.target.value) })}
                    />
                  </Field>
                  <Field label={bt("hotel.offer.units")} error={errors[`o${i}.unitsPerSlot`]}>
                    <input
                      type="number"
                      min={1}
                      className={inputCls}
                      value={o.unitsPerSlot}
                      onChange={(e) => setOffer(i, { unitsPerSlot: Number(e.target.value) })}
                    />
                  </Field>
                  <Field label={`${bt("hotel.offer.price")} (${hotel.currency})`} error={errors[`o${i}.price`]}>
                    <input type="number" min={0} className={inputCls} value={o.price} onChange={(e) => setOffer(i, { price: Number(e.target.value) })} />
                  </Field>
                  <Field label={bt("hotel.offer.nightPrice")}>
                    <input
                      type="number"
                      min={0}
                      className={inputCls}
                      value={o.nightPrice ?? ""}
                      onChange={(e) => setOffer(i, { nightPrice: e.target.value ? Number(e.target.value) : undefined })}
                    />
                  </Field>
                  <Field label={bt("hotel.offer.maxGuests")} error={errors[`o${i}.maxGuests`]}>
                    <input
                      type="number"
                      min={1}
                      className={inputCls}
                      value={o.maxGuests}
                      onChange={(e) => setOffer(i, { maxGuests: Number(e.target.value) })}
                    />
                  </Field>
                  {editable && (
                    <div className="flex items-end">
                      <button type="button" className={btnDanger} onClick={() => setOffers(offers.filter((_, j) => j !== i))}>
                        <Trash2 className="h-4 w-4" aria-hidden /> {bt("hotel.removeOffer")}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </fieldset>
    </form>
  );
}
