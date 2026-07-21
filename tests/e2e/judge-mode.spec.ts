import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function pressButton(page: Page, name: string | RegExp) {
  await page.getByRole("button", { name, exact: typeof name === "string" }).press("Enter");
}

async function startJudge(page: Page) {
  await page.goto("/?mode=judge");
  await pressButton(page, "Enter Signal City");
  await expect(page.locator('[data-judge-act="1"]')).toBeVisible();
}

async function collectSignalEvidence(page: Page) {
  await pressButton(page, "Enter the wrong world");
  for (const hotspot of [/Campaign transmitter/, /Festival stage/, /Commercial district/]) {
    await pressButton(page, hotspot);
  }
  await expect(page.locator('[data-judge-act="3"]')).toBeVisible();
}

async function completeRebuild(page: Page) {
  await pressButton(page, "Enter the fracture");
  await pressButton(page, /Campaign transmitter/);
  await pressButton(page, /Campaign may contribute/);
  await pressButton(page, /Festival stage/);
  await pressButton(page, /Multiple causes/);
  await pressButton(page, /Commercial district/);
  await pressButton(page, /Primary cause not established/);
  await expect(page.getByText("The Reasoning Change Map is stable.", { exact: true })).toBeVisible();
}

async function solveRebuild(page: Page) {
  await completeRebuild(page);
  await pressButton(page, "Open Bloom Station");
}

function boxesOverlap(
  first: { x: number; y: number; width: number; height: number },
  second: { x: number; y: number; width: number; height: number },
): boolean {
  return first.x < second.x + second.width
    && first.x + first.width > second.x
    && first.y < second.y + second.height
    && first.y + first.height > second.y;
}

async function expectConstellationClear(page: Page) {
  const boxes = await page.locator("[data-constellation-node], [data-constellation-keystone]").evaluateAll((elements) => elements.map((element) => {
    const box = element.getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width, height: box.height };
  }));
  expect(boxes).toHaveLength(4);
  for (let first = 0; first < boxes.length; first += 1) {
    for (let second = first + 1; second < boxes.length; second += 1) {
      expect(
        boxesOverlap(boxes[first]!, boxes[second]!),
        `constellation boxes ${first} and ${second} overlap: ${JSON.stringify(boxes)}`,
      ).toBe(false);
    }
  }
}

async function reachTransfer(page: Page) {
  await startJudge(page);
  await collectSignalEvidence(page);
  await solveRebuild(page);
  await expect(page.locator('[data-judge-act="5"]')).toBeVisible();
}

test("museum threshold makes the thesis and one dominant CTA visible", async ({ page }) => {
  await page.goto("/?mode=judge");
  await expect(page.getByRole("heading", { level: 1, name: "WrongWorlds" })).toBeVisible();
  await expect(page.getByRole("banner").getByText("Museum of Possible Realities", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your wrong answer becomes a world you must escape." })).toBeVisible();
  await expect(page.locator('[data-gamefront-scene="threshold"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Enter Signal City" })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Open evidence ledger" })).toHaveAttribute("href", "/evidence");
});

test("curated replay completes the real five-act gamefront without a live request", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await startJudge(page);
  await expect(page.getByText("Verified GPT-5.6 replay", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/Deterministic engines retain authority/)).toBeVisible();
  await expect(page.locator("header nav li")).toHaveCount(5);

  await pressButton(page, "Enter the wrong world");
  await expect(page.getByRole("heading", { name: "The campaign controls this reality." })).toBeVisible();
  await expect(page.getByText("+70", { exact: true })).toBeVisible();
  await pressButton(page, /Campaign transmitter/);
  await expect(page.getByText("Fragment collected +10", { exact: true })).toBeVisible();
  await pressButton(page, /Festival stage/);
  await pressButton(page, /Commercial district/);

  await expect(page.getByRole("heading", { name: "One apparent cause breaks into three contributions." })).toBeVisible();
  await expect(page.getByLabel("+70: +10, +40, +20")).toBeVisible();
  await solveRebuild(page);

  await expect(page.getByRole("heading", { name: "A new world tests the same reasoning." })).toBeVisible();
  await page.getByRole("radio", { name: /Toggle irrigation/ }).press("Space");
  await pressButton(page, "Activate the exit portal");

  await expect(page.getByRole("heading", { name: "WORLD ESCAPED" })).toBeVisible();
  await expect(page.getByText(/Reasoning-pattern F1 0.7857 · gate not met/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Open evidence ledger" }).first()).toHaveAttribute("href", "/evidence");
  expect(posts).toEqual([]);
});

test("completed rebuild constellation keeps four readable collision-free nodes", async ({ page }) => {
  await startJudge(page);
  await collectSignalEvidence(page);
  await completeRebuild(page);
  await expectConstellationClear(page);
});

test("mobile completed rebuild remains operable without node collisions or horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await startJudge(page);
  await collectSignalEvidence(page);
  await completeRebuild(page);
  await expectConstellationClear(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await pressButton(page, "Open Bloom Station");
  await expect(page.getByRole("heading", { name: "A new world tests the same reasoning." })).toBeVisible();
});

test("restart returns to a clean threshold and starts again at belief", async ({ page }) => {
  await startJudge(page);
  await pressButton(page, "Enter the wrong world");
  await pressButton(page, "Restart");
  await expect(page.locator('[data-gamefront-scene="threshold"]')).toBeVisible();
  await expect(page.locator("[data-judge-act]")).toHaveCount(0);
  await pressButton(page, "Enter Signal City");
  await expect(page.locator('[data-judge-act="1"]')).toBeVisible();
});

test("critical gamefront copy and five acts have Spanish parity", async ({ page }) => {
  await page.goto("/?mode=judge");
  await pressButton(page, "ES");
  await expect(page.getByRole("heading", { name: "Tu respuesta equivocada se convierte en un mundo del que debes escapar." })).toBeVisible();
  await pressButton(page, "Entrar a Signal City");
  await expect(page.getByText("Replay verificado de GPT-5.6", { exact: true }).first()).toBeVisible();
  await expect(page.locator("header nav li small")).toHaveText(["Creencia", "Investigar", "Fractura", "Reconstruir", "Escapar"]);
});

test("mobile threshold and accessible 2D path do not overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?mode=judge");
  await expect(page.getByRole("button", { name: "Enter Signal City" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await pressButton(page, "Accessible 2D");
  await pressButton(page, "Enter Signal City");
  await pressButton(page, "Enter the wrong world");
  await expect(page.getByLabel("Accessible 2D")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("judge flow respects reduced motion and has no serious accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startJudge(page);
  await collectSignalEvidence(page);
  await expect(page.getByTestId("fracture-animation")).toHaveCSS("animation-name", "none");

  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(scan.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
});

test("an unsupported transfer comparison charges but does not open the portal", async ({ page }) => {
  await reachTransfer(page);
  await page.getByRole("radio", { name: "Compare before and after" }).press("Space");
  await pressButton(page, "Activate the exit portal");
  await expect(page.getByText(/only partially charged/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "A new world tests the same reasoning." })).toBeVisible();
  await expect(page.locator('[data-gamefront-scene="escaped"]')).toHaveCount(0);
});
