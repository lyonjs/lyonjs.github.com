import { test, expect } from '@playwright/test';

test('keeps the mail generator out of search engines', async ({ page }) => {
  await page.goto('/admin/mail');

  await expect(page.getByRole('heading', { name: 'Générateur de mail' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
});

test('returns the requested mail template', async ({ request }) => {
  const response = await request.get('/api/mail?template=speakerAcceptedTalk');

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ subject: expect.any(String), body: expect.any(String) });
});

for (const template of ['unknown', 'constructor', 'toString']) {
  test(`answers 404 for the "${template}" mail template`, async ({ request }) => {
    const response = await request.get(`/api/mail?template=${template}`);

    expect(response.status()).toBe(404);
  });
}
