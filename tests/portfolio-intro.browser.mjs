import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { SUPERNOVA } from "../src/components/portfolio-intro/introConfig.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || "playwright");
const baseUrl = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:4173/portfolio-v2/";

test("LS collapses before the centered wave reveals the page and releases navigation", async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  try {
    const { hold, collapse, pause, expansion } = SUPERNOVA;
    for (const width of [390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      const start = new Date(2026, 0, 1);
      await page.clock.install({ time: start });
      await page.clock.pauseAt(new Date(start.getTime() + 60000));
      await page.goto(baseUrl);
      const logo = page.locator(".supernova-logo");
      const wave = page.locator(".supernova-wave");
      const outline = page.locator(".supernova-surface");
      const dust = page.locator(".supernova-trails path").first();
      await logo.waitFor({ state: "attached" });
      await page.clock.runFor(hold);
      const initial = await logo.boundingBox();
      const viewport = await wave.boundingBox();
      assert.ok(Math.abs(initial.x + initial.width / 2 - viewport.width / 2) < 2);
      assert.ok(Math.abs(initial.y + initial.height / 2 - viewport.height / 2) < 2);
      const original = await outline.getAttribute("d");
      const orbit = await dust.getAttribute("d");
      await page.clock.runFor(collapse / 2);
      assert.notEqual(await outline.getAttribute("d"), original, "the logo buckles before implosion");
      assert.notEqual(await dust.getAttribute("d"), orbit, "particles move inside the field");
      await page.clock.runFor(collapse / 2 + pause / 2);
      assert.ok((await logo.boundingBox()).width < initial.width / 10);
      const front = () => wave.evaluate(el => Number(getComputedStyle(el).getPropertyValue("--front")));
      assert.equal(await front(), 0);
      await page.clock.runFor(pause / 2 + expansion / 2);
      const radius = await front();
      assert.ok(radius > 0 && radius < 1);
      assert.ok(await page.locator(".supernova-shock").evaluate(path => path.getTotalLength() > 0));
      assert.match(await wave.evaluate(el => getComputedStyle(el).backgroundImage), /radial-gradient\(circle/);
      await page.clock.runFor(expansion / 2 + 100);
      assert.equal(await wave.count(), 0);
      assert.equal(await page.locator(".hero-motion-pending").count(), 0);
      await page.locator(".navbar-logo").click({ trial: true });

      await page.reload();
      assert.equal(await page.locator(".hero-motion-pending").count(), 0);
      await page.goto(baseUrl + "?intro=1");
      await logo.waitFor({ state: "attached" });
      await page.keyboard.press("Escape");
      await wave.waitFor({ state: "detached" });
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test("reduced motion and explicit skip bypass the overlay even without session storage", async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      Object.defineProperty(window, "sessionStorage", { get() { throw new Error("blocked"); } });
    });
    await page.goto(baseUrl + "?intro=1");
    assert.equal(await page.locator(".hero-motion-pending, .supernova").count(), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(baseUrl + "?intro=0");
    assert.equal(await page.locator(".hero-motion-pending, .supernova").count(), 0);
    await page.goto(baseUrl);
    await page.locator(".supernova").waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator(".supernova").waitFor({ state: "detached" });
  } finally {
    await browser.close();
  }
});
