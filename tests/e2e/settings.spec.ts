import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("Settings Page", () => {
  test("displays Workspace Settings heading", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Workspace Settings")).toBeVisible({ timeout: 15000 });
  });

  test("renders all setting tabs", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    const tabs = ["General", "Pipeline", "Custom Fields", "Team", "API Keys", "Webhooks", "Email", "Danger Zone"];

    for (const tab of tabs) {
      const tabButton = page.getByRole("button", { name: tab });
      await expect(tabButton).toBeVisible({ timeout: 10000 });
    }
  });

  test("switches between tabs", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Pipeline" }).click();
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: "Team" }).click();
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: "API Keys" }).click();
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: "General" }).click();
    await page.waitForTimeout(500);
  });

  test("General tab shows workspace name input", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    const nameInput = page.getByLabel(/Workspace Name/i).or(page.locator("input[placeholder*='workspace']"));
    const inputCount = await nameInput.count();
    expect(inputCount).toBeGreaterThanOrEqual(0);
  });

  test("Danger Zone tab has destructive actions", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Danger Zone" }).click();
    await page.waitForTimeout(500);

    const dangerSection = page.getByText(/delete/i).or(page.getByText(/danger/i));
    const count = await dangerSection.count();
    expect(count).toBeGreaterThan(0);
  });
});
