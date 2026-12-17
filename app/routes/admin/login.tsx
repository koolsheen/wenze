import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Logo } from "~/components/Logo";
import { useBackOffice, useBoT } from "~/admin/context";
import { btnPrimary, inputCls } from "~/admin/ui";
import { LangSwitch } from "./layout";

export function meta() {
  return [{ title: "Sign in · Roomi back office" }, { name: "robots", content: "noindex" }];
}

export default function AdminLogin() {
  const { state, user, signIn } = useBackOffice();
  const { bt } = useBoT();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  if (!state) return null;
  if (user) return <Navigate to="/admin" replace />;

  const go = (id: string) => {
    signIn(id);
    navigate("/admin");
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = state.users.find((x) => x.active && x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u) return setError(true);
    go(u.id);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <Logo />
        <LangSwitch />
      </div>
      <h1 className="text-2xl font-extrabold">{bt("login.title")}</h1>
      <p className="mt-1 text-sm text-muted">{bt("login.subtitle")}</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold">{bt("login.email")}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(false);
            }}
            className={inputCls}
            autoComplete="username"
          />
        </label>
        {error && <p className="text-sm font-semibold text-red-600">{bt("login.unknown")}</p>}
        <button type="submit" className={`${btnPrimary} w-full`}>
          {bt("login.submit")}
        </button>
      </form>
      <h2 className="mt-10 text-xs font-bold uppercase tracking-wide text-muted">{bt("login.demoAccounts")}</h2>
      <div className="mt-3 space-y-2">
        {state.users
          .filter((u) => u.active)
          .map((u) => (
            <button
              key={u.id}
              onClick={() => go(u.id)}
              className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left ring-1 ring-black/5 hover:ring-brand-600"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700">
                {u.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{u.name}</span>
                <span className="block truncate text-xs text-muted">{u.email}</span>
              </span>
              <span className="text-right text-xs">
                <span className="block font-bold">{bt(`role.${u.role}`)}</span>
              </span>
            </button>
          ))}
      </div>
      <p className="mt-6 text-xs text-muted">{bt("bo.demoBanner")}</p>
    </div>
  );
}
