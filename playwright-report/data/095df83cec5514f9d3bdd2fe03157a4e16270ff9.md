# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> navigation to role selection works
- Location: tests/smoke.spec.ts:16:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /Create Account/i })

```

# Page snapshot

```yaml
- main [ref=e5]:
  - img "Scenic View" [ref=e7]
  - generic [ref=e10]:
    - generic [ref=e11]: Jolie
    - generic [ref=e14]:
      - heading "Your AI Travel Co-pilot" [level=1] [ref=e15]
      - paragraph [ref=e16]: Experience the world with a distinguished digital concierge. Jolie curates historical insights and hidden gems.
    - generic [ref=e17]:
      - button "Next Experience" [ref=e18]:
        - generic [ref=e19]: Next Experience
        - img [ref=e20]
      - button "Already an explorer? Sign In" [ref=e22]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('has title and loads login page', async ({ page }) => {
  4  |   await page.goto('/');
  5  |   
  6  |   // Check for the "Jolie" branding on the login page (visual side)
  7  |   await expect(page.getByText('Jolie', { exact: true }).first()).toBeVisible();
  8  |   
  9  |   // Check for the heading on the auth side
  10 |   // By default it should show "WELCOME BACK" or "Resume Journey"
  11 |   const heading = page.locator('h2');
  12 |   await expect(heading).toBeVisible();
  13 |   await expect(heading).toContainText(/Resume Journey|Create Heritage/);
  14 | });
  15 | 
  16 | test('navigation to role selection works', async ({ page }) => {
  17 |   await page.goto('/');
  18 |   
  19 |   // Click on "Create Account"
> 20 |   await page.getByRole('button', { name: /Create Account/i }).click();
     |                                                               ^ Error: locator.click: Test timeout of 30000ms exceeded.
  21 |   
  22 |   // Now it should show "CONTINUE AS" or "Create Heritage"
  23 |   await expect(page.getByText(/CONTINUE AS|Create Heritage/i).first()).toBeVisible();
  24 | });
  25 | 
```