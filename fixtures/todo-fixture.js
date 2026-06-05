const { test: base } = require('@playwright/test');
const { TodoPage } = require('../pages/TodoPage');

const test = base.extend({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await use(todoPage);
  },
});

module.exports = { test, expect: require('@playwright/test').expect };
