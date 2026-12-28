"use client";

import { useSyncExternalStore } from "react";
import { getSyncState, subscribeSyncState, syncDown } from "@/lib/sync";
import { Tick } from "@/components/RedPen";
import { cn } from "@/lib/cn";

/**
 * Makes a failed save impossible to miss. The client used to ignore the result
 * of a save entirely, so a server that refused the payload (a "cards" key over
 * the per-key ceiling, an expired session) left the user revising against a
 * backup that had silently stopped updating.
 *
 * Renders nothing until a sync has actually been attempted, so a visitor who
 * never signs in sees no chrome.
 */
export default function SyncStatus() {
  const state = useSyncExternalStore(subscribeSyncState, getSyncState, getSyncState);
  if (state.status === "idle") return null;

  const failed = state.status === "error";
  const label = failed ? "Non enregistré" : state.status === "syncing" ? "Enregistrement…" : "Progression enregistrée";
  return (
    <span
      role="status"
      aria-live="polite"
      data-failed={failed || undefined}
      title={failed ? (state.message ?? "Ta progression n’est plus enregistrée sur le serveur") : label}
      className={cn("flex items-center text-xs", failed ? "text-right font-bold text-pen sm:whitespace-nowrap" : "shrink-0 text-ok")}
    >
      {failed ? label : <span className="sr-only">{label}</span>}
      {!failed && <Tick className={cn("size-4", state.status === "syncing" && "animate-pulse opacity-50")} />}
    </span>
  );
}

/**
 * The reason of a failed save, in full, with a way to try again. The badge above
 * carries it in a `title`, which a touch screen never shows.
 */
export function SyncErrorDetail() {
  const state = useSyncExternalStore(subscribeSyncState, getSyncState, getSyncState);
  if (state.status !== "error") return null;
  return (
    <p className="mt-1 text-sm">
      {state.message ?? "Ta progression n’est plus enregistrée sur le serveur"}.{" "}
      <button type="button" onClick={() => void syncDown()} className="link">
        Réessayer
      </button>
    </p>
  );
}
