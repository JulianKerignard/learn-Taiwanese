"use client";

import { useEffect, useRef, useState } from "react";
import { checkUser, connectAccount, flushSync, login, setConnected } from "@/lib/sync";
import IntentLink from "@/components/IntentLink";
import SyncStatus, { SyncErrorDetail } from "@/components/SyncStatus";
import { langHref, type LanguageSegment } from "@/lib/language";

/** The server states its own refusals; this one is for when it said nothing. */
function unreachableReason(): string {
  if (!navigator.onLine) return "Pas de connexion internet. Ta progression reste dans ce navigateur.";
  return "Le serveur ne répond pas. Réessaie dans un instant.";
}

/** Who is learning, in the corner of every page: sign in, sign out, state of the last save. */
export default function Account({ lang }: { lang: LanguageSegment }) {
  const [user, setUser] = useState<{ id: number; username: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  /** The name no account has, once the server has said so. */
  const [unknown, setUnknown] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkUser().then((u) => {
      setUser(u);
      // Pull on every visit, not at login only: another device may have saved.
      if (u) void connectAccount(u.id);
    });
  }, []);

  // Closes like any popover: Escape, or a press elsewhere.
  useEffect(() => {
    if (!open) return;
    const box = root.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      box?.querySelector("button")?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!box?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  async function handleLogin(create = false) {
    // The server's own rule: a two-letter account could not sign back in.
    if (name.trim().length < 2) {
      setError("2 caractères minimum");
      return;
    }
    setLoading(true);
    setError("");
    const { user: u, error: reason, unknown: free } = await login(name.trim(), create);
    if (u) {
      setUser(u);
      setOpen(false);
      setName("");
      await connectAccount(u.id, true);
      window.location.reload();
    } else if (free) {
      setUnknown(free);
    } else {
      setError(reason ?? unreachableReason());
    }
    setLoading(false);
  }

  async function handleLogout() {
    setError("");
    // The last seconds of work are still queued, and need the session to go out.
    await flushSync();
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      setError("Déconnexion impossible\u00a0: le serveur ne répond pas. Tu es toujours connecté.");
      return;
    }
    setConnected(false);
    setUser(null);
    window.location.reload();
  }

  return (
    <div ref={root} className="flex min-w-0 items-center sm:relative">
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setError("");
          setUnknown("");
        }}
        aria-expanded={open}
        aria-controls="account"
        className="group tap-target flex min-w-0 cursor-pointer items-center gap-1.5 text-sm font-semibold text-ink hover:text-spot"
      >
        {user ? (
          <>
            {/* Names run to 32 characters. On a phone, a save that failed takes the name's place. */}
            <span className="max-w-[6.5rem] min-w-0 truncate group-has-data-failed:max-sm:hidden">{user.username}</span>
            <SyncStatus />
          </>
        ) : (
          <span className="underline decoration-1 underline-offset-4">Connexion</span>
        )}
      </button>

      {open && (
        <div
          id="account"
          // Unfolds from the bar: as wide as a phone, a corner of a wider screen.
          className="absolute top-full right-0 z-50 border-ink bg-white p-5 max-sm:left-0 max-sm:border-b-[1.5px] sm:w-84 sm:rounded-md sm:border-[1.5px]"
        >
          {user ? (
            <>
              <p className="font-bold wrap-break-word">{user.username}</p>
              <SyncErrorDetail />
              <div className="ruled mt-3">
                <IntentLink href={langHref(lang, "/progress")} onClick={() => setOpen(false)} className="block py-3 font-semibold hover:text-spot">
                  Ta progression
                </IntentLink>
                <IntentLink href={langHref(lang, "/progress#reglages")} onClick={() => setOpen(false)} className="block py-3 font-semibold hover:text-spot">
                  Réglages
                </IntentLink>
                <button type="button" onClick={handleLogout} className="block w-full cursor-pointer py-3 text-left font-semibold hover:text-spot">
                  Se déconnecter
                </button>
              </div>
            </>
          ) : unknown ? (
            <>
              <p className="font-bold wrap-break-word">Aucun compte ne s’appelle «&nbsp;{unknown} ».</p>
              <p className="mt-1">S’il est nouveau, crée-le&nbsp;: ce que tu as fait dans ce navigateur y sera enregistré.</p>
              {error && <Refusal>{error}</Refusal>}
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" autoFocus disabled={loading} onClick={() => void handleLogin(true)} className="btn-primary">
                  {loading ? "Création…" : "Créer ce compte"}
                </button>
                <button type="button" onClick={() => setUnknown("")} className="btn-secondary">
                  Corriger le nom
                </button>
              </div>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleLogin();
              }}
            >
              <label htmlFor="login-name" className="mb-1.5 block font-bold">
                Ton nom de compte
              </label>
              <input
                id="login-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                aria-describedby={error ? "login-error login-help" : "login-help"}
                aria-invalid={error ? true : undefined}
                className="field"
                autoFocus
              />
              {error && <Refusal id="login-error">{error}</Refusal>}
              <button type="submit" disabled={loading} className="btn-primary mt-3 w-full">
                {loading ? "Connexion…" : "Me connecter"}
              </button>
              <p id="login-help" className="mt-3 text-sm text-soft">
                Pour retrouver ta progression sur tous tes appareils. Pas encore de compte&nbsp;? Choisis un nom. Il n’y a pas de mot
                de passe&nbsp;: quiconque connaît ce nom peut ouvrir le compte.
              </p>
            </form>
          )}
          {user && error && <Refusal>{error}</Refusal>}
        </div>
      )}
    </div>
  );
}

function Refusal({ id, children }: { id?: string; children: string }) {
  return (
    <p id={id} role="alert" className="mt-2 text-sm font-semibold text-pen">
      {children}
    </p>
  );
}
