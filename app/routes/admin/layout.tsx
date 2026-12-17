import { BedDouble, CalendarCheck, CalendarRange, ExternalLink, Globe, LayoutDashboard, LogOut, Users } from "lucide-react";
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router";
import { can, LANGS, type Lang } from "@roomi/shared";
import { Logo } from "~/components/Logo";
import { BackOfficeProvider, useBackOffice, useBoT } from "~/admin/context";

export function meta() {
  return [{ title: "Back office · Roomi" }, { name: "robots", content: "noindex" }];
}

export default function AdminLayout() {
  return (
    <BackOfficeProvider>
      <Shell />
    </BackOfficeProvider>
  );
}

export function LangSwitch() {
  const { lang, setLang, bt } = useBoT();
  return (
    <label className="flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1.5 text-sm">
      <Globe className="h-4 w-4 text-muted" aria-hidden />
      <span className="sr-only">{bt("bo.language")}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="cursor-pointer bg-transparent font-semibold outline-none">
        {LANGS.map((l) => (
          <option key={l.id} value={l.id}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Shell() {
  const { state, user, signOut } = useBackOffice();
  const { bt } = useBoT();
  const { pathname } = useLocation();
  const onLogin = pathname.replace(/\/$/, "") === "/admin/login";

  if (!state) return <p className="p-10 text-center text-muted">{bt("bo.loading")}</p>;
  if (onLogin) return <Outlet />;
  if (!user) return <Navigate to="/admin/login" replace />;

  const nav = [
    { to: "/admin", label: bt("nav.dashboard"), icon: LayoutDashboard, end: true, show: true },
    { to: "/admin/bookings", label: bt("nav.bookings"), icon: CalendarCheck, show: true },
    { to: "/admin/hotels", label: bt("nav.hotels"), icon: BedDouble, show: true },
    { to: "/admin/availability", label: bt("nav.availability"), icon: CalendarRange, show: can(user, "availability.manage") },
    { to: "/admin/users", label: bt("nav.users"), icon: Users, show: can(user, "users.manage") },
  ].filter((n) => n.show);

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-line bg-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-5 py-4">
          <Link to="/admin" aria-label={bt("bo.title")}>
            <Logo />
          </Link>
          <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Back office</span>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold ${
                  isActive ? "bg-brand-50 text-brand-700" : "text-muted hover:bg-sand hover:text-ink"
                }`
              }
            >
              <n.icon className="h-4 w-4" aria-hidden />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-line p-4 text-sm md:block">
          <p className="font-bold">{user.name}</p>
          <p className="text-muted">{bt(`role.${user.role}`)}</p>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-2 border-b border-line bg-white/80 px-4 py-3 md:px-8">
          <p className="text-sm md:hidden">
            <span className="font-bold">{user.name}</span> · <span className="text-muted">{bt(`role.${user.role}`)}</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <LangSwitch />
            <Link to="/" className="hidden items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:text-ink sm:flex">
              <ExternalLink className="h-4 w-4" aria-hidden /> {bt("bo.viewSite")}
            </Link>
            <button onClick={signOut} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:text-ink">
              <LogOut className="h-4 w-4" aria-hidden /> {bt("bo.signOut")}
            </button>
          </div>
        </header>
        <p className="bg-sun-100 px-4 py-2 text-xs font-semibold text-ink md:px-8">{bt("bo.demoBanner")}</p>
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
