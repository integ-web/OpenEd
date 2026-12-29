import { expect, test } from "@playwright/test";

test("root and legacy routes redirect unauthenticated visitors to login", async ({ page }) => {
  await page.goto("/OpenEd/");
  await expect(page).toHaveURL(/\/OpenEd\/login$/);

  await page.goto("/OpenEd/learn/courses/fme");
  await expect(page).toHaveURL(/\/OpenEd\/login$/);

  await page.goto("/OpenEd/courses");
  await expect(page).toHaveURL(/\/OpenEd\/login$/);

  await page.goto("/OpenEd/capstone/brief");
  await expect(page).toHaveURL(/\/OpenEd\/login$/);
});
