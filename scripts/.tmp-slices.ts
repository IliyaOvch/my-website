import { chromium } from "playwright";
const [, , url, out, theme = "dark", w = "1440"] = process.argv;
(async () => {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const c = await b.newContext({ viewport: { width: Number(w), height: 900 }, deviceScaleFactor: 1 });
  await c.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const p = await c.newPage();
  await p.goto(url, { waitUntil: "networkidle" });
  const h = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0, i = 0; y < h; y += 900, i++) {
    await p.evaluate((yy) => window.scrollTo(0, yy), y);
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}-${String(i).padStart(2, "0")}.png` });
  }
  await b.close();
})();
