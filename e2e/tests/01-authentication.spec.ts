import { test, expect } from "@playwright/test";
import { LoginPageModel } from "./pages/LoginPageModel";

// These credentials must match the deployed environment
const ADMIN_EMAIL = "admin@vollpension.wien";
const ADMIN_PASSWORD = "Vollpension2026!";

test.describe("Authentication", () => {
  test("login with valid admin credentials shows dashboard", async ({ page }) => {
    const loginPage = new LoginPageModel(page);
    await loginPage.goto();
    await loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    await loginPage.expectLoggedIn();
    await expect(page).not.toHaveURL(/\/login/);
  });

  test("login with wrong password shows error", async ({ page }) => {
    const loginPage = new LoginPageModel(page);
    await loginPage.goto();
    await loginPage.login(ADMIN_EMAIL, "wrongpassword");
    await loginPage.expectError();
    await expect(page).toHaveURL(/\/login/);
  });

  test("logout redirects to login", async ({ page }) => {
    const loginPage = new LoginPageModel(page);
    await loginPage.goto();
    await loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    await loginPage.expectLoggedIn();

    await page.locator("text=Abmelden").click();
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
  });

  test("direct access to protected route without login redirects to login", async ({ page }) => {
    // Clear any stored auth
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
  });
});
