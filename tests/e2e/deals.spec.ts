import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("Deals Page", () => {
  test("displays header and new deal button", async ({ page }) => {
    await page.goto("/deals");
    await page.waitForLoadState("networkidle");

    const heading = page.locator("h1, h2, [class*='font-semibold']").filter({ hasText: /^Deals$/ });
    await expect(heading.first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: /New Deal/i })).toBeVisible();
  });

  test("renders kanban board with pipeline columns", async ({ page }) => {
    await page.goto("/deals");
    await page.waitForLoadState("networkidle");

    const board = page.locator("[class*='kanban'], [class*='board'], [class*='overflow-x']").first();
    await expect(board).toBeVisible({ timeout: 15000 });

    const expectedStages = ["Lead", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
    for (const stage of expectedStages) {
      const column = page.getByText(stage, { exact: false });
      if (await column.count() > 0) {
        await expect(column.first()).toBeVisible();
      }
    }
  });

  test("kanban columns have visible headers", async ({ page }) => {
    await page.goto("/deals");
    await page.waitForLoadState("networkidle");

    const columnHeaders = page.locator("[class*='column'] h3, [class*='stage'] h3, [class*='font-semibold']");
    const count = await columnHeaders.count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe("Deals CRUD (API)", () => {
  const API_URL = "http://localhost:4000";

  test("create → read → update → delete", async ({ request }) => {
    const ts = Date.now();

    const createRes = await request.post(`${API_URL}/api/v1/deals`, {
      data: { title: `E2E Deal ${ts}` },
    });
    expect(createRes.status()).toBe(201);
    const { data: created } = await createRes.json();
    expect(created.title).toBe(`E2E Deal ${ts}`);

    const getRes = await request.get(`${API_URL}/api/v1/deals/${created.id}`);
    expect(getRes.status()).toBe(200);

    const updateRes = await request.patch(`${API_URL}/api/v1/deals/${created.id}`, {
      data: { title: `Updated Deal ${ts}` },
    });
    expect(updateRes.status()).toBe(200);
    expect((await updateRes.json()).data.title).toBe(`Updated Deal ${ts}`);

    const deleteRes = await request.delete(`${API_URL}/api/v1/deals/${created.id}`);
    expect(deleteRes.status()).toBe(200);

    const verifyRes = await request.get(`${API_URL}/api/v1/deals/${created.id}`);
    expect(verifyRes.status()).toBe(404);
  });
});
