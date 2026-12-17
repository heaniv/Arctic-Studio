import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../app/data";

for (const prefix of ["", "/ua"]) {
  test("responsive routes and axe " + (prefix || "/"), async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const path of ["/", ...projects("en").map((p) => "/work/" + p.slug)]) {
      const url = prefix + (path === "/" && prefix ? "" : path);
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        prefix ? "uk" : "en",
      );
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        const overflow = await page.evaluate(() =>
          Array.from(
            document.querySelectorAll(
              "html,.demo,.demo .sample,.demo .feature,.caption",
            ),
          )
            .filter((n) => n.scrollWidth > n.clientWidth + 1)
            .map((n) => [n.className, n.scrollWidth, n.clientWidth]),
        );
        expect.soft(overflow, url + " " + width).toEqual([]);
        if (width === 390 || width === 1280) {
          const { violations } = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag21a"])
            .analyze();
          for (const v of violations)
            errors.push(
              [url, width, v.id, v.nodes.map((n) => n.target).join("|")].join(
                " ",
              ),
            );
        }
      }
    }
    expect(errors).toEqual([]);
  });
}

test("single hero, menu, locale and project navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".hero img")).toHaveCount(1);
  await expect(page.locator(".hero img")).toHaveAttribute("src", "/ice.webp");
  await expect(page.locator(".hero button")).toHaveCount(0);
  await page.getByLabel("Menu").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("nav")).toBeHidden();
  await page.getByLabel("Choose language").click();
  await page.getByText("Українська").click();
  await page.waitForURL("**/ua");
  await page.getByLabel("Меню").click();
  await page.getByRole("link", { name: "Роботи", exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator(".project")).toHaveCount(9);
  await page.locator(".featured").click();
  await page.getByLabel("Телефон").click();
  await expect(page.locator(".screens img")).toHaveAttribute(
    "src",
    "/phone.webp",
  );
  await page.getByLabel("Вибрати мову").click();
  await page.getByText("English").click();
  await expect(page).toHaveURL(/3117\/work\/family-pizza-sushi$/);
});

test("website previews and live links", async ({ page }) => {
  for (const p of projects("en")) {
    if (p.kind === "concept") continue;
    await page.goto("/work/" + p.slug);
    await expect(
      page.getByRole("link", { name: /Visit website/ }),
    ).toHaveAttribute("href", p.url);
    const image = page.locator(".screens img");
    for (const [label, src] of [
      ["Mobile", p.mobile],
      ["Desktop", p.desktop],
    ]) {
      await page.getByLabel(label, { exact: true }).click();
      await expect(image).toHaveAttribute("src", src);
      await image.evaluate((el) => (el as HTMLImageElement).decode());
    }
  }
});
test("try each concept", async ({ page }) => {
  for (const slug of [
    "forma",
    "velocity",
    "aurea",
    "pulse",
    "haven",
    "orbit",
  ]) {
    await page.goto("/work/" + slug);
    await page.getByLabel("Mobile", { exact: true }).click();
    await expect(page.locator(".demo.mobile")).toBeVisible();
    if (slug === "orbit") {
      await page.getByPlaceholder("New task").fill("Publish");
      await page.getByLabel("Add task").click();
      await expect(page.locator(".chart")).toHaveText("25%");
      await page.getByLabel("Publish").check();
      await expect(page.locator(".chart")).toHaveText("50%");
    } else {
      if (slug === "haven") await page.getByText("Explore homes").click();
      await page.locator(".options button").nth(1).click();
      await expect(page.locator(".options button").nth(1)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      if (slug === "aurea") {
        await page.getByText("Add to bag").click();
        await expect(page.locator(".feature p")).toContainText("Silver");
      }
      if (slug === "haven") {
        await page.getByText("Palm House").click();
        await expect(page.locator(".sampleBar span")).toHaveText("1");
        await expect(page.getByText("Garden Villa")).toHaveCount(0);
      }
    }
  }
});
