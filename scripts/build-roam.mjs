import { cpSync, writeFileSync } from "node:fs";
import pkg from "../package.json" with { type: "json" };
import manifest from "../roam/plugin.json" with { type: "json" };

cpSync("roam", "dist/roam", { recursive: true });
writeFileSync("dist/roam/plugin.json", JSON.stringify({ ...manifest, version: pkg.version }));
const sdk = { "@earendil-works/pi-roam": "^1.10.0" };
writeFileSync(
  "dist/roam/package.json",
  JSON.stringify({
    name: pkg.name,
    version: pkg.version,
    description: manifest.description,
    keywords: pkg.keywords,
    license: pkg.license,
    type: "module",
    exports: { "./contract": "./contract.ts" },
    peerDependencies: sdk,
    devDependencies: sdk,
  }),
);
