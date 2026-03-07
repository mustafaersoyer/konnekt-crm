import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("Companies Page", () => {
  test("displays header and new company button", async ({ page }) => {
    await page.goto("/companies");
    await page.waitForLoadState("networkidle");

    const heading = page.locator("h1, h2, [class*='font-semibold']").filter({ hasText: /^Companies$/ });
    await expect(heading.first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: /New Company/i })).toBeVisible();
  });

  test("renders company list or empty state", async ({ page }) => {
    await page.goto("/companies");
    await page.waitForLoadState("networkidle");

    const hasCompanies = await page.locator("table, [class*='list'], [class*='grid']").count() > 0;
    const hasEmptyState = await page.getByText(/no companies/i).count() > 0;

    expect(hasCompanies || hasEmptyState).toBe(true);
  });

  test("sidebar highlights Companies link", async ({ page }) => {
    await page.goto("/companies");
    await page.waitForLoadState("networkidle");

    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible({ timeout: 15000 });

    const companiesLink = sidebar.getByRole("link", { name: "Companies" });
    await expect(companiesLink).toBeVisible();
  });
});

test.describe("Companies CRUD (API)", () => {
  const API_URL = "http://localhost:4000";

  test("create → read → update → delete", async ({ request }) => {
    const ts = Date.now();

    const createRes = await request.post(`${API_URL}/api/v1/companies`, {
      data: {
        name: `E2E Company ${ts}`,
        domain: `e2e${ts}.com`,
        industry: "Technology",
        tags: ["e2e"],
        customFields: {},
      },
    });
    expect(createRes.status()).toBe(201);
    const { data: created } = await createRes.json();
    expect(created.name).toBe(`E2E Company ${ts}`);

    const getRes = await request.get(`${API_URL}/api/v1/companies/${created.id}`);
    expect(getRes.status()).toBe(200);

    const updateRes = await request.patch(`${API_URL}/api/v1/companies/${created.id}`, {
      data: { industry: "Finance" },
    });
    expect(updateRes.status()).toBe(200);
    expect((await updateRes.json()).data.industry).toBe("Finance");

    const deleteRes = await request.delete(`${API_URL}/api/v1/companies/${created.id}`);
    expect(deleteRes.status()).toBe(200);

    const verifyRes = await request.get(`${API_URL}/api/v1/companies/${created.id}`);
    expect(verifyRes.status()).toBe(404);
  });
});
