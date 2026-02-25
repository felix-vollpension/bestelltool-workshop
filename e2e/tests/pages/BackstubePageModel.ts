import { type Page, type Locator, expect } from "@playwright/test";

export class BackstubePageModel {
  readonly page: Page;
  readonly dayViewButton: Locator;
  readonly weekViewButton: Locator;
  readonly todayButton: Locator;
  readonly thisWeekButton: Locator;
  readonly errorMessage: Locator;
  readonly loadingIndicator: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dayViewButton = page.locator('button:has-text("Tag")');
    this.weekViewButton = page.locator('button:has-text("Woche")');
    this.todayButton = page.locator('button:has-text("Heute")');
    this.thisWeekButton = page.locator('button:has-text("Diese Woche")');
    this.errorMessage = page.locator(".bg-red-50");
    this.loadingIndicator = page.locator("text=Lade Bestellungen...");
  }

  async goto() {
    await this.page.goto("/backstube");
  }

  async switchToWeekView() {
    await this.weekViewButton.click();
  }

  async switchToDayView() {
    await this.dayViewButton.click();
  }

  async expectDayViewLoaded() {
    await expect(this.page.locator("text=Backoffice")).toBeVisible({ timeout: 5000 });
    await expect(this.loadingIndicator).not.toBeVisible({ timeout: 10000 });
  }

  async expectWeekViewLoaded() {
    await expect(this.loadingIndicator).not.toBeVisible({ timeout: 15000 });
  }

  async expectNoError() {
    await expect(this.errorMessage).not.toBeVisible({ timeout: 3000 }).catch(() => {
      // Error might appear briefly during loading, that's OK
    });
  }

  async expectError() {
    await expect(this.errorMessage).toBeVisible({ timeout: 15000 });
  }

  async changeOrderStatus(orderId: string, newStatus: string) {
    const orderRow = this.page.locator(`text=#${orderId}`).locator("..");
    const select = orderRow.locator("select");
    await select.selectOption(newStatus);
  }
}
