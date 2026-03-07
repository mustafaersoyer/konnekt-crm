import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("Tasks Page", () => {
  test("displays header and new task button", async ({ page }) => {
    await page.goto("/tasks");
    await page.waitForLoadState("networkidle");

    const heading = page.locator("h1, h2, [class*='font-semibold']").filter({ hasText: /^Tasks$/ });
    await expect(heading.first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: /New Task/i })).toBeVisible();
  });

  test("renders task list or empty state", async ({ page }) => {
    await page.goto("/tasks");
    await page.waitForLoadState("networkidle");

    const hasTasks = await page.locator("table, [class*='list'], [class*='task']").count() > 0;
    const hasEmptyState = await page.getByText(/no tasks/i).count() > 0;

    expect(hasTasks || hasEmptyState).toBe(true);
  });

  test("shows task status indicators", async ({ page }) => {
    await page.goto("/tasks");
    await page.waitForLoadState("networkidle");

    const statusFilters = ["All", "To Do", "In Progress", "Done"];
    let visibleCount = 0;
    for (const status of statusFilters) {
      const el = page.getByText(status, { exact: true });
      if (await el.count() > 0) {
        visibleCount++;
      }
    }
    expect(visibleCount).toBeGreaterThan(0);
  });
});

test.describe("Tasks CRUD (API)", () => {
  const API_URL = "http://localhost:4000";

  test("create → read → update → delete", async ({ request }) => {
    const ts = Date.now();

    const createRes = await request.post(`${API_URL}/api/v1/tasks`, {
      data: {
        title: `E2E Task ${ts}`,
        status: "todo",
      },
    });
    expect(createRes.status()).toBe(201);
    const { data: created } = await createRes.json();
    expect(created.title).toBe(`E2E Task ${ts}`);

    const getRes = await request.get(`${API_URL}/api/v1/tasks/${created.id}`);
    expect(getRes.status()).toBe(200);

    const updateRes = await request.patch(`${API_URL}/api/v1/tasks/${created.id}`, {
      data: { status: "in_progress" },
    });
    expect(updateRes.status()).toBe(200);

    const deleteRes = await request.delete(`${API_URL}/api/v1/tasks/${created.id}`);
    expect(deleteRes.status()).toBe(200);

    const verifyRes = await request.get(`${API_URL}/api/v1/tasks/${created.id}`);
    expect(verifyRes.status()).toBe(404);
  });
});
