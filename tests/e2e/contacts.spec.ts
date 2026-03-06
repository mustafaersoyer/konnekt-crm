import { test, expect } from "@playwright/test";

const API_URL = "http://localhost:4000";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("Contacts CRUD (API)", () => {
  test("create → read → update → delete", async ({ request }) => {
    const ts = Date.now();

    const createRes = await request.post(`${API_URL}/api/v1/contacts`, {
      data: {
        firstName: `E2E${ts}`,
        lastName: "User",
        email: `e2e${ts}@test.com`,
        phone: "+1234567890",
        title: "QA",
        source: "website",
        tags: ["e2e"],
      },
    });
    expect(createRes.status()).toBe(201);
    const { data: created } = await createRes.json();
    expect(created.firstName).toBe(`E2E${ts}`);

    const getRes = await request.get(`${API_URL}/api/v1/contacts/${created.id}`);
    expect(getRes.status()).toBe(200);

    const updateRes = await request.patch(`${API_URL}/api/v1/contacts/${created.id}`, {
      data: { title: "Senior QA" },
    });
    expect(updateRes.status()).toBe(200);
    expect((await updateRes.json()).data.title).toBe("Senior QA");

    const deleteRes = await request.delete(`${API_URL}/api/v1/contacts/${created.id}`);
    expect(deleteRes.status()).toBe(200);

    const verifyRes = await request.get(`${API_URL}/api/v1/contacts/${created.id}`);
    expect(verifyRes.status()).toBe(404);
  });
});

test.describe("Contacts List Page", () => {
  test("displays header and new contact button", async ({ page }) => {
    await page.goto("/contacts");
    await page.waitForLoadState("networkidle");

    const heading = page.locator("h1, h2, [class*='font-semibold']").filter({ hasText: /^Contacts$/ });
    await expect(heading.first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: /New Contact/i })).toBeVisible();
  });
});

test.describe("Dashboard", () => {
  test("displays welcome message and widgets", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(/Good (morning|afternoon|evening)/)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("Total Contacts")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("Open Deals")).toBeVisible({ timeout: 15000 });
  });
});

test.describe("Navigation", () => {
  test("navigates to all pages via sidebar links", async ({ page }) => {
    await page.goto("/contacts");
    await page.waitForLoadState("networkidle");

    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible({ timeout: 15000 });

    const links = [
      { text: "Companies", url: /\/companies/ },
      { text: "Deals", url: /\/deals/ },
      { text: "Tasks", url: /\/tasks/ },
      { text: "Tickets", url: /\/tickets/ },
      { text: "Settings", url: /\/settings/ },
      { text: "Dashboard", url: /\/$/ },
    ];

    for (const link of links) {
      await sidebar.getByRole("link", { name: link.text }).click();
      await expect(page).toHaveURL(link.url, { timeout: 10000 });
    }
  });
});

test.describe("Settings", () => {
  test("displays tabs and switches between them", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Workspace Settings")).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: "Pipeline" }).click();
    await page.waitForTimeout(1000);
  });
});
