import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const screenshotDirectory = path.join(process.cwd(), "evidence", "screenshots", "judge-mode");

async function capture(page: Page, name: string) {
  if (await page.locator(".museumEntrance").count()) {
    await expect(page.getByRole("button", { name: "Immersive" })).toBeEnabled();
  }
  const sceneReady = page.getByTestId("immersive-scene-ready");
  if (await sceneReady.count()) {
    await expect(sceneReady).toHaveAttribute("data-state", "ready", { timeout: 15_000 });
  }
  const first = await page.screenshot({
    path: path.join(screenshotDirectory, name),
    fullPage: true,
    animations: "disabled",
  });
  if (name !== "08-museum-entrance-mobile.png") {
    const repeated = await page.screenshot({ fullPage: true, animations: "disabled" });
    expect(repeated.equals(first)).toBe(true);
  }
}

async function click(page: Page, name: string) {
  await page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByTestId("deterministic-app-ready")).toHaveAttribute("data-state", "ready");
}

test("writes the deterministic Judge Mode evidence screenshot set", async ({ page }) => {
  await mkdir(screenshotDirectory, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?mode=judge");
  await capture(page, "01-museum-entrance-desktop.png");

  await click(page, "Enter Signal City");
  await capture(page, "02-belief-interpretation.png");
  await click(page, "Enter the wrong world");
  await capture(page, "03-wrong-world-formed.png");
  await click(page, "Run the controlled fracture");
  await capture(page, "04-fracture-climax.png");
  await click(page, "Rebuild with the evidence");
  await capture(page, "05-reasoning-change-map.png");
  await click(page, "Carry this reasoning to Bloom Station");
  await capture(page, "06-bloom-station-transfer.png");
  await page.getByRole("radio", { name: /Turn irrigation off and on/ }).check();
  await click(page, "Test the transfer");
  await capture(page, "07-final-evidence-scorecard.png");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?mode=judge");
  await capture(page, "08-museum-entrance-mobile.png");

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/?mode=judge");
  await page.getByRole("button", { name: "Accessible 2D" }).click();
  await click(page, "Enter Signal City");
  await click(page, "Enter the wrong world");
  await expect(page.locator(".cityScene")).toBeVisible();
  await capture(page, "09-accessible-2d-fallback.png");
});
