import { expect, test } from "@playwright/test";

test("snow, contours and scroll crystal respect the pause control and reduced motion", async ({
  page,
}) => {
  await page.goto("/ua#services");
  const ridge = page.locator("#services .ridgeline");
  const path = () => ridge.getAttribute("d");
  const original = await path();
  const snow = page.locator(".snowfall");
  const crystal = page.locator(".crystal svg");
  const height = () => crystal.evaluate((el) => el.getBoundingClientRect().top);
  const control = page.locator(".weather-toggle");
  await expect(snow).toHaveCount(0);
  await expect(control).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(snow).toHaveCSS("pointer-events", "none");
  await expect.poll(path).not.toBe(original);
  await expect.poll(height).toBeGreaterThan(300);
  // An automatic scroll-into-view would move the page beneath the sticky header.
  const y = await page.evaluate(() => scrollY);
  const box = (await control.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(snow).toHaveCount(0);
  await expect(crystal).toHaveCount(0);
  await expect.poll(path).toBe(original);
  await expect(control).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(snow).toBeVisible();
  await expect.poll(path).not.toBe(original);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(height).toBeLessThan(150);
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
  await expect(
    page.getByRole("button", { name: "Pause snow and contours" }),
  ).toBeVisible();
  await expect(page.locator(".snowfall")).toBeVisible();
  await expect(page.locator(".ice-track")).toHaveCSS("pointer-events", "none");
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
