// Renders the 3D objects that replace letters when someone hovers a heading.
// three and esbuild are only needed here, so install them in any other folder and point TOOLS at it:
//   TOOLS=/path/to/that/folder node scripts/objects/render.mjs out
// Then resize the PNGs in `out` to 256px WebP files in public/objects.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "@playwright/test";

const { build } = createRequire(`${process.env.TOOLS}/x.js`)("esbuild");
const out = process.argv[2] ?? "out";
mkdirSync(out, { recursive: true });

const bundle = await build({
  stdin: { contents: readFileSync(new URL("scene.js", import.meta.url), "utf8"), resolveDir: process.env.TOOLS },
  bundle: true,
  write: false,
  format: "iife",
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e));
await page.setContent("<body></body>");
await page.addScriptTag({ content: bundle.outputFiles[0].text });
for (const name of await page.evaluate(() => window.objectNames)) {
  const url = await page.evaluate((n) => window.renderObject(n), name);
  writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(",")[1], "base64"));
}
await browser.close();
