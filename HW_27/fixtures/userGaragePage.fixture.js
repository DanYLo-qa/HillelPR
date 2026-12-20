const base = require('@playwright/test');
const path = require('node:path');
const { GaragePage } = require('../pages/GaragePage');

const authFile = path.resolve(__dirname, '../../playwright/.auth/user.json');

const test = base.test.extend({
  userGaragePage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: authFile });
    const page = await context.newPage();
    const garagePage = new GaragePage(page);

    await garagePage.open();
    await use(garagePage);

    await context.close();
  },
});

const expect = base.expect;

module.exports = { test, expect };