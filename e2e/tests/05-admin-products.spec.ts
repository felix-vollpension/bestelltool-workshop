import { test, expect } from "@playwright/test";
import { LoginPageModel } from "./pages/LoginPageModel";
import { AdminPageModel } from "./pages/AdminPageModel";

const ADMIN_EMAIL = "admin@vollpension.wien";
const ADMIN_PASSWORD = "Vollpension2026!";

test.describe("Admin — Produkte", () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPageModel(page);
    await loginPage.goto();
    await loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    await loginPage.expectLoggedIn();
  });

  test("product list loads", async ({ page }) => {
    const admin = new AdminPageModel(page);
    await admin.goto();
    await admin.switchTab("Produkte");

    // Should see at least one product
    await expect(page.locator(".card").first()).toBeVisible({ timeout: 10000 });
  });

  test("create new product", async ({ page }) => {
    const admin = new AdminPageModel(page);
    await admin.goto();
    await admin.switchTab("Produkte");

    await admin.clickNewProduct();

    const testName = `E2E Test Torte ${Date.now()}`;
    await admin.fillProductForm(testName, "25.50", "Torten");
    await admin.submitProductForm();

    // Product should appear in list
    await admin.expectProductInList(testName);
  });

  test("edit product name", async ({ page }) => {
    const admin = new AdminPageModel(page);
    await admin.goto();
    await admin.switchTab("Produkte");

    // Click "Bearbeiten" on first product
    const firstEditButton = page.locator('button:has-text("Bearbeiten")').first();
    await firstEditButton.click();

    // Should show the edit form
    await expect(page.locator("text=Produkt bearbeiten")).toBeVisible({ timeout: 5000 });

    // Save without changes
    await admin.submitProductForm();

    // Should return to list
    await expect(page.locator('button:has-text("+ Neues Produkt")')).toBeVisible({ timeout: 5000 });
  });
});
