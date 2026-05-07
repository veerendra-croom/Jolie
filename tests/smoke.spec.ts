import { test, expect } from '@playwright/test';

test('has onboarding and navigates to login', async ({ page }) => {
  await page.goto('/');
  
  // Check for the "Jolie" branding on onboarding
  await expect(page.getByText('Jolie', { exact: true }).first()).toBeVisible();
  
  // Check for onboarding title
  await expect(page.getByText('Your AI Travel Co-pilot')).toBeVisible();

  // Click on "Already an explorer? Sign In"
  await page.getByRole('button', { name: /Sign In/i }).click();

  // Now it should show "Resume Journey" or "Create Heritage" on the login page
  const heading = page.locator('h2');
  await expect(heading).toBeVisible();
  await expect(heading).toContainText(/Resume Journey|Create Heritage/);
});

test('onboarding flow works', async ({ page }) => {
  await page.goto('/');
  
  // Click through onboarding
  await page.getByRole('button', { name: /Next Experience/i }).click();
  await expect(page.getByText('Boutique Storytelling')).toBeVisible();
  
  await page.getByRole('button', { name: /Next Experience/i }).click();
  await expect(page.getByText('Expert Guidance')).toBeVisible();

  await page.getByRole('button', { name: /Begin Journey/i }).click();
  
  // Should land on Role Selection
  await expect(page.getByText(/CHOOSE YOUR PATH/i)).toBeVisible();
});
