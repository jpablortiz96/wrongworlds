import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function activate(page: Page, role: "button" | "radio" | "checkbox", name: string) {
  const control = page.getByRole(role, { name, exact: role === "button" });
  await control.press(role === "button" ? "Enter" : "Space");
}

async function enterLab(page: Page) {
  await activate(page, "button", "Begin investigation");
  const belief = page.getByRole("textbox", { name: "Your explanation" });
  await belief.focus();
  await page.keyboard.type("The campaign probably caused the increase.");
  await activate(page, "radio", "High");
  await activate(page, "button", "Commit and enter the World Lab");
  await expect(page.getByRole("heading", { name: "Separate the signals" })).toBeVisible();
}

async function runExperiment(page: Page, name: string) {
  await activate(page, "radio", name);
  await activate(page, "button", "Run comparison");
}

async function reachFracture(page: Page) {
  await enterLab(page);
  await runExperiment(page, "Before vs. after");
  await runExperiment(page, "Campaign off vs. on");
  await runExperiment(page, "Festival off vs. on");
  await expect(page.getByText("Evidence threshold reached. The fracture is now available.")).toBeVisible();
  await activate(page, "button", "Open the fracture");
}

test("completes the golden path using keyboard operations and preserves traceable evidence", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Signal City" })).toBeVisible();
  await reachFracture(page);

  await expect(
    page.getByRole("heading", { name: "The +70 increase is a bundle, not one effect" }),
  ).toBeVisible();
  await activate(page, "button", "Rebuild my explanation");

  const reflection = page.getByRole("textbox", { name: "Revised explanation" });
  await reflection.focus();
  await page.keyboard.type(
    "The campaign may contribute, but several changes require controlled comparisons.",
  );
  for (const name of [
    "Multiple changes may contribute to one observed increase.",
    "A controlled comparison is needed to isolate one effect.",
    "Before-and-after evidence does not establish the primary cause.",
    "The campaign may contribute without explaining the whole increase.",
  ]) {
    await activate(page, "checkbox", name);
  }
  await activate(page, "button", "Continue to transfer challenge");

  await activate(
    page,
    "radio",
    "Compare similar students who differ in tutoring access while class size and preparation hours remain comparable.",
  );
  const transfer = page.getByRole("textbox", { name: "Why is that evidence useful?" });
  await transfer.focus();
  await page.keyboard.type("It changes tutoring access while the other explanations stay comparable.");
  await activate(page, "button", "Generate my Evidence Card");

  await expect(page.getByRole("heading", { name: "What your actions demonstrate" })).toBeVisible();
  await expect(page.getByText("Changing only the campaign changed sales by +10 units in this comparison.")).toBeVisible();
  await expect(page.getByText("Changing only the festival changed sales by +40 units in this comparison.")).toBeVisible();
  await expect(page.getByText("This card records observable actions. It is not a grade, mastery score, or proof of lasting learning.")).toBeVisible();

  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const seriousOrCritical = scan.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(seriousOrCritical).toEqual([]);
});

test("switches language without changing the active phase or experiment record", async ({ page }) => {
  await page.goto("/");
  await enterLab(page);
  await runExperiment(page, "Campaign off vs. on");
  await expect(page.getByText("+10 · controlled")).toBeVisible();

  await activate(page, "button", "ES");
  await expect(page.getByRole("heading", { name: "Separa las señales" })).toBeVisible();
  await expect(page.getByText("+10 · controlled")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
});

test("reduced-motion preference simplifies the fracture animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await reachFracture(page);

  const fracture = page.getByTestId("fracture-animation");
  await expect(fracture).toBeVisible();
  await expect(fracture).toHaveCSS("animation-name", "none");
});

test("intro has no serious or critical automated accessibility violations", async ({ page }) => {
  await page.goto("/");
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    scan.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    ),
  ).toEqual([]);
});
