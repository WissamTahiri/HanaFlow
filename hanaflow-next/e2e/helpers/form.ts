import type { Page } from "@playwright/test";

// En dev, la page est visible avant que React la pilote : un champ rempli trop
// tôt est vidé à l'hydratation, et la connexion échoue en « Email invalide ».
export async function waitForForm(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const input = document.querySelector("form input");
    return !!input && Object.keys(input).some((k) => k.startsWith("__reactProps"));
  });
}
