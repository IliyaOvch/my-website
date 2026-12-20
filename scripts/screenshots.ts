/**
 * Visual check: screenshots every given path at 375/768/1440 px in dark and light mode,
 * and fails on console errors, page errors or hydration warnings.
 *
 *   npx tsx scripts/screenshots.ts [baseUrl] [outDir] [/path ...]
 *
 * Set SHOT_STORAGE to a Playwright storage-state file to screenshot signed-in pages (e.g. /admin).
 */
import { existsSync } from "node:fs";
import { chromium, type ConsoleMessage } from "playwright";

// Use a preinstalled Chromium when present (cloud sandbox); otherwise Playwright's own.
const executablePath = process.env.PW_CHROMIUM_PATH ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);

const [, , baseUrl = "http://localhost:3000", outDir = "screenshots", ...rest] = process.argv;
const paths = rest.length ? rest : ["/"];
const widths = [375, 768, 1440];
const themes = ["dark", "light"] as const;

async function main() {
  const browser = await chromium.launch({ executablePath });
  const problems: string[] = [];

  for (const theme of themes) {
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
        storageState: process.env.SHOT_STORAGE,
      });
      await context.addInitScript((t) => {
        try {
          localStorage.setItem("theme", t);
        } catch {}
      }, theme);
      const page = await context.newPage();
      const onConsole = (msg: ConsoleMessage) => {
        const text = msg.text();
        // 404s are reported by the response listener below, with their URL.
        if (/Failed to load resource/.test(text)) return;
        if (msg.type() === "error" || /hydrat/i.test(text)) problems.push(`[${theme} ${width}] console: ${text}`);
      };
      page.on("console", onConsole);
      let current = "";
      page.on("response", (res) => {
        const url = new URL(res.url());
        const isTargetDoc = url.pathname === new URL(baseUrl + current).pathname && res.request().resourceType() === "document";
        if (res.status() >= 400 && !isTargetDoc) problems.push(`[${theme} ${width}] ${current}: ${res.status()} ${url.pathname}${url.search}`);
      });
      page.on("pageerror", (err) => problems.push(`[${theme} ${width}] pageerror: ${err.message}`));

      for (const p of paths) {
        current = p;
        await page.goto(baseUrl + p, { waitUntil: "networkidle" });
        // Scroll through the page so lazy-loaded images load before the full-page shot.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (overflow > 0) problems.push(`[${theme} ${width}] ${p}: horizontal overflow of ${overflow}px`);
        const name = p === "/" ? "home" : p.replace(/^\//, "").replace(/[/?=&]/g, "_");
        await page.screenshot({ path: `${outDir}/${name}-${width}-${theme}.png`, fullPage: true });
      }
      await context.close();
    }
  }
  await browser.close();
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log(`OK: ${paths.length} path(s) × ${widths.length} widths × ${themes.length} themes, no console errors or overflow.`);
}

main();
