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

  async function handleLogin() {
    // The server's own rule: a two-letter account could not sign back in.
    if (name.trim().length < 2) {
      setError("2 caractères minimum");
      return;
    }
    setLoading(true);
    setError("");
    const { user: u, error: reason } = await login(name.trim());
    if (u) {
      setUser(u);
      setOpen(false);
      setName("");
      await connectAccount(u.id, true);
      window.location.reload();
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
      setError("Déconnexion impossible : le serveur ne répond pas. Tu es toujours connecté.");
      return;
    }
    setConnected(false);
    setUser(null);
    window.location.reload();
  }

  return (
    <div ref={root} className="relative flex min-w-0 items-center">
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setError("");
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
          className="absolute top-[calc(100%+0.5rem)] right-0 z-50 w-76 max-w-[calc(100vw-2*var(--gutter))] rounded-md border-[1.5px] border-ink bg-white p-5"
        >
          {user ? (
            <>
              <p className="font-bold wrap-break-word">{user.username}</p>
              <SyncErrorDetail />
              <div className="ruled mt-3">
                <IntentLink href={langHref(lang, "/progress")} onClick={() => setOpen(false)} className="block py-3 font-semibold hover:text-spot">
                  Ma progression
                </IntentLink>
                <button type="button" onClick={handleLogout} className="block w-full cursor-pointer py-3 text-left font-semibold hover:text-spot">
                  Se déconnecter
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
                Ton prénom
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
                {loading ? "Connexion…" : "Retrouver ma progression"}
              </button>
              <p id="login-help" className="mt-3 text-sm text-soft">
                Un nouveau prénom crée un compte. Il n’y a pas de mot de passe : quiconque connaît ce prénom peut ouvrir le
                compte.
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
