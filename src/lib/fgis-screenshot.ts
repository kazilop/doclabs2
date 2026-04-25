import { chromium, type Browser } from "playwright";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

let browserPromise: Promise<Browser> | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  }
  return browserPromise;
}

/**
 * Полностраничный скриншот публичной карточки результата поверки в ФГИС.
 * Открывает URL в headless Chromium (как WebDriver) — сайт ФГИС отдаёт HTML/SPA в браузере.
 */
export async function screenshotFgisResultPage(publicUrl: string): Promise<Buffer> {
  const browser = await getBrowser();
  const page = await browser.newPage({
    viewport: { width: 1365, height: 900 },
    deviceScaleFactor: 1,
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    locale: "ru-RU",
  });
  try {
    await page.goto(publicUrl, { waitUntil: "domcontentloaded", timeout: 60_000 });
    try {
      await page.waitForLoadState("networkidle", { timeout: 20_000 });
    } catch {
      /* ФГИС может держать долгие запросы — не блокируем скриншот */
    }
    await sleep(2000);
    try {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await sleep(400);
    } catch {
      /* ignore */
    }
    const buf = await page.screenshot({ fullPage: true, type: "png" });
    return Buffer.from(buf);
  } finally {
    await page.close();
  }
}
