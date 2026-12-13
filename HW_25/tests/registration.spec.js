import { test, expect } from '@playwright/test';
import { RegistrationModal } from '../pages/RegistrationModal.js';

const BASE_URL = 'https://guest:welcome2qauto@qauto.forstudy.space/';

test.describe('Registration form (POM)', () => {
  let registrationModal;

  test.beforeEach(async ({ page }) => {
    registrationModal = new RegistrationModal(page);
    await page.goto(BASE_URL);
    await registrationModal.open();
  });

  test('1. Positive: successful user registration', async ({ page }) => {
    const uniqueEmail = `aqa-user-${Date.now()}@test.com`;

    await registrationModal.fillRegistrationForm({
      name: 'John',
      lastName: 'Doe',
      email: uniqueEmail,
      password: 'Pass1234',
      repeatPassword: 'Pass1234',
    });

    await registrationModal.submit();
    await expect(page).toHaveURL(/garage/);
  });

  test('2. Negative: empty required fields show errors and disable Register', async () => {
    for (const input of [
      registrationModal.nameInput,
      registrationModal.lastNameInput,
      registrationModal.emailInput,
      registrationModal.passwordInput,
      registrationModal.repeatPasswordInput,
    ]) {
      await input.click();
      await registrationModal.heading.click();
    }

    await registrationModal.expectErrorVisible('Name required');
    await registrationModal.expectErrorVisible('Last name required');
    await registrationModal.expectErrorVisible('Email required');
    await registrationModal.expectErrorVisible('Password required');
    await registrationModal.expectErrorVisible('Re-enter password required');
    await registrationModal.expectRegisterDisabled();
  });

  test('3. Negative: invalid Name (non-English characters and wrong length)', async () => {
    await registrationModal.nameInput.fill('Іван');
    await registrationModal.nameInput.blur();
    await registrationModal.expectErrorVisible('Name is invalid');

    await registrationModal.nameInput.fill('A');
    await registrationModal.nameInput.blur();
    await registrationModal.expectErrorVisible('Name has to be from 2 to 20 characters long');

    await registrationModal.nameInput.fill('A'.repeat(21));
    await registrationModal.nameInput.blur();
    await registrationModal.expectErrorVisible('Name has to be from 2 to 20 characters long');

    await registrationModal.expectRegisterDisabled();
  });

  test('4. Negative: invalid Last name', async () => {
    await registrationModal.lastNameInput.fill('12345');
    await registrationModal.lastNameInput.blur();
    await registrationModal.expectErrorVisible('Last name is invalid');

    await registrationModal.lastNameInput.fill('D');
    await registrationModal.lastNameInput.blur();
    await registrationModal.expectErrorVisible('Last name has to be from 2 to 20 characters long');

    await registrationModal.expectRegisterDisabled();
  });

  test('5. Negative: incorrect Email format', async () => {
    await registrationModal.emailInput.fill('aqa-not-an-email');
    await registrationModal.emailInput.blur();
    await registrationModal.expectErrorVisible('Email is incorrect');

    await registrationModal.expectRegisterDisabled();
  });

  test('6. Negative: weak or wrong-length Password', async () => {
    const passwordError =
      'Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter';

    await registrationModal.passwordInput.fill('Ab1');
    await registrationModal.passwordInput.blur();
    await registrationModal.expectErrorVisible(passwordError);

    await registrationModal.passwordInput.fill('abcdefg1');
    await registrationModal.passwordInput.blur();
    await registrationModal.expectErrorVisible(passwordError);

    await registrationModal.expectRegisterDisabled();
  });

  test('7. Negative: Re-enter password does not match Password', async () => {
    await registrationModal.passwordInput.fill('Pass1234');
    await registrationModal.repeatPasswordInput.fill('Pass9999');
    await registrationModal.repeatPasswordInput.blur();

    await registrationModal.expectErrorVisible('Passwords do not match');
    await registrationModal.expectRegisterDisabled();
  });
});