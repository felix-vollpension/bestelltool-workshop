import { test, expect } from "@playwright/test";
import { LoginPageModel } from "./pages/LoginPageModel";
import { HomePageModel } from "./pages/HomePageModel";

const ADMIN_EMAIL = "admin@vollpension.wien";
const ADMIN_PASSWORD = "Vollpension2026!";

test.describe("Bestellung aufgeben", () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPageModel(page);
    await loginPage.goto();
    await loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    await loginPage.expectLoggedIn();
  });

  test("product catalog loads with products", async ({ page }) => {
    const homePage = new HomePageModel(page);
    await homePage.goto();
    await homePage.expectProductsLoaded();
  });

  test("can add product and see quantity in sidebar", async ({ page }) => {
    const homePage = new HomePageModel(page);
    await homePage.goto();
    await homePage.expectProductsLoaded();

    await homePage.addProduct(0, 2);

    // Verify quantity shows in sidebar
    await expect(page.locator("text=2 Stueck")).toBeVisible();
  });

  test("internal order with valid data succeeds", async ({ page }) => {
    const homePage = new HomePageModel(page);
    await homePage.goto();
    await homePage.expectProductsLoaded();

    // Add first product
    await homePage.addProduct(0, 1);

    // Fill order form
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split("T")[0];

    await homePage.fillInternalOrder(
      "Manuel",
      // Location name depends on seed data - use first available
      "",
      dateStr,
      "10:00"
    );

    // Select first available location
    const locationSelect = page.locator("select").nth(1);
    const options = await locationSelect.locator("option").allTextContents();
    if (options.length > 1) {
      await locationSelect.selectOption({ index: 1 });
    }

    await homePage.submitOrder();
    await homePage.expectOrderSuccess();
  });
});
