import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('triunexa-feedback-prompt', '1'));
});

test('landing pública preserva identidade Onda e catálogo real', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.public-platform')).toHaveClass(/onda-view/);
  await expect(page.getByRole('heading', { level: 1, name: 'Boas conexões. Novas possibilidades.' })).toBeVisible();
  await expect(page.locator('.onda-image-aperture img')).toHaveAttribute('src', /onda-orbit\.jpg$/);
  await expect(page.getByRole('heading', { name: 'Espaçolaser' })).toBeVisible();
  await expect(page.locator('.core-canvas')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Explorar empresas' })).toHaveAttribute('href', '#empresas');
});

test('busca da abertura leva aos filtros sem alterar a ficha comercial', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('O que você procura?').fill('Espaçolaser');
  await page.getByRole('button', { name: 'Pesquisar no catálogo' }).click();
  await expect(page).toHaveURL(/#empresas$/);
  await expect(page.getByLabel('Buscar empresas', { exact: true })).toHaveValue('Espaçolaser');
  await page.getByRole('button', { name: /^Advocacia/ }).click();
  await expect(page.getByText('Nenhum resultado por aqui')).toBeVisible();
  await page.getByRole('button', { name: 'Limpar filtros ×' }).click();
  await page.getByRole('button', { name: 'Ver informações de Espaçolaser' }).click();
  await expect(page.getByRole('dialog', { name: 'Espaçolaser' })).toBeVisible();
});

test('menu compacto e catálogo continuam acessíveis no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await expect(page.getByRole('link', { name: 'Como funciona' })).toBeVisible();
  await page.getByRole('link', { name: 'Catálogo', exact: true }).click();
  await expect(page).toHaveURL(/#empresas$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Ver informações de Espaçolaser' }).click();
  await expect(page.getByRole('dialog', { name: 'Espaçolaser' })).toBeVisible();
  await page.keyboard.press('Escape');
});

test('movimento reduzido desativa rotação da imagem e do anel', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const orbit of await page.locator('.onda-orbit').all()) {
    await expect(orbit).toHaveCSS('animation-name', 'none');
  }
  await expect(page.locator('.onda-image-aperture img')).toHaveCSS('animation-name', 'none');
});
