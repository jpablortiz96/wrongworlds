import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const screenshotDirectory = path.join(process.cwd(), "test-results", "gamefront-final");

async function capture(page: Page, name: string) {
  await page.locator("[data-asset-state='ready'] img").evaluateAll(async (images) => {
    await Promise.all(images.map(async (image) => {
      const asset = image as HTMLImageElement;
      if (asset.complete && asset.naturalWidth > 0) return;
      await new Promise<void>((resolve, reject) => {
        asset.addEventListener("load", () => resolve(), { once: true });
        asset.addEventListener("error", () => reject(new Error(`Failed to load ${asset.currentSrc || asset.src}`)), { once: true });
      });
    }));
  });
  await page.screenshot({
    path: path.join(screenshotDirectory, name),
    fullPage: true,
    animations: "disabled",
  });
}

async function activate(page: Page, name: string | RegExp) {
  await page.getByRole("button", { name }).click();
}

async function enterInvestigation(page: Page) {
  await page.goto("/?mode=judge");
  await activate(page, "Enter Signal City");
  await activate(page, "Enter the wrong world");
}

async function collectAllEvidence(page: Page) {
  for (const hotspot of [/Campaign transmitter/, /Festival stage/, /Commercial district/]) await activate(page, hotspot);
}

async function solveRebuild(page: Page) {
  for (const [fragment, node] of [
    [/Campaign transmitter/, /Campaign may contribute/],
    [/Festival stage/, /Multiple causes/],
    [/Commercial district/, /Primary cause not established/],
  ] as const) {
    await activate(page, fragment);
    await activate(page, node);
  }
  await activate(page, "Open Bloom Station");
}

test("writes the eight final desktop gamefront compositions", async ({ page }) => {
  await mkdir(screenshotDirectory, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?mode=judge");

  await activate(page, "Enter Signal City");
  await capture(page, "01-portal-of-belief.png");
  await activate(page, "Enter the wrong world");
  await capture(page, "02-signal-city-investigation.png");
  await capture(page, "03-three-hotspots-visible.png");
  await activate(page, /Campaign transmitter/);
  await capture(page, "04-evidence-inventory.png");
  await activate(page, /Festival stage/);
  await activate(page, /Commercial district/);
  await capture(page, "05-fracture-climax.png");
  await activate(page, "Enter the fracture");
  await capture(page, "06-rebuild-constellation.png");
  await solveRebuild(page);
  await capture(page, "07-bloom-station.png");
  await page.getByRole("radio", { name: /Toggle irrigation/ }).check();
  await activate(page, "Activate the exit portal");
  await expect(page.getByRole("heading", { name: "WORLD ESCAPED" })).toBeVisible();
  await capture(page, "08-world-escaped.png");
});

test("writes the final mobile investigation composition", async ({ page }) => {
  await mkdir(screenshotDirectory, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await enterInvestigation(page);
  await capture(page, "09-mobile-investigation.png");
});

test("writes the final reduced-motion fracture composition", async ({ page }) => {
  await mkdir(screenshotDirectory, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterInvestigation(page);
  await collectAllEvidence(page);
  await expect(page.locator("[data-gamefront-scene='fracture']")).toBeVisible();
  await capture(page, "10-reduced-motion-fracture.png");
});
