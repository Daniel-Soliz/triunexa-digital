import { test, expect } from '@playwright/test';
test('demo', async ({ page }) => {
  const bad:string[]=[]; page.on('pageerror',e=>bad.push(e.message)); page.on('request',r=>{if(r.url().includes('supabase'))bad.push(r.url())});
  await page.goto('/'); await expect(page.getByText('19 empresas de exemplo')).toBeVisible();
  for (const s of ['Estética','Cabeleireiros','Barbearias','Advocacia','Odontologia','Academias','Pet shops','Restaurantes','Contabilidade','Oficinas']) {
    const b=page.locator('.sector-rail button',{hasText:s}); await b.click(); await expect(page.locator('.lead-card').first()).toBeVisible(); await b.click();
  }
  await page.locator('.company-details-button').first().click(); await expect(page.locator('.company-dialog a')).toBeVisible();
  await page.screenshot({path:'/tmp/tri_dialog.png'}); await page.keyboard.press('Escape');
  await page.locator('#empresas').scrollIntoViewIfNeeded(); await page.screenshot({path:'/tmp/tri.png'});
  await page.setViewportSize({width:390,height:800}); expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(bad).toEqual([]);
});
