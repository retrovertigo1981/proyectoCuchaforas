import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load homepage successfully', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle(/Cucháforas/);
  });

  test('should display hero section', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('text=Explorar la Cartografía')).toBeVisible();
  });

  test('should navigate to creadoras page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.click('text=Explorar la Cartografía');
    await expect(page).toHaveURL('/creadoras');
  });
});

test.describe('Homepage audio invite', () => {
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'La precarga de audio se valida en Chromium'
  );

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('hasVisited', 'true');
      sessionStorage.setItem('intro_complete', 'true');
      sessionStorage.removeItem('audio_interacted');
      sessionStorage.removeItem('audio_invite_dismissed');
    });
  });

  test('invites to enable audio and hides the invite on activation', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const hint = page.getByText('Escucha la bienvenida', { exact: true });
    await expect(hint).toBeVisible({ timeout: 10000 });

    const button = page.getByRole('button', { name: 'Activar sonido' });
    await button.hover();
    await expect(
      page.getByText('Activar sonido', { exact: true })
    ).toBeVisible();

    await button.click();
    await expect(
      page.getByRole('button', { name: 'Silenciar audio' })
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(hint).toHaveCount(0);
  });
});
