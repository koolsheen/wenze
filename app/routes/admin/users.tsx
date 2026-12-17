import { useState } from "react";
import { Plus } from "lucide-react";
import { can, ROLES, type BackOfficeUser, type Role } from "@roomi/shared";
import { useBoT, useSignedIn } from "~/admin/context";
import { saveUser, validateUser, type UserError } from "~/admin/store";
import { btnPrimary, btnSecondary, Card, Field, inputCls, NotAllowed, PageTitle } from "~/admin/ui";

export default function AdminUsers() {
  const { state, user, apply } = useSignedIn();
  const { bt } = useBoT();
  const [draft, setDraft] = useState<BackOfficeUser | null>(null);
  const [error, setError] = useState<UserError | null>(null);

  if (!can(user, "users.manage")) return <NotAllowed />;

  const hotelName = (id: string) => state.hotels.find((h) => h.id === id)?.name ?? id;
  const edit = (u: BackOfficeUser) => {
    setDraft({ ...u });
    setError(null);
  };
  const commit = (u: BackOfficeUser) => {
    const err = validateUser(state, user, u);
    setError(err);
    if (err) return false;
    return apply((s, a) => saveUser(s, a, u));
  };
  const errText = (e: UserError) => (e === "required" ? bt("bo.required") : bt(`users.${e}`));

  return (
    <>
      <PageTitle
        actions={
          <button
            className={btnPrimary}
            onClick={() => edit({ id: `u-${Date.now().toString(36)}`, name: "", email: "", role: "owner", hotelIds: [], active: true })}
          >
            <Plus className="h-4 w-4" aria-hidden /> {bt("users.add")}
          </button>
        }
      >
        {bt("users.title")}
      </PageTitle>

      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {ROLES.map((r) => (
          <Card key={r} className="p-4">
            <p className="font-bold">{bt(`role.${r}`)}</p>
            <p className="mt-1 text-sm text-muted">{bt(`role.${r}.desc`)}</p>
          </Card>
        ))}
      </div>

      {draft && (
        <Card className="mb-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (commit(draft)) setDraft(null);
            }}
          >
            <div className="grid gap-4 md:grid-cols-3">
              <Field label={bt("users.name")}>
                <input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </Field>
              <Field label={bt("users.email")}>
                <input type="email" className={inputCls} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              </Field>
              <Field label={bt("users.role")}>
                <select className={inputCls} value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as Role })}>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {bt(`role.${r}`)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {draft.role === "owner" && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold">{bt("users.hotels")}</p>
                <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                  {state.hotels.map((h) => (
                    <label key={h.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={draft.hotelIds.includes(h.id)}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hotelIds: e.target.checked ? [...draft.hotelIds, h.id] : draft.hotelIds.filter((x) => x !== h.id),
                          })
                        }
                      />
                      {h.name}
                    </label>
                  ))}
                </div>
              </div>
            )}
            {error && <p className="mt-3 text-sm font-semibold text-red-600">{errText(error)}</p>}
            <div className="mt-4 flex gap-2">
              <button type="submit" className={btnPrimary}>
                {bt("bo.save")}
              </button>
              <button type="button" className={btnSecondary} onClick={() => setDraft(null)}>
                {bt("bo.cancel")}
              </button>
            </div>
          </form>
        </Card>
      )}

      {error && !draft && <p className="mb-3 text-sm font-semibold text-red-600">{errText(error)}</p>}
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">{bt("users.name")}</th>
              <th className="px-4 py-3">{bt("users.role")}</th>
              <th className="px-4 py-3">{bt("users.hotels")}</th>
              <th className="px-4 py-3">{bt("users.active")}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {state.users.map((u) => (
              <tr key={u.id} className={u.active ? "" : "opacity-60"}>
                <td className="px-4 py-3">
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3">{bt(`role.${u.role}`)}</td>
                <td className="px-4 py-3 text-muted">{u.role === "owner" ? u.hotelIds.map(hotelName).join(", ") : bt("bo.all")}</td>
                <td className="px-4 py-3">{u.active ? bt("users.active") : bt("users.inactive")}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button className={btnSecondary} onClick={() => edit(u)}>
                      {bt("users.edit")}
                    </button>
                    {u.id !== user.id && (
                      <button className={btnSecondary} onClick={() => commit({ ...u, active: !u.active })}>
                        {u.active ? bt("users.disable") : bt("users.enable")}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
