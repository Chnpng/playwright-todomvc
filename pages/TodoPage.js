const { expect } = require('@playwright/test');

class TodoPage {
  constructor(page) {
    this.page = page;
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.getByTestId('todo-item');
    this.todoCount = page.getByTestId('todo-count');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
    this.filterAll = page.getByRole('link', { name: 'All' });
    this.filterActive = page.getByRole('link', { name: 'Active' });
    this.filterCompleted = page.getByRole('link', { name: 'Completed' });
  }

  async goto() {
    await this.page.goto('https://demo.playwright.dev/todomvc/#/');
  }

  async addTodo(text) {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press('Enter');
  }

  async addTodos(texts) {
    for (const text of texts) {
      await this.addTodo(text);
    }
  }

  async removeTodo(index) {
    const item = this.todoItems.nth(index);
    await item.hover();
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  async editTodo(index, newText) {
    const item = this.todoItems.nth(index);
    await item.getByTestId('todo-title').dblclick();
    const editInput = item.getByRole('textbox', { name: 'Edit' });
    await editInput.fill(newText);
    await editInput.press('Enter');
  }

  async toggleTodo(index) {
    await this.todoItems.nth(index).getByRole('checkbox').click();
  }

  async toggleAll() {
    await this.page.locator('label[for="toggle-all"]').click();
  }

  async clearCompleted() {
    await this.clearCompletedButton.click();
  }

  async filterByAll() { await this.filterAll.click(); }
  async filterByActive() { await this.filterActive.click(); }
  async filterByCompleted() { await this.filterCompleted.click(); }

  async getCount() {
    return (await this.todoCount.textContent()) ?? '';
  }

  async expectTodoCount(count) {
    await expect(this.todoItems).toHaveCount(count);
  }

  async expectTodoText(index, text) {
    await expect(this.todoItems.nth(index).getByTestId('todo-title')).toHaveText(text);
  }

  async expectCompleted(index) {
    await expect(this.todoItems.nth(index)).toHaveClass(/completed/);
  }

  async expectNotCompleted(index) {
    await expect(this.todoItems.nth(index)).not.toHaveClass(/completed/);
  }
}

module.exports = { TodoPage };
