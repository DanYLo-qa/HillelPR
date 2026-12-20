const { test, expect } = require('../fixtures/userGaragePage.fixture');

test.describe('Garage page (authenticated fixture)', () => {
  test('user is already logged in and can see Add car button', async ({ userGaragePage }) => {
    await expect(userGaragePage.page).toHaveURL(/\/panel\/garage/);
    await expect(userGaragePage.addCarButton).toBeVisible();
  });
});