import { test, expect, _electron as electron } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

async function lancer(userData) {
  const app = await electron.launch({
    args: ['desktop/main.cjs'],
    env: { ...process.env, APP_USER_DATA: userData },
  });
  const page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');
  return { app, page };
}

async function ajouter(page, nom) {
  await page.getByLabel('Nom').fill(nom);
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
}

let userData;
test.beforeEach(() => { userData = fs.mkdtempSync(path.join(os.tmpdir(), 'appli-test-')); });
test.afterEach(() => { fs.rmSync(userData, { recursive: true, force: true }); });

test('DESK-01 : l\'appli s\'ouvre sur l\'écran principal', async () => {
  const { app, page } = await lancer(userData);
  await expect(page).toHaveTitle('Mon appli');
  await expect(page.getByRole('heading', { name: 'Mes éléments' })).toBeVisible();
  await app.close();
});

test('DESK-02 : créer puis supprimer un élément', async () => {
  const { app, page } = await lancer(userData);
  await ajouter(page, 'Test 1');
  await expect(page.getByText('Test 1', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer Test 1' }).click();
  await expect(page.getByText('Test 1', { exact: true })).toHaveCount(0);
  await app.close();
});

test('DESK-03 : fermer puis rouvrir l\'appli conserve les données', async () => {
  const premiere = await lancer(userData);
  await ajouter(premiere.page, 'Test persistant');
  await expect(premiere.page.getByText('Test persistant', { exact: true })).toBeVisible();
  await premiere.app.close();

  const seconde = await lancer(userData);
  await expect(seconde.page.getByText('Test persistant', { exact: true })).toBeVisible();
  await seconde.app.close();
});
