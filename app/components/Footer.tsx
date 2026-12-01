import { Link } from "react-router";
import { CITIES } from "@roomi/shared";
import { usePrefs } from "~/lib/usePrefs";
import { Logo } from "./Logo";

export function Footer() {
  const { lang, t } = usePrefs();
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo className="text-ink" />
          <p className="mt-3 max-w-sm text-sm text-muted">{t("brand.tagline")}</p>
          <p className="mt-2 text-sm text-muted">{t("footer.markets")}</p>
        </div>
        <div>
          <h3 className="text-sm font-bold">{t("home.citiesTitle")}</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {CITIES.map((c) => (
              <li key={c.id}>
                <Link to={`/search?city=${c.id}`} className="hover:text-ink">
                  {c.name[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">Roomi</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link to="/partners" className="hover:text-ink">
                {t("nav.partners")}
              </Link>
            </li>
            <li>
              <Link to="/bookings" className="hover:text-ink">
                {t("nav.bookings")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} Roomi. {t("footer.rights")} · {t("common.sampleData")}
      </div>
    </footer>
  );
}
