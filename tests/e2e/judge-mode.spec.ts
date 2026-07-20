import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function pressButton(page: Page, name: string) {
  await page.getByRole("button", { name, exact: true }).press("Enter");
}

async function startJudge(page: Page) {
  await page.goto("/?mode=judge");
  await pressButton(page, "Enter Signal City");
  await expect(page.locator('[data-judge-act="1"]')).toBeVisible();
}

async function reachTransfer(page: Page) {
  await startJudge(page);
  for (const button of [
    "Enter the wrong world",
    "Run the controlled fracture",
    "Rebuild with the evidence",
    "Carry this reasoning to Bloom Station",
  ]) await pressButton(page, button);
  await expect(page.locator('[data-judge-act="5"]')).toBeVisible();
}

test("museum entrance makes the thesis and one dominant CTA visible", async ({ page }) => {
  await page.goto("/?mode=judge");
  await expect(page.getByRole("heading", { level: 1, name: "WrongWorlds" })).toBeVisible();
  await expect(page.getByText("Museum of Possible Realities", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your wrong answer becomes a world you must escape." })).toBeVisible();
  await expect(page.locator(".museumPrimary")).toHaveCount(1);
  await expect(page.getByRole("link", { name: /View verified evidence/ })).toHaveAttribute("href", "/evidence");
});

test("curated replay completes the real five-act path without a live request", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await startJudge(page);
  await expect(page.getByText("Verified GPT-5.6 replay", { exact: true })).toBeVisible();
  await expect(page.getByText("GPT-5.6 interpreted the learner’s language.", { exact: true })).toBeVisible();
  await expect(page.locator(".progressRail li")).toHaveCount(5);

  await pressButton(page, "Enter the wrong world");
  await expect(page.getByRole("heading", { name: "A world where Campaign is the law." })).toBeVisible();
  await expect(page.getByText("Campaign ON → sales +10", { exact: true })).toBeVisible();

  await pressButton(page, "Run the controlled fracture");
  await expect(page.getByRole("heading", { name: "The +70 increase breaks into three effects." })).toBeVisible();
  await expect(page.getByText("The campaign contributed +10. It did not explain the whole +70.", { exact: true })).toBeVisible();

  await pressButton(page, "Rebuild with the evidence");
  await expect(page.locator(".reasoningChangeMap")).toBeVisible();
  await expect(page.getByText("festival +40", { exact: false })).toBeVisible();

  await pressButton(page, "Carry this reasoning to Bloom Station");
  await expect(page.getByLabel("Bloom Station")).toBeVisible();
  await page.getByRole("radio", { name: /Turn irrigation off and on/ }).press("Space");
  await pressButton(page, "Test the transfer");

  await expect(page.getByRole("heading", { name: "You escaped this WrongWorld." })).toBeVisible();
  await expect(page.getByText("0.7857", { exact: true })).toBeVisible();
  await expect(page.getByText("Gate not met", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /See the full evidence ledger/ }).first()).toHaveAttribute("href", "/evidence");
  expect(posts).toEqual([]);
});

test("restart returns to a clean entrance and starts again at belief", async ({ page }) => {
  await startJudge(page);
  await pressButton(page, "Enter the wrong world");
  await pressButton(page, "Restart");
  await expect(page.locator(".museumEntrance")).toBeVisible();
  await expect(page.locator("[data-judge-act]")).toHaveCount(0);
  await pressButton(page, "Enter Signal City");
  await expect(page.locator('[data-judge-act="1"]')).toBeVisible();
  await expect(page.getByText("Verified GPT-5.6 replay", { exact: true })).toBeVisible();
});

test("critical judge copy and five acts have Spanish parity", async ({ page }) => {
  await page.goto("/?mode=judge");
  await pressButton(page, "ES");
  await expect(page.getByRole("heading", { name: "Tu respuesta equivocada se convierte en un mundo del que debes escapar." })).toBeVisible();
  await pressButton(page, "Entrar a Signal City");
  await expect(page.getByText("Replay verificado de GPT-5.6", { exact: true })).toBeVisible();
  await expect(page.locator(".progressRail li")).toHaveText([
    "1. Creencia", "2. Mundo", "3. Fractura", "4. Reconstrucción", "5. Transferencia",
  ]);
});

test("mobile entrance and accessible 2D path do not overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?mode=judge");
  await expect(page.getByRole("button", { name: "Enter Signal City" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await pressButton(page, "Accessible 2D");
  await pressButton(page, "Enter Signal City");
  await pressButton(page, "Enter the wrong world");
  await expect(page.locator(".cityScene")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("judge flow respects reduced motion and has no serious accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startJudge(page);
  await pressButton(page, "Enter the wrong world");
  await pressButton(page, "Run the controlled fracture");
  await expect(page.getByTestId("fracture-animation")).toHaveCSS("animation-name", "none");

  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(scan.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
});

test("an unsupported transfer comparison reports a gap without skipping state", async ({ page }) => {
  await reachTransfer(page);
  await page.getByRole("radio", { name: "Compare before and after" }).press("Space");
  await pressButton(page, "Test the transfer");
  await expect(page.locator(".transferGap")).toContainText("changes more than one condition");
  await expect(page.getByRole("heading", { name: "New surface story. Same reasoning test." })).toBeVisible();
});
