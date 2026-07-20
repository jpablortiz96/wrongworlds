import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function activate(page: Page, role: "button" | "radio" | "checkbox", name: string) {
  const control = page.getByRole(role, { name, exact: role === "button" });
  await control.press(role === "button" ? "Enter" : "Space");
}

async function enterLab(page: Page) {
  await activate(page, "button", "Try your own belief");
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

async function completeBloom(page: Page) {
  await page.getByRole("textbox", { name: "What do you think produced the increase?" }).fill(
    "The irrigation system probably produced the observed plant growth increase.",
  );
  await activate(page, "button", "Commit transfer hypothesis");
  await activate(page, "radio", "Irrigation off vs. on");
  await activate(page, "button", "Run comparison");
  await activate(page, "button", "Build conclusion");
  await page.getByRole("textbox", { name: "What does your evidence support?" }).fill(
    "Irrigation contributed, while rainfall and growing zone also changed and may contribute.",
  );
  await activate(page, "checkbox", "Before-and-after alone is insufficient");
  await activate(page, "checkbox", "Another factor may contribute");
  await activate(page, "button", "Complete transfer and build Evidence Card");
}

test("completes the golden path using keyboard operations and preserves traceable evidence", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "WrongWorlds" })).toBeVisible();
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

  await completeBloom(page);

  await expect(page.getByRole("heading", { name: "What your actions demonstrate" })).toBeVisible();
  await expect(page.getByText("Changing only the campaign changed sales by +10 units in this comparison.")).toBeVisible();
  await expect(page.getByText("Changing only the festival changed sales by +40 units in this comparison.")).toBeVisible();
  await expect(page.getByText("This card records observable actions. It is not a grade, mastery score, or proof of lasting learning.")).toBeVisible();
  await expect(page.getByText("complete_supported", { exact: false })).toBeVisible();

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

test("shows bilingual fixture interpretation and preserves it across view switches", async ({ page }) => {
  await page.goto("/");
  await activate(page, "button", "ES");
  await activate(page, "button", "Probar tu propia creencia");
  await page.getByRole("textbox", { name: "Tu explicaci\u00f3n" }).fill(
    "La campa\u00f1a probablemente produjo el aumento de ventas despu\u00e9s de comenzar.",
  );
  await activate(page, "button", "Confirmar y entrar al Laboratorio");
  await expect(page.getByText("DETERMINISTIC E2E FIXTURE", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Constelaci\u00f3n de Creencias" })).toBeVisible();
  await activate(page, "button", "2D accesible");
  await expect(page.getByText("DETERMINISTIC E2E FIXTURE", { exact: true })).toBeVisible();
});

test("completes the Spanish fixture path from Signal City through Bloom Station", async ({ page }) => {
  await page.goto("/");
  await activate(page, "button", "ES");
  await activate(page, "button", "Probar tu propia creencia");
  await page.getByRole("textbox", { name: "Tu explicaci\u00f3n" }).fill(
    "La campa\u00f1a probablemente produjo el aumento observado de las ventas.",
  );
  await activate(page, "button", "Confirmar y entrar al Laboratorio");
  await expect(page.getByText("DETERMINISTIC E2E FIXTURE", { exact: true })).toBeVisible();
  for (const experiment of ["Antes frente a despu\u00e9s", "Campa\u00f1a apagada frente a activa", "Festival apagado frente a activo"]) {
    await activate(page, "radio", experiment);
    await activate(page, "button", "Ejecutar comparaci\u00f3n");
  }
  await activate(page, "button", "Abrir la fractura");
  await activate(page, "button", "Reconstruir mi explicaci\u00f3n");
  await page.getByRole("textbox", { name: "Explicaci\u00f3n revisada" }).fill(
    "La campa\u00f1a puede contribuir, pero varios cambios exigen comparaciones controladas.",
  );
  for (const concept of [
    "Varios cambios pueden contribuir a un aumento observado.",
    "Se necesita una comparaci\u00f3n controlada para aislar un efecto.",
  ]) await activate(page, "checkbox", concept);
  await activate(page, "button", "Continuar al reto de transferencia");
  await page.getByRole("textbox", { name: "\u00bfQu\u00e9 crees que produjo el aumento?" }).fill(
    "El sistema de riego probablemente contribuy\u00f3 al aumento del crecimiento vegetal.",
  );
  await activate(page, "button", "Confirmar hip\u00f3tesis de transferencia");
  await activate(page, "radio", "Riego apagado frente a activo");
  await activate(page, "button", "Ejecutar comparaci\u00f3n");
  await activate(page, "button", "Construir conclusi\u00f3n");
  await page.getByRole("textbox", { name: "\u00bfQu\u00e9 respalda tu evidencia?" }).fill(
    "El riego contribuy\u00f3, pero la lluvia y la zona tambi\u00e9n pueden explicar parte del cambio.",
  );
  await activate(page, "checkbox", "Antes/despu\u00e9s por s\u00ed solo es insuficiente");
  await activate(page, "checkbox", "Otro factor puede contribuir");
  await activate(page, "button", "Completar transferencia y crear Tarjeta de Evidencia");
  await expect(page.getByRole("heading", { name: "Lo que demuestran tus acciones" })).toBeVisible();
  await expect(page.getByText("complete_supported", { exact: false })).toBeVisible();
});

test("reports an API transport failure and recovers without losing the session", async ({ page }) => {
  let failed = false;
  await page.route("**/*", async (route) => {
    if (!failed && route.request().method() === "POST") {
      failed = true;
      await route.abort();
      return;
    }
    await route.continue();
  });
  await page.goto("/");
  await activate(page, "button", "Try your own belief");
  await page.getByRole("textbox", { name: "Your explanation" }).fill(
    "The campaign probably caused the observed increase in sales.",
  );
  await activate(page, "button", "Commit and enter the World Lab");
  await expect(page.getByText("No action or evidence was lost.", { exact: false })).toBeVisible();
  await page.unroute("**/*");
  await activate(page, "button", "Retry interpretation");
  await expect(page.getByText("DETERMINISTIC E2E FIXTURE", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Separate the signals" })).toBeVisible();
});
