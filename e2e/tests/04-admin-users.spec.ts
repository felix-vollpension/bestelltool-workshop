import { test, expect } from "@playwright/test";
import { LoginPageModel } from "./pages/LoginPageModel";
import { AdminPageModel } from "./pages/AdminPageModel";

const ADMIN_EMAIL = "admin@vollpension.wien";
const ADMIN_PASSWORD = "Vollpension2026!";

test.describe("Admin — User Management", () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPageModel(page);
    await loginPage.goto();
    await loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    await loginPage.expectLoggedIn();
  });

  test("create user with valid data shows success", async ({ page }) => {
    const admin = new AdminPageModel(page);
    await admin.goto();
    await admin.switchTab("Benutzer");

    await admin.clickNewUser();

    const testEmail = `test-${Date.now()}@example.com`;
    await admin.fillUserForm("Test User E2E", testEmail, "TestPass123!", "besteller");
    await admin.submitUserForm();

    // User should appear in list
    await admin.expectUserInList("Test User E2E");
  });

  test("create user with existing email shows error", async ({ page }) => {
    const admin = new AdminPageModel(page);
    await admin.goto();
    await admin.switchTab("Benutzer");

    await admin.clickNewUser();
    await admin.fillUserForm("Duplicate User", ADMIN_EMAIL, "TestPass123!", "besteller");
    await admin.submitUserForm();

    // Should show specific error
    await admin.expectUserError("E-Mail-Adresse wird bereits verwendet");
  });

  test("create user with short password shows error", async ({ page }) => {
    const admin = new AdminPageModel(page);
    await admin.goto();
    await admin.switchTab("Benutzer");

    await admin.clickNewUser();
    const testEmail = `short-pw-${Date.now()}@example.com`;
    await admin.fillUserForm("Short PW User", testEmail, "123", "besteller");
    await admin.submitUserForm();

    // Should show password length error
    await admin.expectUserError("mindestens 8 Zeichen");
  });
});
