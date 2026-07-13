import { expect, test, type Page } from "@playwright/test";

async function activate(page: Page, role: "button" | "radio" | "checkbox", name: string) {
  const control = page.getByRole(role, { name, exact: role === "button" });
  await control.press(role === "button" ? "Enter" : "Space");
}

async function enterImmersiveLab(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Immersive" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await activate(page, "button", "Begin investigation");
  await page.getByRole("textbox", { name: "Your explanation" }).fill(
    "The campaign probably caused the increase.",
  );
  await activate(page, "radio", "High");
  await expect(page.getByTestId("immersive-stage")).toBeVisible();
  await activate(page, "button", "Commit and enter the World Lab");
  await expect(page.getByRole("heading", { name: "Separate the signals" })).toBeVisible();
  await expect(page.getByTestId("immersive-stage")).toBeVisible();
}

async function runExperiment(page: Page, name: string) {
  await activate(page, "radio", name);
  await activate(page, "button", "Run comparison");
}

async function openFracture(page: Page) {
  await runExperiment(page, "Campaign off vs. on");
  await runExperiment(page, "Festival off vs. on");
  await activate(page, "button", "Open the fracture");
  await expect(
    page.getByText("Your claim was possible. Your evidence was incomplete."),
  ).toBeVisible();
}

test("completes the immersive golden path through accessible DOM controls", async ({ page }) => {
  await enterImmersiveLab(page);
  await runExperiment(page, "Before vs. after");
  await openFracture(page);
  await activate(page, "button", "Rebuild my explanation");

  await page.getByRole("textbox", { name: "Revised explanation" }).fill(
    "The campaign may contribute, while multiple changes require controlled comparisons.",
  );
  for (const concept of [
    "Multiple changes may contribute to one observed increase.",
    "A controlled comparison is needed to isolate one effect.",
    "Before-and-after evidence does not establish the primary cause.",
    "The campaign may contribute without explaining the whole increase.",
  ]) {
    await activate(page, "checkbox", concept);
  }
  await activate(page, "button", "Continue to transfer challenge");
  await activate(
    page,
    "radio",
    "Compare similar students who differ in tutoring access while class size and preparation hours remain comparable.",
  );
  await page.getByRole("textbox", { name: "Why is that evidence useful?" }).fill(
    "It isolates access while the other explanations remain comparable.",
  );
  await activate(page, "button", "Generate my Evidence Card");

  await expect(page.getByRole("heading", { name: "What your actions demonstrate" })).toBeVisible();
  await expect(page.getByText("Changing only the campaign changed sales by +10 units in this comparison.")).toBeVisible();
  await expect(page.getByText("Changing only the festival changed sales by +40 units in this comparison.")).toBeVisible();
});

test("switches views without changing session, action history, or evidence", async ({ page }) => {
  await enterImmersiveLab(page);
  await runExperiment(page, "Campaign off vs. on");
  await expect(page.getByText("1 recorded")).toBeVisible();

  await activate(page, "button", "Accessible 2D");
  await expect(page.getByRole("button", { name: "Accessible 2D" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText("+10 · controlled")).toBeVisible();
  await expect(page.getByText("1 recorded")).toBeVisible();

  await activate(page, "button", "Immersive");
  await expect(page.getByTestId("immersive-stage")).toBeVisible();
  await expect(page.getByText("+10 · controlled")).toBeVisible();
  await expect(page.getByText("Verified record")).toHaveCount(1);
});

test("falls back automatically when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type === "webgl" || type === "webgl2") return null;
      return original.call(this, type, ...(args as []));
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/");

  await expect(page.getByRole("button", { name: "Accessible 2D" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: "Immersive" })).toBeDisabled();
  await activate(page, "button", "Begin investigation");
  await page.getByRole("textbox", { name: "Your explanation" }).fill("A tentative claim.");
  await activate(page, "button", "Commit and enter the World Lab");
  await expect(page.getByTestId("immersive-stage")).toHaveCount(0);
  await expect(page.locator(".emptyScene").getByText("No experiment recorded yet.")).toBeVisible();
});

test("renders stable immersive states and simplifies the fracture with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await enterImmersiveLab(page);
  await expect(page.getByTestId("immersive-stage")).toHaveScreenshot("signal-city-entry.png", {
    animations: "disabled",
    timeout: 15_000,
  });

  await runExperiment(page, "Before vs. after");
  await expect(page.getByTestId("immersive-stage")).toHaveScreenshot("signal-city-active.png", {
    animations: "disabled",
    timeout: 15_000,
  });
  await runExperiment(page, "Campaign off vs. on");
  await expect(page.locator(".evidenceTray")).toHaveScreenshot("evidence-tray-partial.png", {
    animations: "disabled",
    timeout: 15_000,
  });
  await runExperiment(page, "Festival off vs. on");
  await activate(page, "button", "Open the fracture");

  await expect(page.getByRole("button", { name: "Skip fracture animation" })).toHaveCount(0);
  await expect(page.getByTestId("fracture-animation")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".fracturePanel")).toHaveScreenshot("fracture-resolved.png", {
    animations: "disabled",
    timeout: 15_000,
  });
});
