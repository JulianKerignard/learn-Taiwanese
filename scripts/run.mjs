// Runs a script of this folder once per language, one process each:
//
//   node scripts/run.mjs validate-corpus              both languages
//   node scripts/run.mjs validate-corpus ja           one of them
//   node scripts/run.mjs generate-dictionary --check  the flags go to the script
//
// The scripts read the app's own TypeScript: register-loader.mjs resolves its imports.

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const [script, ...args] = process.argv.slice(2);
const languages = ["zh", "ja"].filter((code) => args.includes(code));
const flags = args.filter((arg) => !languages.includes(arg));

for (const language of languages.length > 0 ? languages : ["zh", "ja"]) {
  const { status } = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--no-warnings", "--import", new URL("register-loader.mjs", import.meta.url).href, here(`${script}.mjs`), language, ...flags],
    { stdio: "inherit" }
  );
  if (status !== 0) process.exit(status ?? 1);
}
