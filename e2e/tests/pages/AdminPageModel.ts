import { type Page, type Locator, expect } from "@playwright/test";

export class AdminPageModel {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto("/admin");
  }

  async switchTab(tabName: string) {
    await this.page.locator(`button:has-text("${tabName}")`).click();
  }

  // Users Tab
  async clickNewUser() {
    await this.page.locator('button:has-text("+ Neuer Benutzer")').click();
  }

  async fillUserForm(name: string, email: string, password: string, role: string) {
    const form = this.page.locator("form");
    await form.locator('input[type="text"]').fill(name);
    await form.locator('input[type="email"]').fill(email);
    await form.locator('input[type="password"]').fill(password);
    await form.locator("select").selectOption(role);
  }

  async submitUserForm() {
    await this.page.locator('button:has-text("Benutzer erstellen")').click();
  }

  async expectUserInList(name: string) {
    await expect(this.page.locator(`text=${name}`)).toBeVisible({ timeout: 5000 });
  }

  async expectUserError(message: string) {
    await expect(this.page.locator(".bg-red-50")).toContainText(message, { timeout: 5000 });
  }

  // Products Tab
  async clickNewProduct() {
    await this.page.locator('button:has-text("+ Neues Produkt")').click();
  }

  async fillProductForm(name: string, price: string, category: string) {
    const form = this.page.locator("form");
    await form.locator('input[type="text"]').first().fill(name);
    await form.locator('input[type="number"]').fill(price);
    if (category) {
      await form.locator("select").first().selectOption(category);
    }
  }

  async submitProductForm() {
    await this.page.locator('button:has-text("Speichern")').click();
  }

  async expectProductInList(name: string) {
    await expect(this.page.locator(`text=${name}`)).toBeVisible({ timeout: 5000 });
  }

  async deleteProduct(name: string) {
    const card = this.page.locator(`.card:has-text("${name}")`);
    await card.locator('button:has-text("Loeschen")').click();
    this.page.on("dialog", (dialog) => dialog.accept());
  }
}
