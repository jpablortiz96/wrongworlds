import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("publishes traceable final evidence and the visible failed holdout gate", async ({ page }) => {
  await page.goto("/evidence");
  await expect(page.getByRole("heading", { name: "Evidence Archive" })).toBeVisible();
  await expect(page.getByText("Verified", { exact: true })).toHaveCount(5);
  await expect(page.getByText("Pending", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Single authorized frozen holdout — one gate failed", { exact: true })).toBeVisible();
  await expect(page.getByText("Reasoning-pattern F1 gate — FAIL", { exact: true })).toBeVisible();
  await expect(page.getByText("The frozen holdout was run once with no post-holdout tuning", { exact: false })).toBeVisible();
  await expect(page.getByText("ai-fixture-baseline-v1", { exact: true })).toBeVisible();

  const rawResponse = await page.request.get("/evidence/artifacts/runs/ai-fixture-baseline-v1.json");
  expect(rawResponse.ok()).toBe(true);
  expect((await rawResponse.json()).runId).toBe("ai-fixture-baseline-v1");
  await expect(page.getByRole("link", { name: "Final evaluation (Markdown)" })).toHaveAttribute("href", "/evidence/artifacts/final/final-evaluation.v1.md");
  expect((await page.request.get("/evidence/artifacts/../PRODUCT_CONSTITUTION.md")).status()).toBe(404);

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("supports keyboard navigation, Spanish archive copy, and mobile layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/evidence?lang=es");
  await expect(page.getByRole("heading", { name: "Archivo de evidencia" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Ir a la evidencia" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#archive-content")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
