import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { version as nodeVersion } from "node:process";
import pkg from "../package.json" with { type: "json" };
import headers from "../security-headers.json" with { type: "json" };

execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  stdio: "inherit", env: { ...process.env, STRATBOARD_STATIC: "1" },
});

const licenses = {
  "cs2-stratboard": "LICENSE",
  next: "node_modules/next/license.md",
  react: "node_modules/react/LICENSE",
  "react-dom": "node_modules/react-dom/LICENSE",
  tailwindcss: "node_modules/tailwindcss/LICENSE",
};
for (const [name, source] of Object.entries(licenses)) {
  copyFileSync(source, `out/licenses/${name}.txt`);
}

const files = readdirSync("out", { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => relative("out", join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
  .sort();
const rules = Object.entries(headers).map(([key, value]) => `  ${key}: ${value}`);
writeFileSync("out/_headers", ["/*", ...rules, ""].join("\n"));

// Each build gets a fresh directory so an old asset cannot enter a new release.
mkdirSync(".local", { recursive: true });
const folder = mkdtempSync(`.local/cs2-stratboard-v${pkg.version}-`);
cpSync("out", join(folder, "site"), { recursive: true });
copyFileSync("scripts/start.mjs", join(folder, "start.mjs"));
copyFileSync("scripts/START-HERE.txt", join(folder, "START-HERE.txt"));
writeFileSync(join(folder, "manifest.json"), JSON.stringify({ headers, files }, null, 2) + "\n");
console.log(`Release folder: ${folder} (Node ${nodeVersion})`);
