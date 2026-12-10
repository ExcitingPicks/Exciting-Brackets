import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await import("./build-bracket.mjs");
await copyFile(new URL("../dist/bracket/index.html", import.meta.url), new URL("../dist/index.html", import.meta.url));
await writeFile(new URL("../dist/.nojekyll", import.meta.url), "");
console.log("Built standalone bracket at dist/index.html and dist/bracket/index.html");
