import { test, expect } from '@playwright/test';

test('INT-01 : intégration par balise <script> (Shadow DOM)', async ({ page }) => {
  await page.goto('/hosts/script-embed.html');
  await page.getByLabel('Nom').fill('Test 1');
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByText('Test 1', { exact: true })).toBeVisible();
});

test('INT-02 : intégration par <iframe>', async ({ page }) => {
  await page.goto('/hosts/iframe.html');
  const widget = page.frameLocator('#mon-widget');
  await widget.getByLabel('Nom').fill('Test 1');
  await widget.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(widget.getByText('Test 1', { exact: true })).toBeVisible();
});

test('INT-03 : un CSS agressif du site hôte ne déforme pas le widget (et inversement)', async ({ page }) => {
  await page.goto('/hosts/css-agressif.html');
  const bouton = page.getByRole('button', { name: 'Enregistrer', exact: true });
  await expect(bouton).toBeVisible();
  // Le widget garde sa couleur, malgré « button { background: red !important } » du site
  await expect(bouton).toHaveCSS('background-color', 'rgb(31, 78, 120)');
  // Le widget ne modifie pas non plus le bouton du site hôte
  await expect(page.locator('#host-btn')).toHaveCSS('background-color', 'rgb(255, 0, 0)');
  // Et il reste utilisable
  await page.getByLabel('Nom').fill('Test 1');
  await bouton.click();
  await expect(page.getByText('Test 1', { exact: true })).toBeVisible();
});

test('INT-04 : deux widgets sur la même page restent indépendants', async ({ page }) => {
  await page.goto('/hosts/deux-instances.html');
  const w1 = page.locator('#w1');
  const w2 = page.locator('#w2');
  await w1.getByLabel('Nom').fill('Seulement dans le 1');
  await w1.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(w1.getByText('Seulement dans le 1')).toBeVisible();
  await expect(w2.getByText('Seulement dans le 1')).toHaveCount(0);
});

test('INT-05 : aucune erreur JavaScript dans la console du site hôte', async ({ page }) => {
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto('/hosts/script-embed.html');
  await page.getByLabel('Nom').fill('Test 1');
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  expect(erreurs).toEqual([]);
});
