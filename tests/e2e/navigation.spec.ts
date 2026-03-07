import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("Sidebar Navigation", () => {
  test("sidebar is visible and contains all main links", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible({ timeout: 15000 });

    const expectedLinks = ["Dashboard", "Contacts", "Companies", "Deals", "Tasks", "Tickets", "Settings"];
    for (const linkText of expectedLinks) {
      const link = sidebar.getByRole("link", { name: linkText });
      await expect(link).toBeVisible();
    }
  });

  test("navigates to each main page via sidebar", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const sidebar = page.locator("aside");

    const routes = [
      { name: "Contacts", url: /\/contacts/ },
      { name: "Companies", url: /\/companies/ },
      { name: "Deals", url: /\/deals/ },
      { name: "Tasks", url: /\/tasks/ },
      { name: "Tickets", url: /\/tickets/ },
      { name: "Settings", url: /\/settings/ },
      { name: "Dashboard", url: /\/$/ },
    ];

    for (const route of routes) {
      await sidebar.getByRole("link", { name: route.name }).click();
      await expect(page).toHaveURL(route.url, { timeout: 10000 });
      await page.waitForLoadState("networkidle");
    }
  });

  test("each page loads without errors", async ({ page }) => {
    const pages = [
      { path: "/", title: /Dashboard|Good (morning|afternoon|evening)/ },
      { path: "/contacts", title: /Contacts/ },
      { path: "/companies", title: /Companies/ },
      { path: "/deals", title: /Deals/ },
      { path: "/tasks", title: /Tasks/ },
      { path: "/tickets", title: /Tickets/ },
      { path: "/settings", title: /Settings/ },
    ];

    for (const p of pages) {
      await page.goto(p.path);
      await page.waitForLoadState("networkidle");

      const heading = page.locator("h1, h2, [class*='font-semibold']").filter({ hasText: p.title });
      const textMatch = page.getByText(p.title);

      const found = (await heading.count()) > 0 || (await textMatch.count()) > 0;
      expect(found).toBe(true);
    }
  });
});

test.describe("Breadcrumb Navigation", () => {
  test("settings page shows breadcrumb", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    const breadcrumb = page.getByText("Settings").first();
    await expect(breadcrumb).toBeVisible({ timeout: 15000 });
  });

  test("contacts page shows breadcrumb", async ({ page }) => {
    await page.goto("/contacts");
    await page.waitForLoadState("networkidle");

    const breadcrumb = page.locator("h1, h2, [class*='font-semibold']").filter({ hasText: /Contacts/ });
    await expect(breadcrumb.first()).toBeVisible({ timeout: 15000 });
  });
});

test.describe("Page Transitions", () => {
  test("navigating between pages preserves sidebar state", async ({ page }) => {
    await page.goto("/contacts");
    await page.waitForLoadState("networkidle");

    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible({ timeout: 15000 });

    await sidebar.getByRole("link", { name: "Deals" }).click();
    await expect(page).toHaveURL(/\/deals/, { timeout: 10000 });
    await expect(sidebar).toBeVisible();

    await sidebar.getByRole("link", { name: "Tasks" }).click();
    await expect(page).toHaveURL(/\/tasks/, { timeout: 10000 });
    await expect(sidebar).toBeVisible();
  });

  test("direct URL navigation works for all pages", async ({ page }) => {
    await page.goto("/contacts");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/contacts/);

    await page.goto("/companies");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/companies/);

    await page.goto("/deals");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/deals/);

    await page.goto("/settings");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/settings/);
  });
});
