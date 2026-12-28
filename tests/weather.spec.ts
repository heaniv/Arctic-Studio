import { expect, test } from "@playwright/test";

test("snow and contours respect reduced motion without a header control", async ({
  page,
}) => {
  await page.goto("/ua#services");
  const ridge = page.locator("#services .ridgeline");
  const path = () => ridge.getAttribute("d");
  const original = await path();
  const snow = page.locator(".snowfall");
  const control = page.locator(".weather-toggle");
  await expect(snow).toHaveCount(0);
  await expect(control).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(snow).toHaveCSS("pointer-events", "none");
  await expect.poll(path).not.toBe(original);
  await expect(page.locator(".ice-track, .crystal")).toHaveCount(0);
  await expect(control).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /анімацію снігу/ }),
  ).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(snow).toHaveCount(0);
  await expect.poll(path).toBe(original);
});

test("the project page keeps snow clear of the mobile demo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/work/orbit");
  await expect(page.locator(".weather-toggle")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Pause snow and contours" }),
  ).toHaveCount(0);
  await expect(page.locator(".snowfall")).toBeVisible();
  await expect(page.locator(".ice-track, .crystal")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  const input = page.locator(".todos form input");
  await input.fill("Test");
  await input.press("Enter");
  await expect(
    page.getByRole("checkbox", { name: "Test", exact: true }),
  ).toBeVisible();
});
