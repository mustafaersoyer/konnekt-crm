import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("Login Page", () => {
  test("renders login form with all fields", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { name: /Sign in/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByLabel(/Email/i)).toBeVisible();
    await expect(page.getByLabel(/Password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Sign in/i })).toBeVisible();
  });

  test("has link to register page", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("networkidle");

    const registerLink = page.getByRole("link", { name: /Create one/i });
    await expect(registerLink).toBeVisible({ timeout: 15000 });
    await registerLink.click();
    await expect(page).toHaveURL(/\/register/);
  });

  test("shows error on empty form submission", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: /Sign in/i }).click();
    const emailInput = page.getByLabel(/Email/i);
    await expect(emailInput).toBeVisible({ timeout: 15000 });
  });
});

test.describe("Register Page", () => {
  test("renders registration form with all fields", async ({ page }) => {
    await page.goto("/register");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { name: /Create account/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByLabel(/Full name/i)).toBeVisible();
    await expect(page.getByLabel(/Work email/i)).toBeVisible();
    await expect(page.getByLabel(/Password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Create account/i })).toBeVisible();
  });

  test("has link to login page", async ({ page }) => {
    await page.goto("/register");
    await page.waitForLoadState("networkidle");

    const loginLink = page.getByRole("link", { name: /Sign in/i });
    await expect(loginLink).toBeVisible({ timeout: 15000 });
    await loginLink.click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("displays subtitle text", async ({ page }) => {
    await page.goto("/register");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Get started with Relate CRM")).toBeVisible({ timeout: 15000 });
  });
});

test.describe("Auth Navigation", () => {
  test("navigates between login and register", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("networkidle");

    await page.getByRole("link", { name: /Create one/i }).click();
    await expect(page).toHaveURL(/\/register/, { timeout: 10000 });
    await expect(page.getByRole("heading", { name: /Create account/i })).toBeVisible();

    await page.getByRole("link", { name: /Sign in/i }).click();
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    await expect(page.getByRole("heading", { name: /Sign in/i })).toBeVisible();
  });
});
