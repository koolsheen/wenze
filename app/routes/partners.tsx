import { CheckCircle2, Mail } from "lucide-react";
import { HotelArt } from "~/components/HotelArt";
import { usePrefs } from "~/lib/usePrefs";

export function meta() {
  return [{ title: "List your hotel · Roomi" }];
}

export default function Partners() {
  const { t } = usePrefs();
  return (
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-2">
      <div>
        <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">{t("partners.title")}</h1>
        <p className="mt-4 text-lg text-muted">{t("partners.body")}</p>
        <ul className="mt-6 space-y-3">
          {(["partners.point1", "partners.point2", "partners.point3"] as const).map((k) => (
            <li key={k} className="flex items-start gap-2 font-semibold">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
              {t(k)}
            </li>
          ))}
        </ul>
        {/* TODO: replace with the real partnerships address before launch. */}
        <a
          href="mailto:partners@example.com?subject=Roomi%20partner"
          className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-4 font-extrabold text-white hover:bg-brand-700"
        >
          <Mail className="h-5 w-5" aria-hidden /> {t("partners.cta")}
        </a>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <HotelArt palette={["#0E7C66", "#F4A340"]} kind="dayroom" seed={1} className="aspect-square rounded-3xl" />
        <HotelArt palette={["#1F3A5F", "#E07A5F"]} kind="pool" seed={2} className="mt-10 aspect-square rounded-3xl" />
        <HotelArt palette={["#9C4221", "#F6E05E"]} kind="spa" seed={3} className="-mt-10 aspect-square rounded-3xl" />
        <HotelArt palette={["#2A7F9E", "#F6D186"]} kind="workspace" seed={4} className="aspect-square rounded-3xl" />
      </div>
    </div>
  );
}
