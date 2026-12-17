import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { boT, type BackOfficeUser, type BoMessageKey } from "@roomi/shared";
import { usePrefs } from "~/lib/usePrefs";
import { AccessError, loadSessionUserId, loadState, resetState, saveSessionUserId, saveState, type BackOfficeState } from "./store";

interface Ctx {
  state: BackOfficeState | null;
  user: BackOfficeUser | null;
  /** Apply a mutation from ./store. Returns false when the user is not allowed. */
  apply: (fn: (s: BackOfficeState, u: BackOfficeUser) => BackOfficeState) => boolean;
  signIn: (userId: string) => void;
  signOut: () => void;
  reset: () => void;
}

const BackOfficeContext = createContext<Ctx | null>(null);

export function BackOfficeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BackOfficeState | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    setState(loadState());
    setUserId(loadSessionUserId());
  }, []);

  const user = useMemo(() => {
    const u = state?.users.find((x) => x.id === userId);
    return u && u.active ? u : null;
  }, [state, userId]);

  const apply = useCallback<Ctx["apply"]>(
    (fn) => {
      if (!state || !user) return false;
      try {
        const next = fn(state, user);
        saveState(next);
        setState(next);
        return true;
      } catch (e) {
        if (e instanceof AccessError) return false;
        throw e;
      }
    },
    [state, user],
  );

  const value = useMemo<Ctx>(
    () => ({
      state,
      user,
      apply,
      signIn: (id) => {
        saveSessionUserId(id);
        setUserId(id);
      },
      signOut: () => {
        saveSessionUserId(null);
        setUserId(null);
      },
      reset: () => setState(resetState()),
    }),
    [state, user, apply],
  );

  return <BackOfficeContext.Provider value={value}>{children}</BackOfficeContext.Provider>;
}

export function useBackOffice() {
  const ctx = useContext(BackOfficeContext);
  if (!ctx) throw new Error("useBackOffice must be used inside BackOfficeProvider");
  return ctx;
}

/** Signed-in screens only: the layout guarantees state and user are set. */
export function useSignedIn() {
  const ctx = useBackOffice();
  return { ...ctx, state: ctx.state!, user: ctx.user! };
}

export function useBoT() {
  const { lang, setLang } = usePrefs();
  const bt = useCallback((key: BoMessageKey, vars?: Record<string, string | number>) => boT(lang, key, vars), [lang]);
  return { lang, setLang, bt };
}
