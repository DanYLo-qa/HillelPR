import { test, expect } from '@playwright/test';

const BASE_URL = 'https://guest:welcome2qauto@qauto.forstudy.space/';

test.describe('Registration form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    // Відкриваємо модальне вікно реєстрації
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByText('Registration')).toBeVisible();
  });

  test('1. Positive: successful user registration', async ({ page }) => {
    
    const uniqueEmail = `aqa-user-${Date.now()}@test.com`;

    await page.locator('#signupName').fill('John');
    await page.locator('#signupLastName').fill('Doe');
    await page.locator('#signupEmail').fill(uniqueEmail);
    await page.locator('#signupPassword').fill('Pass1234');
    await page.locator('#signupRepeatPassword').fill('Pass1234');

    const registerBtn = page.getByRole('button', { name: 'Register' });
    await expect(registerBtn).toBeEnabled();
    await registerBtn.click();

    
    await expect(page).toHaveURL(/garage/);
  });

  test('2. Negative: empty required fields show errors and disable Register', async ({ page }) => {
    const nameInput = page.locator('#signupName');
    const lastNameInput = page.locator('#signupLastName');
    const emailInput = page.locator('#signupEmail');
    const passwordInput = page.locator('#signupPassword');
    const repeatPasswordInput = page.locator('#signupRepeatPassword');
    const modalTitle = page.getByText('Registration');

    
    for (const input of [nameInput, lastNameInput, emailInput, passwordInput, repeatPasswordInput]) {
      await input.click();
      await modalTitle.click();
    }

 await expect(page.getByText('Name required', { exact: true })).toBeVisible();
await expect(page.getByText('Last name required', { exact: true })).toBeVisible();
await expect(page.getByText('Email required', { exact: true })).toBeVisible();
await expect(page.getByText('Password required', { exact: true })).toBeVisible();
await expect(page.getByText('Re-enter password required', { exact: true })).toBeVisible();

await expect(page.getByRole('button', { name: 'Register' })).toBeDisabled();
  });

  test('3. Negative: invalid Name (non-English characters and wrong length)', async ({ page }) => {
    const nameInput = page.locator('#signupName');

    // Не англійські символи
    await nameInput.fill('Іван');
    await nameInput.blur();
    await expect(page.getByText('Name is invalid')).toBeVisible();

    // Занадто коротке (1 символ, мінімум 2)
    await nameInput.fill('A');
    await nameInput.blur();
    await expect(page.getByText('Name has to be from 2 to 20 characters long')).toBeVisible();

    // Занадто довге (21 символ, максимум 20)
    await nameInput.fill('A'.repeat(21));
    await nameInput.blur();
    await expect(page.getByText('Name has to be from 2 to 20 characters long')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Register' })).toBeDisabled();
  });

  test('4. Negative: invalid Last name', async ({ page }) => {
    const lastNameInput = page.locator('#signupLastName');

    await lastNameInput.fill('12345');
    await lastNameInput.blur();
    await expect(page.getByText('Last name is invalid')).toBeVisible();

    await lastNameInput.fill('D');
    await lastNameInput.blur();
    await expect(page.getByText('Last name has to be from 2 to 20 characters long')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Register' })).toBeDisabled();
  });

  test('5. Negative: incorrect Email format', async ({ page }) => {
    const emailInput = page.locator('#signupEmail');

    await emailInput.fill('aqa-not-an-email');
    await emailInput.blur();
    await expect(page.getByText('Email is incorrect')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Register' })).toBeDisabled();
  });

  test('6. Negative: weak or wrong-length Password', async ({ page }) => {
    const passwordInput = page.locator('#signupPassword');

    // Закороткий пароль (менше 8 символів)
    await passwordInput.fill('Ab1');
    await passwordInput.blur();
    await expect(
      page.getByText('Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter')
    ).toBeVisible();

    // Без великої літери
    await passwordInput.fill('abcdefg1');
    await passwordInput.blur();
    await expect(
      page.getByText('Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter')
    ).toBeVisible();

    await expect(page.getByRole('button', { name: 'Register' })).toBeDisabled();
  });

  test('7. Negative: Re-enter password does not match Password', async ({ page }) => {
    await page.locator('#signupPassword').fill('Pass1234');
    await page.locator('#signupRepeatPassword').fill('Pass9999');
    await page.locator('#signupRepeatPassword').blur();

    await expect(page.getByText('Passwords do not match')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Register' })).toBeDisabled();
  });
});