import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));
const outDir = path.join(root, "dist", "bracket");
const r = (...p) => readFile(path.join(root, ...p));
const url = (buf, mime) => `data:${mime};base64,${buf.toString("base64")}`;

const [template, css, js, config, bg, front, font] = await Promise.all([
  r("src", "bracket.template.html").then(String),
  r("src", "bracket.css").then(String),
  r("src", "bracket.js").then(String),
  r("content", "bracket-config.json").then(String),
  r("EXCITING MICS BRACKET BACKGROUND.png"),
  r("frontend background.jpg"),
  r("Druk-Heavy-Trial.otf")
]);

const style = css
  .replace(/__DRUK_FONT_DATA__/g, url(font, "font/otf"))
  .replace(/__FRONTEND_BACKGROUND_DATA__/g, url(front, "image/jpeg"));
const assets = JSON.stringify({ background: url(bg, "image/png") });
const html = template
  .replace("{{INLINE_STYLE}}", () => style)
  .replace("{{INLINE_CONFIG}}", () => JSON.stringify(JSON.parse(config)))
  .replace("{{INLINE_ASSETS}}", () => assets)
  .replace("{{INLINE_SCRIPT}}", () => js.trim());

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "index.html"), html);
console.log(`Built bracket page into ${outDir}`);
