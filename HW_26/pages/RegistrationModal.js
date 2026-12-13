import { expect } from '@playwright/test';

export class RegistrationModal {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Заголовок і кнопка відкриття модалки
    this.openSignUpButton = page.getByRole('button', { name: 'Sign up' });
    this.heading = page.getByText('Registration', { exact: true });

    // Поля форми
    this.nameInput = page.locator('#signupName');
    this.lastNameInput = page.locator('#signupLastName');
    this.emailInput = page.locator('#signupEmail');
    this.passwordInput = page.locator('#signupPassword');
    this.repeatPasswordInput = page.locator('#signupRepeatPassword');

    // Кнопка реєстрації
    this.registerButton = page.getByRole('button', { name: 'Register' });
  }

  async open() {
    await this.openSignUpButton.click();
    await expect(this.heading).toBeVisible();
  }

  async fillRegistrationForm({ name, lastName, email, password, repeatPassword }) {
    if (name !== undefined) {
      await this.nameInput.fill(name);
    }
    if (lastName !== undefined) {
      await this.lastNameInput.fill(lastName);
    }
    if (email !== undefined) {
      await this.emailInput.fill(email);
    }
    if (password !== undefined) {
      await this.passwordInput.fill(password);
    }
    if (repeatPassword !== undefined) {
      await this.repeatPasswordInput.fill(repeatPassword);
    }
  }

  async submit() {
    await expect(this.registerButton).toBeEnabled();
    await this.registerButton.click();
  }

  async expectRegisterDisabled() {
    await expect(this.registerButton).toBeDisabled();
  }

  async expectErrorVisible(errorText) {
    await expect(this.page.getByText(errorText, { exact: true })).toBeVisible();
  }
}