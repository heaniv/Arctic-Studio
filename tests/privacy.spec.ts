import { test, expect } from "@playwright/test";

for (const prefix of ["", "/ua"]) {
  const path = prefix + "/work/orbit";
  test(
    "Orbit keeps entries in memory only " + path,
    async ({ page, context }) => {
      const requests: string[] = [];
      page.on("request", (r) => requests.push(r.url() + (r.postData() ?? "")));
      await page.goto(path);
      const input = page.locator(".todos form input");
      await expect(input).toBeEnabled();
      await expect(page.locator("#task-note")).toHaveText(
        prefix ? "Демо: дані не надсилаються" : "Demo: data is not sent.",
      );
      await input.fill("   ");
      await input.press("Enter");
      await expect(page.locator("#task-error")).toBeVisible();
      const entry = "OrbitFixture237";
      const url = page.url();
      await input.fill(entry);
      await input.press("Enter");
      await expect(page.getByRole("checkbox", { name: entry })).toBeVisible();
      await expect(page.locator("#task-error")).toHaveCount(0);
      await expect(page).toHaveURL(url);
      expect(
        await page.evaluate(async () => [
          localStorage.length,
          sessionStorage.length,
          (await indexedDB.databases()).length,
          (await caches.keys()).length,
        ]),
      ).toEqual([0, 0, 0, 0]);
      expect(await context.cookies()).toEqual([]);
      await page.reload();
      await expect(page.getByText(entry)).toHaveCount(0);
      expect(requests.join(" ")).not.toContain(entry);
    },
  );

  test(
    "Orbit has no native fallback sending user input " + path,
    async ({ browser, baseURL }) => {
      const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
      try {
        await page.goto(path);
        await expect(page.locator(".todos form input")).toBeDisabled();
        await expect(page.locator(".todos form button")).toBeDisabled();
        await expect(page.locator(".todos [name]")).toHaveCount(0);
      } finally {
        await page.close();
      }
    },
  );
}
