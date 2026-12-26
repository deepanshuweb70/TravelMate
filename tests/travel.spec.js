import { test, expect } from '@playwright/test';

test('search and save a destination', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Destination', { exact: true }).fill('Kyoto');
  await page.getByRole('button', { name: /Kyoto Japan/ }).click();
  await page.getByRole('button', { name: 'Search trips' }).click();
  await expect(page.getByText('1 destination found')).toBeVisible();
  await page.getByRole('button', { name: 'Save Kyoto' }).click();
  await page.getByRole('link', { name: 'My trips' }).first().click();
  await page.getByRole('tab', { name: /Saved places/ }).click();
  await expect(page.getByRole('link', { name: 'Kyoto', exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('tab', { name: /Saved places/ }).click();
  await expect(page.getByRole('link', { name: 'Kyoto', exact: true })).toBeVisible();
});

test('booking retains progress on reload and appears in dashboard', async ({ page }) => {
  await page.goto('/destination/lake-como');
  await page.getByRole('tab', { name: 'Itinerary' }).click();
  await expect(page.getByText('Day 1')).toBeVisible();
  await page.getByRole('button', { name: 'Book this trip' }).click();
  await page.getByLabel(/Comfort flight/).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel(/Premium hotel/).check();
  await page.reload();
  await expect(page.getByLabel(/Premium hotel/)).toBeChecked();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Confirm demo booking' }).click();
  await expect(page.getByRole('status')).toContainText('Demo booking confirmed');
  await expect(page.getByRole('heading', { name: 'Lake Como' })).toBeVisible();
});

test('filters and theme controls work on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/explore');
  await page.getByRole('button', { name: 'Nature', exact: true }).click();
  await expect(page.getByText('2 destinations found')).toBeVisible();
  await page.getByLabel('Sort destinations').selectOption('price');
  await page.getByRole('button', { name: 'Enable dark mode' }).click();
  await expect(page.locator('.app')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('.app')).toHaveClass(/dark/);
});

test('calendar selects a range and map markers select destinations', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Destination', { exact: true }).fill('All destinations');
  await page.getByRole('button', { name: /Add dates/ }).click();
  const days = page.locator('.calendar-grid button:not(:disabled)');
  if (await days.count() < 2) await page.getByRole('button', { name: 'Next month' }).click();
  await days.first().click();
  await days.nth(1).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Search trips' }).click();
  await page.getByRole('button', { name: /Map view/ }).click();
  await page.getByRole('button', { name: /Lake Como Italy/ }).click();
  await expect(page.locator('.map-item.active')).toContainText('Lake Como');
  await page.locator('.map-marker[title="Lake Como"]').hover();
  await expect(page.getByRole('tooltip')).toContainText('Lake Como');
});
