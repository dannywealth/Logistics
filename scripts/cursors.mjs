// Draws the glove cursors used on the main buttons: public/cursors/hand*.png (1x and 2x). Needs Playwright.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const hand = `
<path fill="#fff" d="M12 28V8a4.5 4.5 0 0 1 9 0v11.5a3.9 3.9 0 0 1 7.4.8 3.9 3.9 0 0 1 7 1.4 3.7 3.7 0 0 1 5.6 3.3v7c0 4.500-2.500 7.500-5 9.500H17c-3-2.500-5-6-8.500-10-2-2.300-4.500-5-5.300-7.200-1.200-3.300 3-5.200 5.500-3z"/>
<path fill="none" d="M21 19.500v7M28.400 20.500v6.500M35.400 22v5.500"/>
<rect fill="#ff6b24" x="14.500" y="40.500" width="24" height="6" rx="3"/>`;
const wraps = `<g stroke-width="2.1"><path fill="none" d="M10.500 12.500c4 2.500 9 1.500 12-1M10.500 17c4 1 8 .5 12-2M11 20c4 2.500 8 2 11.500.500M10.800 14c5-1.500 8 3 11.500 4.500"/></g>`;
const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 50" width="44" height="50" stroke="#0a0a0c" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const browser = await chromium.launch();
for (const scale of [1, 2]) {
  const page = await browser.newPage({ viewport: { width: 44, height: 50 }, deviceScaleFactor: scale });
  for (const [name, body] of [["hand", hand], ["hand-stuck", hand + wraps]]) {
    await page.setContent(`<body style="margin:0">${svg(body)}`);
    await page.screenshot({ path: `public/cursors/${name}${scale === 2 ? "@2x" : ""}.png`, omitBackground: true });
  }
}
await browser.close();
