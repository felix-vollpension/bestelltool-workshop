import { type Page, type Locator, expect } from "@playwright/test";

export class HomePageModel {
  readonly page: Page;
  readonly productTable: Locator;
  readonly orderSidebar: Locator;
  readonly submitOrderButton: Locator;
  readonly ordererSelect: Locator;
  readonly locationSelect: Locator;
  readonly deliveryDateInput: Locator;
  readonly deliveryTimeSelect: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productTable = page.locator("table");
    this.orderSidebar = page.locator("text=Bestellung").first();
    this.submitOrderButton = page.locator("text=Bestellung aufgeben");
    this.ordererSelect = page.locator('select').first();
    this.locationSelect = page.locator('select').nth(1);
    this.deliveryDateInput = page.locator('input[type="date"]');
    this.deliveryTimeSelect = page.locator('select').nth(2);
    this.successMessage = page.locator("text=Bestellung erfasst!");
  }

  async goto() {
    await this.page.goto("/");
  }

  async expectProductsLoaded() {
    await expect(this.productTable).toBeVisible({ timeout: 10000 });
    const rows = this.page.locator("tbody tr");
    await expect(rows.first()).toBeVisible({ timeout: 10000 });
  }

  async addProduct(index: number, quantity: number) {
    const row = this.page.locator("tbody tr").nth(index);
    const plusButton = row.locator("button", { hasText: "+" });
    for (let i = 0; i < quantity; i++) {
      await plusButton.click();
    }
  }

  async fillInternalOrder(orderer: string, location: string, date: string, time: string) {
    await this.ordererSelect.selectOption(orderer);
    await this.locationSelect.selectOption({ label: location });
    await this.deliveryDateInput.fill(date);
    await this.deliveryTimeSelect.selectOption(time);
  }

  async submitOrder() {
    await this.submitOrderButton.click();
  }

  async expectOrderSuccess() {
    await expect(this.successMessage).toBeVisible({ timeout: 10000 });
  }
}
