import { expect, test } from "@playwright/test";

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

test("studio calendar renders dual-date layers and the unscheduled rail", async ({ page }) => {
  await page.goto("/studio/calendar");
  await expect(page.getByRole("heading", { name: "Studio Calendar" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Record" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Publish" })).toBeVisible();
  await expect(page.getByText("Unscheduled")).toBeVisible();
});

test("studio pipeline renders the Video Stage columns", async ({ page }) => {
  await page.goto("/studio/pipeline");
  await expect(page.getByRole("heading", { name: "Pipeline" })).toBeVisible();
  for (const col of ["Idea", "Researching", "Ready to Record", "Posted"]) {
    await expect(page.getByText(col, { exact: true }).first()).toBeVisible();
  }
});

// Mutation lifecycle — desktop only, so the two browser projects don't both
// create a "due today" video and race on the Today view.
test("daily loop: create → open card → advance stage → schedule → delete", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Mutation test runs once, on desktop.");
  test.setTimeout(60_000);
  const title = `E2E Studio Smoke ${Date.now()}`;

  // Create with a known stage + today's record date.
  await page.goto("/studio/videos/new");
  await page.locator("#title").fill(title);
  await page.locator("#stage").click();
  await page.getByRole("option", { name: "Ready to Record" }).click();
  await page.locator("#recordDate").fill(todayIso());
  await page.getByRole("button", { name: /Create video/i }).click();

  // Card opens with the three tabs.
  await expect(page).toHaveURL(/\/studio\/videos\/[0-9a-f-]{36}$/);
  const cardUrl = page.url();
  await expect(page.getByRole("tab", { name: "Script" })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Research/ })).toBeVisible();
  await expect(page.getByRole("tab", { name: "AI draft" })).toBeVisible();

  // Stage advance via the Today view's "Mark recorded".
  await page.goto("/studio");
  await expect(page.getByRole("link", { name: title })).toBeVisible();
  await page.getByRole("button", { name: "Mark recorded" }).click();
  await expect(page.getByText("Recorded").first()).toBeVisible();

  // Scheduled record date plots the video on the calendar.
  await page.goto("/studio/calendar");
  await expect(page.getByText(title)).toBeVisible();

  // Delete to clean up.
  await page.goto(cardUrl);
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(/\/studio\/videos$/);
});
