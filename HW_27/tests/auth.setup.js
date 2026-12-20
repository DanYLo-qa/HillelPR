const { test: setup, expect } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs');

const authFile = path.resolve(__dirname, '../../playwright/.auth/user.json');

async function login(page, email, password) {
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.locator('#signinEmail').fill(email);
  await page.locator('#signinPassword').fill(password);
  await page.getByRole('button', { name: /login/i }).click();
}

setup('authenticate or register user', async ({ page }) => {
  const email = process.env.USER_EMAIL?.trim();
  const password = process.env.USER_PASSWORD?.trim();
  const firstName = (process.env.USER_FIRST_NAME || 'Danylo').trim();
  const lastName = (process.env.USER_LAST_NAME || 'Test').trim();

  if (!email || !password) {
    throw new Error('USER_EMAIL або USER_PASSWORD не задані в .env');
  }

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  await page.goto('/');

  await login(page, email, password);

  const garageHeadingOrBtn = page.getByRole('button', { name: /add car/i });
  const signInError = page.locator('.modal-content').getByText(/wrong email or password/i);

  const outcome = await Promise.race([
    garageHeadingOrBtn.waitFor({ state: 'visible', timeout: 8000 }).then(() => 'logged_in'),
    signInError.waitFor({ state: 'visible', timeout: 8000 }).then(() => 'invalid_creds'),
  ]).catch(() => 'unknown');

  if (outcome !== 'logged_in') {
    
    if (outcome !== 'logged_in') {
    const dialog = page.getByRole('dialog');
    const closeBtn = dialog.getByRole('button', { name: /close/i });

    if (await dialog.isVisible().catch(() => false)) {
      await closeBtn.click();
      await dialog.waitFor({ state: 'hidden' });
    }

    await page.getByRole('button', { name: /^sign up$/i }).click();
    await expect(dialog.getByRole('heading', { name: /registration/i })).toBeVisible();

    await page.locator('#signupName').fill(firstName);
    await page.locator('#signupLastName').fill(lastName);
    await page.locator('#signupEmail').fill(email);
    await page.locator('#signupPassword').fill(password);
    await page.locator('#signupRepeatPassword').fill(password);
    await page.getByRole('button', { name: /register/i }).click();
  }

    const alreadyExists = page.getByRole('dialog').getByText(/user already exists/i);
    if (await alreadyExists.isVisible({ timeout: 5000 }).catch(() => false)) {
      await page.getByRole('dialog').getByRole('button', { name: /close/i }).click();
      await login(page, email, password);
    }
  }

  await expect(page).toHaveURL(/\/panel\/garage/, { timeout: 15000 });
  await expect(garageHeadingOrBtn).toBeVisible();
  await page.context().storageState({ path: authFile });
});