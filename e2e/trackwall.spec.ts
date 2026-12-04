import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "motdepasse123";

function uniqueEmail(label: string): string {
  return `${label}-${Date.now()}-${Math.floor(Math.random() * 10_000)}@example.com`;
}

async function register(page: Page, email: string): Promise<void> {
  await page.goto("/inscription");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mot de passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page).toHaveURL(/\/portefeuilles/);
}

async function setupAirtelWallet(page: Page, initialBalance: string): Promise<void> {
  await page.getByRole("checkbox", { name: /Airtel Money/ }).check();
  await page.getByLabel("Solde actuel (FCFA)").fill(initialBalance);
  await page.getByRole("button", { name: "Enregistrer mes portefeuilles" }).click();
  await expect(page).toHaveURL(/ok=portefeuilles/);
}

async function login(page: Page, email: string, password = PASSWORD): Promise<void> {
  await page.goto("/connexion");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test("inscription → portefeuilles → dépense → solde exact → déconnexion", async ({ page }) => {
  const email = uniqueEmail("parcours");

  await register(page, email);
  await setupAirtelWallet(page, "50 000");

  // US-05 : le solde initial est affiché, sans transaction dans l'historique.
  await expect(page.getByText(/50\s000\sFCFA/)).toBeVisible();
  await expect(page.getByText("Aucune transaction pour l'instant.")).toBeVisible();

  // US-07 : saisie rapide d'une dépense.
  await page.getByRole("link", { name: "Ajouter une transaction" }).click();
  await page.getByLabel("Montant (FCFA)").fill("5 000");
  await page.getByRole("button", { name: "Valider" }).click();

  await expect(page.getByText("Transaction enregistrée.")).toBeVisible();
  await expect(page.getByText(/45\s000\sFCFA/)).toBeVisible();

  // US-09 : la transaction apparaît dans l'historique avec le signe −.
  await page.getByRole("link", { name: "Historique" }).click();
  await expect(page.getByText(/−\s5\s000\sFCFA/)).toBeVisible();

  // US-03 : déconnexion.
  await page.getByRole("link", { name: "Réglages" }).click();
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/\/connexion/);

  // Une page protégée redirige vers la connexion.
  await page.goto("/");
  await expect(page).toHaveURL(/\/connexion/);
});

test("isolation : un utilisateur ne voit ni ne modifie les données d'un autre", async ({
  page,
  browser,
}) => {
  const emailA = uniqueEmail("alice");
  const emailB = uniqueEmail("bob");

  await register(page, emailA);
  await setupAirtelWallet(page, "20 000");

  await page.getByRole("link", { name: "Ajouter une transaction" }).click();
  await page.getByLabel("Montant (FCFA)").fill("7 777");
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.getByText("Transaction enregistrée.")).toBeVisible();

  await page.getByRole("link", { name: "Historique" }).click();
  await page.getByText("Alimentation").click();
  const foreignUrl = page.url();
  expect(foreignUrl).toMatch(/\/transactions\/[a-z0-9]+/i);

  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();

  await register(pageB, emailB);
  await setupAirtelWallet(pageB, "0");

  // Bob ne voit aucune transaction d'Alice.
  await pageB.getByRole("link", { name: "Historique" }).click();
  await expect(pageB.getByText("Aucune transaction pour l'instant.")).toBeVisible();
  await expect(pageB.getByText(/7\s777\sFCFA/)).toHaveCount(0);

  // La transaction d'Alice répond 404 pour Bob.
  const response = await pageB.goto(foreignUrl);
  expect(response?.status()).toBe(404);

  await contextB.close();
});

test("connexion : message générique puis blocage après 5 échecs", async ({ page }) => {
  const email = uniqueEmail("securite");

  for (let attempt = 0; attempt < 5; attempt += 1) {
    await login(page, email, "mauvais-mot-de-passe");
    await expect(page.getByText("Email ou mot de passe incorrect.")).toBeVisible();
  }

  await login(page, email, "mauvais-mot-de-passe");
  await expect(page.getByText(/Trop de tentatives/)).toBeVisible();
});
