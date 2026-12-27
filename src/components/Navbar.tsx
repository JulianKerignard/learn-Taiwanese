"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, LogIn, LogOut, Menu, X } from "lucide-react";
import { checkUser, login, syncUp, syncDown, setConnected } from "@/lib/sync";
import IntentLink from "@/components/IntentLink";
import SyncStatus, { SyncErrorDetail } from "@/components/SyncStatus";
import LanguageSwitcher, { swapSegment } from "@/components/LanguageSwitcher";
import { cn } from "@/lib/cn";
import { EDITION_COOKIE, LANGUAGES, LANGUAGE_SEGMENTS, langHref, type LanguageSegment } from "@/lib/language";

/** login() only says yes or no: work out the likeliest reason, so there is something to act on. */
function loginFailureReason(name: string): string {
  if (!navigator.onLine) return "Pas de connexion internet. Ta progression reste dans ce navigateur.";
  if (name.length > 32) return "Nom trop long (32 caractères maximum)";
  if (!/^[\p{L}\p{N}_-]+$/u.test(name)) return "Lettres, chiffres, tiret et souligné uniquement, sans espace";
  return "Le serveur ne répond pas. Réessaie dans un instant.";
}

/** Every link carries the edition it belongs to: a bare href leaves the tree. */
export default function Navbar({ lang }: { lang: LanguageSegment }) {
  const language = LANGUAGES[lang];
  const pathname = usePathname();

  // Reading comes before everything else: an edition with a syllabary to learn
  // (Japanese kana) opens its links with it, then its kanji course.
  const links = [
    ...(language.readingCourse
      ? [{ path: `/${language.readingCourse.slug}`, label: language.readingCourse.label }]
      : []),
    ...(language.kanjiCourse ? [{ path: `/${language.kanjiCourse.slug}`, label: language.kanjiCourse.label }] : []),
    { path: "/path", label: "Parcours" },
    { path: "/lessons", label: "Leçons" },
    { path: "/revision", label: "Révision" },
    { path: `/${language.phonology.slug}`, label: language.phonology.label },
    { path: "/dictionary", label: "Dictionnaire" },
    { path: "/reading", label: "Lecture" },
    { path: "/funfacts", label: "Fun Facts" },
    { path: "/games", label: "Jeux" },
    { path: "/tests", label: "Tests" },
    { path: "/progress", label: "Progression" },
  ].map((link) => {
    const href = langHref(lang, link.path);
    const active = pathname === href || (pathname ?? "").startsWith(`${href}/`);
    return { ...link, href, active };
  });

  const [user, setUser] = useState<{ id: number; username: string } | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerLogin, setDrawerLogin] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const loginRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkUser().then(setUser);
  }, []);

  // The root page reopens the edition last used.
  useEffect(() => {
    document.cookie = `${EDITION_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  }, [lang]);

  // The login popover closes like any popover: Escape, or a press elsewhere.
  useEffect(() => {
    if (!showLogin) return;
    const root = loginRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setShowLogin(false);
      root?.querySelector("button")?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!root?.contains(e.target as Node)) setShowLogin(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [showLogin]);

  // An open drawer owns the screen: the page behind must not scroll under the
  // finger, focus stays inside it, and Escape closes it like any dialog.
  useEffect(() => {
    if (!menuOpen) return;
    const menuButton = menuButtonRef.current;
    const focusable = () => [...(drawerRef.current?.querySelectorAll<HTMLElement>("a[href], button, input") ?? [])];
    focusable()[0]?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      if (e.key !== "Tab") return;
      const items = focusable();
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      menuButton?.focus();
    };
  }, [menuOpen]);

  async function handleLogin() {
    if (!nameInput.trim() || nameInput.trim().length < 3) {
      setError("3 caractères minimum");
      return;
    }
    setLoading(true);
    setError("");
    const u = await login(nameInput.trim());
    if (u) {
      setUser(u);
      setShowLogin(false);
      setDrawerLogin(false);
      setNameInput("");
      setConnected(true);
      // Sync: if server has data, load it. Otherwise upload local data.
      const loaded = await syncDown();
      if (!loaded) await syncUp();
      window.location.reload();
    } else {
      setError(loginFailureReason(nameInput.trim()));
    }
    setLoading(false);
  }

  async function handleLogout() {
    setLogoutError("");
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      setLogoutError("Déconnexion impossible : le serveur ne répond pas. Tu es toujours connecté.");
      return;
    }
    setConnected(false);
    setUser(null);
    window.location.reload();
  }

  // One form, two homes: the desktop popover and the mobile drawer.
  const loginForm = (id: string) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleLogin();
      }}
    >
      <label htmlFor={id} className="mb-3 block text-sm font-medium text-stone-700">
        Entre ton prénom
      </label>
      <input
        id={id}
        type="text"
        value={nameInput}
        onChange={(e) => setNameInput(e.target.value)}
        placeholder="Ton prénom..."
        autoComplete="username"
        autoCapitalize="none"
        // 16px on touch screens: iOS Safari zooms into any smaller field on
        // focus and leaves the page zoomed afterwards.
        className="mb-2 w-full rounded-lg border border-stone-200 px-3 py-2 text-base focus:border-primary sm:text-sm"
        autoFocus
      />
      {error && (
        <p role="alert" className="mb-2 text-xs text-red-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className={cn("btn-primary w-full", loading && "opacity-50")}>
        {loading ? "Connexion…" : "C'est parti !"}
      </button>
      <p className="mt-2 text-xs text-stone-500">Ta progression sera sauvegardée</p>
    </form>
  );

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-stone-200 bg-white/80 backdrop-blur-sm">
        <div className="w-full mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href={langHref(lang, "/")}
            className="tap-target flex shrink-0 items-center gap-2 whitespace-nowrap text-lg font-bold text-stone-900"
          >
            <span className="chinese text-2xl text-primary" lang={language.contentLang}>
              {language.nameNative.slice(0, 1)}
            </span>
            {/* The name makes way for the links between xl and 2xl: the
                language switcher already says which edition this is. */}
            <span className="hidden sm:inline xl:hidden 2xl:inline">{language.name}</span>
          </Link>

          {/* Desktop nav. Up to twelve links (Kana and Kanji lead the Japanese
              edition): below xl the drawer takes over rather than letting the row
              push the page sideways. gap-3, not gap-4: at 2xl the edition name
              returns beside the logo and the Mandarin row overran its container
              by 7px. Measured with Kanji added: the tightest case is Japanese at
              1536px, signed in with a name at the 6rem cap, with 19px left
              between the edition name and the first link — one more link needs
              the breakpoint moved or links grouped. */}
          <div className="hidden items-center gap-3 xl:flex">
            {links.map((link) => (
              <IntentLink
                key={link.path}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap text-sm font-medium transition-colors hover:text-primary",
                  link.active ? "text-primary" : "text-stone-600"
                )}
              >
                {link.label}
              </IntentLink>
            ))}

            <LanguageSwitcher />

            {/* Auth desktop */}
            <div className="relative" ref={loginRef}>
              {user ? (
                <div className="flex items-center gap-2">
                  {/* Names run to 32 characters; uncapped, a long one pushed
                      the row ~100px past its container. */}
                  <span
                    className="flex items-center gap-1 whitespace-nowrap text-sm font-medium text-primary"
                    title={user.username}
                  >
                    <User className="h-4 w-4 shrink-0" />
                    <span className="max-w-[6rem] truncate">{user.username}</span>
                  </span>
                  <SyncStatus />
                  <button
                    onClick={handleLogout}
                    className="tap-target rounded p-1 text-stone-400 hover:text-stone-600"
                    title="Déconnexion"
                    aria-label="Déconnexion"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLogin(!showLogin)}
                  aria-expanded={showLogin}
                  className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-600 transition-colors hover:border-primary hover:text-primary"
                >
                  <LogIn className="h-4 w-4" />
                  Connexion
                </button>
              )}

              {logoutError && (
                <p
                  role="alert"
                  className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-stone-200 bg-white p-3 text-xs text-danger shadow-lg"
                >
                  {logoutError}
                </p>
              )}

              {showLogin && !user && (
                <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-stone-200 bg-white p-4 shadow-lg">
                  {loginForm("login-desktop")}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            {/* A failed save has to show here too: the drawer is closed most of the time. */}
            {user && <SyncStatus />}
            <LanguageSwitcher />
            <button
              ref={menuButtonRef}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-600 transition-colors hover:bg-stone-100"
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={menuOpen}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer. A sibling of <nav>, not a child: the nav's backdrop-blur
          makes it the containing block of any fixed descendant, which pinned the
          drawer to the 64px bar and spilled the links over the page. */}
      {menuOpen && (
        <div
          ref={drawerRef}
          className="fixed inset-0 z-[60] xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="absolute inset-0 bg-black/30" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
              <span className="text-lg font-bold text-stone-900">Menu</span>
              <button
                onClick={() => setMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100"
                aria-label="Fermer le menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain p-4">
              {links.map((link) => (
                <IntentLink
                  key={link.path}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={link.active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-stone-100",
                    link.active ? "bg-primary/5 text-primary-dark" : "text-stone-700"
                  )}
                >
                  {link.label}
                </IntentLink>
              ))}
              <p className="mt-3 border-t border-stone-200 px-3 pt-3 text-xs text-stone-500">Apprendre une autre langue</p>
              {LANGUAGE_SEGMENTS.filter((segment) => segment !== lang).map((segment) => (
                <IntentLink
                  key={segment}
                  href={swapSegment(pathname, segment)}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100"
                >
                  <span aria-hidden="true">{LANGUAGES[segment].flag}</span> {LANGUAGES[segment].name}
                </IntentLink>
              ))}
            </div>
            <div className="border-t border-stone-200 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {user ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                      <User className="h-4 w-4" />
                      {user.username}
                      <SyncStatus />
                    </span>
                    <button
                      onClick={handleLogout}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-400 hover:text-stone-600"
                      title="Déconnexion"
                      aria-label="Déconnexion"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>
                  <SyncErrorDetail />
                  {logoutError && (
                    <p role="alert" className="mt-2 text-xs text-danger">
                      {logoutError}
                    </p>
                  )}
                </>
              ) : drawerLogin ? (
                loginForm("login-drawer")
              ) : (
                <button
                  onClick={() => setDrawerLogin(true)}
                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-stone-200 px-3 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-primary hover:text-primary"
                >
                  <LogIn className="h-4 w-4" />
                  Connexion
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
