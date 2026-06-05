const { test, expect } = require('../fixtures/todo-fixture');

// ─── ADD TODO ────────────────────────────────────────

test.describe('Add Todo', () => {

  test('TC-01: add single todo', async ({ todoPage }) => {
    await todoPage.addTodo('Buy groceries');
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, 'Buy groceries');
  });

  test('TC-02: add multiple todos', async ({ todoPage }) => {
    await todoPage.addTodos(['Buy groceries', 'Cook dinner', 'Wash dishes']);
    await todoPage.expectTodoCount(3);
    await todoPage.expectTodoText(0, 'Buy groceries');
    await todoPage.expectTodoText(1, 'Cook dinner');
    await todoPage.expectTodoText(2, 'Wash dishes');
  });

  test('TC-03: empty input should not add todo', async ({ todoPage }) => {
    await todoPage.addTodo('');
    await todoPage.expectTodoCount(0);
  });

  test('TC-04: spaces only should not add todo', async ({ todoPage }) => {
    await todoPage.addTodo('   ');
    await todoPage.expectTodoCount(0);
  });

  test('TC-05: special characters should display as text', async ({ todoPage }) => {
    const specialText = '<script>alert("xss")</script>';
    await todoPage.addTodo(specialText);
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, specialText);
  });

  test('TC-06: very long text', async ({ todoPage }) => {
    const longText = 'A'.repeat(500);
    await todoPage.addTodo(longText);
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, longText);
  });

  test('TC-07: input field clears after adding', async ({ todoPage }) => {
    await todoPage.addTodo('Test item');
    await expect(todoPage.newTodoInput).toHaveValue('');
  });

  test('TC-08: Thai language input', async ({ todoPage }) => {
    await todoPage.addTodo('ซื้อของ');
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, 'ซื้อของ');
  });
});

// ─── COMPLETE/TOGGLE ─────────────────────────────────

test.describe('Complete Todo', () => {

  test('TC-09: mark as completed', async ({ todoPage }) => {
    await todoPage.addTodo('Buy milk');
    await todoPage.toggleTodo(0);
    await todoPage.expectCompleted(0);
  });

  test('TC-10: unmark completed back to active', async ({ todoPage }) => {
    await todoPage.addTodo('Buy milk');
    await todoPage.toggleTodo(0);
    await todoPage.toggleTodo(0);
    await todoPage.expectNotCompleted(0);
  });

  test('TC-11: toggle all to completed', async ({ todoPage }) => {
    await todoPage.addTodos(['Item 1', 'Item 2', 'Item 3']);
    await todoPage.toggleAll();
    await todoPage.expectCompleted(0);
    await todoPage.expectCompleted(1);
    await todoPage.expectCompleted(2);
  });

  test('TC-12: toggle all back to active', async ({ todoPage }) => {
    await todoPage.addTodos(['Item 1', 'Item 2']);
    await todoPage.toggleAll();
    await todoPage.toggleAll();
    await todoPage.expectNotCompleted(0);
    await todoPage.expectNotCompleted(1);
  });
});

// ─── EDIT ────────────────────────────────────────────

test.describe('Edit Todo', () => {

  test('TC-13: edit by double-click', async ({ todoPage }) => {
    await todoPage.addTodo('Old text');
    await todoPage.editTodo(0, 'New text');
    await todoPage.expectTodoText(0, 'New text');
  });

  test('TC-14: edit to empty should delete', async ({ todoPage }) => {
    await todoPage.addTodo('Delete me');
    await todoPage.editTodo(0, '');
    await todoPage.expectTodoCount(0);
  });

  test('TC-15: press Escape cancels edit', async ({ todoPage }) => {
    await todoPage.addTodo('Original');
    const item = todoPage.todoItems.nth(0);
    await item.getByTestId('todo-title').dblclick();
    const editInput = item.getByRole('textbox', { name: 'Edit' });
    await editInput.fill('Changed');
    await editInput.press('Escape');
    await todoPage.expectTodoText(0, 'Original');
  });
});

// ─── DELETE ──────────────────────────────────────────

test.describe('Delete Todo', () => {

  test('TC-16: delete with destroy button', async ({ todoPage }) => {
    await todoPage.addTodos(['Keep', 'Delete me']);
    await todoPage.removeTodo(1);
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, 'Keep');
  });

  test('TC-17: delete all one by one', async ({ todoPage }) => {
    await todoPage.addTodos(['A', 'B', 'C']);
    await todoPage.removeTodo(2);
    await todoPage.removeTodo(1);
    await todoPage.removeTodo(0);
    await todoPage.expectTodoCount(0);
  });
});

// ─── FILTER ──────────────────────────────────────────

test.describe('Filter', () => {

  test('TC-18: Active filter shows only active items', async ({ todoPage }) => {
    await todoPage.addTodos(['Active item', 'Completed item']);
    await todoPage.toggleTodo(1);
    await todoPage.filterByActive();
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, 'Active item');
  });

  test('TC-19: Completed filter shows only completed items', async ({ todoPage }) => {
    await todoPage.addTodos(['Active item', 'Completed item']);
    await todoPage.toggleTodo(1);
    await todoPage.filterByCompleted();
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, 'Completed item');
  });

  test('TC-20: All filter shows everything', async ({ todoPage }) => {
    await todoPage.addTodos(['Active item', 'Completed item']);
    await todoPage.toggleTodo(1);
    await todoPage.filterByCompleted();
    await todoPage.filterByAll();
    await todoPage.expectTodoCount(2);
  });
});

// ─── CLEAR COMPLETED ─────────────────────────────────

test.describe('Clear Completed', () => {

  test('TC-21: removes all completed items', async ({ todoPage }) => {
    await todoPage.addTodos(['Keep active', 'Done 1', 'Done 2']);
    await todoPage.toggleTodo(1);
    await todoPage.toggleTodo(2);
    await todoPage.clearCompleted();
    await todoPage.expectTodoCount(1);
    await todoPage.expectTodoText(0, 'Keep active');
  });

  test('TC-22: button hidden when no completed items', async ({ todoPage }) => {
    await todoPage.addTodo('Active only');
    await expect(todoPage.clearCompletedButton).not.toBeVisible();
  });
});

// ─── ITEM COUNT ──────────────────────────────────────

test.describe('Item Count', () => {

  test('TC-23: shows correct count', async ({ todoPage }) => {
    await todoPage.addTodos(['A', 'B', 'C']);
    const count = await todoPage.getCount();
    expect(count).toContain('3');
  });

  test('TC-24: count decreases when completing', async ({ todoPage }) => {
    await todoPage.addTodos(['A', 'B']);
    await todoPage.toggleTodo(0);
    const count = await todoPage.getCount();
    expect(count).toContain('1');
  });

  test('TC-25: singular "1 item left"', async ({ todoPage }) => {
    await todoPage.addTodo('Only one');
    const count = await todoPage.getCount();
    expect(count).toMatch(/1 item/);
  });
});

// ─── PERSISTENCE ─────────────────────────────────────

test.describe('Persistence', () => {

  test('TC-26: todos persist after page reload', async ({ todoPage }) => {
    await todoPage.addTodos(['Persist me', 'Me too']);
    await todoPage.page.reload();
    await todoPage.expectTodoCount(2);
    await todoPage.expectTodoText(0, 'Persist me');
  });

  test('TC-27: completed state persists after reload', async ({ todoPage }) => {
    await todoPage.addTodo('Complete and persist');
    await todoPage.toggleTodo(0);
    await todoPage.page.reload();
    await todoPage.expectCompleted(0);
  });
});
