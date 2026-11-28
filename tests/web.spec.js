import { test, expect } from '@playwright/test';

const URL = '/widget/index.html';

async function ajouter(page, nom) {
  await page.getByLabel('Nom').fill(nom);
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
});

test('SC-01 : ouvrir le widget et voir l\'écran principal', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Mes éléments' })).toBeVisible();
  await expect(page.getByLabel('Nom')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enregistrer', exact: true })).toBeVisible();
});

test('SC-02 : créer un élément (cas nominal)', async ({ page }) => {
  await ajouter(page, 'Test 1');
  await expect(page.getByText('Test 1', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Enregistré');
});

test('SC-03 : refuser un nom vide (cas d\'erreur)', async ({ page }) => {
  await ajouter(page, '   ');
  await expect(page.getByRole('alert')).toHaveText('Le nom est obligatoire');
  await expect(page.locator('li')).toHaveCount(0);
});

test('SC-04a : caractères spéciaux affichés tels quels, sans injection HTML', async ({ page }) => {
  await ajouter(page, 'Café « été » & <b>gras</b> 😀');
  await expect(page.getByText('Café « été » & <b>gras</b> 😀', { exact: true })).toBeVisible();
  await expect(page.locator('li b')).toHaveCount(0);
});

test('SC-04b : limite de longueur (100 acceptés, 101 refusés)', async ({ page }) => {
  await ajouter(page, 'a'.repeat(100));
  await expect(page.getByRole('status')).toHaveText('Enregistré');
  await ajouter(page, 'b'.repeat(101));
  await expect(page.getByRole('alert')).toHaveText('100 caractères maximum');
  await expect(page.locator('li')).toHaveCount(1);
});

test('SC-05 : retrouver et modifier un élément', async ({ page }) => {
  await ajouter(page, 'Test 1');
  await page.getByRole('button', { name: 'Modifier Test 1' }).click();
  await page.getByLabel('Nom').fill('Test 2');
  await page.getByRole('button', { name: 'Mettre à jour' }).click();
  await expect(page.getByText('Test 2', { exact: true })).toBeVisible();
  await expect(page.getByText('Test 1', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Mis à jour');
});

test('SC-06 : supprimer un élément', async ({ page }) => {
  await ajouter(page, 'Test 1');
  await page.getByRole('button', { name: 'Supprimer Test 1' }).click();
  await expect(page.getByText('Test 1', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Supprimé');
});

test('SC-07 : les données sont conservées après rechargement', async ({ page }) => {
  await ajouter(page, 'Test 1');
  await page.reload();
  await expect(page.getByText('Test 1', { exact: true })).toBeVisible();
});
