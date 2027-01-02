// What the checks find. An error fails the build; a warning is only printed.

const errors = [];
const warnings = [];

export const err = (check, message) => errors.push({ check, message });
export const warn = (check, message) => warnings.push({ check, message });

function print(title, entries) {
  if (entries.length === 0) return;
  console.log(`\n${title} (${entries.length})`);
  for (const check of new Set(entries.map((entry) => entry.check))) {
    console.log(`\n  [${check}]`);
    for (const entry of entries) if (entry.check === check) console.log(`    ${entry.message}`);
  }
}

/** Prints everything found, and ends the process on a failure if there is an error. */
export function conclude() {
  print("WARNINGS", warnings);
  print("ERREURS", errors);
  if (errors.length > 0) {
    console.log(`\n✗ ${errors.length} erreur(s)`);
    process.exit(1);
  }
  console.log(`\n✓ Corpus valide${warnings.length ? ` (${warnings.length} warning(s))` : ""}`);
}
