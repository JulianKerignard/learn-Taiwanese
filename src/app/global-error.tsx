"use client";

const INK = "#15171c";
const PEN = "#c62a1b";
const RULE = "#c3c7cf";

/**
 * Last resort: the layout itself crashed, so nothing of it can be relied on,
 * the stylesheet included. Hence the inline styles, the drawing in the page and
 * the plain link.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const button = {
    boxSizing: "border-box",
    display: "inline-block",
    minHeight: 48,
    padding: "11px 20px",
    border: `1.5px solid ${INK}`,
    borderRadius: 3,
    font: "inherit",
    fontWeight: 700,
    textDecoration: "none",
    cursor: "pointer",
  } as const;
  return (
    <html lang="fr">
      <body style={{ margin: 0, background: "#fff", color: INK, font: '17px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif' }}>
        <title>Erreur</title>
        <main style={{ maxWidth: "70rem", margin: "0 auto", padding: "clamp(2rem, 10vh, 7rem) clamp(1.25rem, 5vw, 5rem)" }}>
          {/* Three practice squares, the last one struck out by the teacher. */}
          <svg viewBox="0 0 302 102" width="302" height="102" fill="none" strokeLinecap="round" aria-hidden="true" style={{ maxWidth: "100%", height: "auto" }}>
            <path d="M1 1H301V101H1ZM101 1V101M201 1V101" stroke={RULE} strokeWidth="1.5" />
            <path d="M51 5V101M151 5V101M251 5V101M5 51H301" stroke={RULE} strokeDasharray="4 5" />
            <path d="M221 22C240 40 262 64 282 82M280 20C260 40 240 62 220 84" stroke={PEN} strokeWidth="5" />
          </svg>
          <h1 style={{ margin: "2rem 0 0.75rem", fontSize: "clamp(2.375rem, 5vw, 3.25rem)", lineHeight: 1.05, letterSpacing: "-0.012em" }}>
            Le site a planté
          </h1>
          <p style={{ margin: 0, maxWidth: "52ch" }}>
            L’erreur vient de l’application, pas de toi. Ta progression s’enregistre à chaque réponse{"\u00a0"}: au pire, la séance en cours est à
            refaire.
          </p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: 12, margin: "1.5rem 0 0" }}>
            <button type="button" onClick={reset} style={{ ...button, background: INK, color: "#fff" }}>
              Réessayer
            </button>
            {/* A full page load on purpose: the router belongs to what crashed. */}
            <a href="/" style={{ ...button, color: INK }}>
              Aller à l’accueil
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
