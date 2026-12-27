"use client";

/**
 * Last resort: the layout itself crashed, so nothing of it can be relied on —
 * not the stylesheet either, hence the inline styles and the plain link.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const button = { padding: "0.6rem 1.2rem", borderRadius: 8, fontSize: 16, cursor: "pointer" } as const;
  return (
    <html lang="fr">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fafaf9", color: "#1c1917" }}>
        <title>Erreur</title>
        <main style={{ maxWidth: 420, margin: "0 auto", padding: "5rem 1rem", textAlign: "center" }}>
          <h1 style={{ fontSize: 28 }}>Le site a planté</h1>
          <p>Ta progression enregistrée n&apos;est pas touchée. Réessaie, ou repars de l&apos;accueil.</p>
          <p style={{ display: "flex", gap: 12, justifyContent: "center", alignItems: "center" }}>
            <button type="button" onClick={reset} style={{ ...button, border: 0, background: "#e11d48", color: "#fff" }}>
              Réessayer
            </button>
            {/* A full page load on purpose: the router belongs to what crashed. */}
            <a href="/" style={{ ...button, color: "#be123c" }}>
              Accueil
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
