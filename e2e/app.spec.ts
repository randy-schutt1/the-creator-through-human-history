import { expect, test } from "@playwright/test";

test("dashboard loads with the primary workspace controls", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("The Creator Through Human History");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Current learning focus")).toBeVisible();
  await expect(page.getByRole("link", { name: "Topic", exact: true })).toBeVisible();
});

test("command palette navigates to a workspace section", async ({ page }) => {
  const consoleIssues: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      consoleIssues.push(message.text());
    }
  });
  await page.goto("/");

  await page.getByRole("button", { name: "Open command palette" }).click();
  await page.getByPlaceholder("Search the platform or jump to a section…").fill("Timeline");
  await page.getByRole("option", { name: "Timeline", exact: true }).click();

  await expect(page).toHaveURL(/\/timeline$/);
  await expect(page.getByRole("heading", { name: "Timeline" })).toBeVisible();
  expect(consoleIssues).toEqual([]);
});

test("global search accepts a query and renders a result state", async ({ page }) => {
  await page.goto("/search");

  const search = page.getByPlaceholder("Search everything…");
  await search.fill("Allah");
  await search.press("Enter");

  await expect(page).toHaveURL(/\/search\?q=Allah$/);
  await expect(page.getByText(/results? for “Allah”|No results for “Allah”/)).toBeVisible();
});

test("mobile navigation opens and reaches Topics", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile navigation is only visible at the mobile breakpoint.");
  await page.goto("/");

  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Topics", exact: true }).click();

  await expect(page).toHaveURL(/\/topics$/);
  await expect(page.getByRole("heading", { name: "Topics" })).toBeVisible();
});
