import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects, email } from "../app/data";

for (const prefix of ["", "/ua"]) {
  test("responsive routes and axe " + (prefix || "/"), async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400)
        errors.push(response.status() + " " + response.url());
    });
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
      for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({
          width,
          height: width === 768 ? 1024 : 850,
        });
        const overflow = await page.evaluate(() =>
          Array.from(
            document.querySelectorAll(
              "html,.mast,.intro,.actions,.demo,.demo .sample,.demo .feature,.caption,.summary,.email",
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
  await expect(page.locator("nav a").first()).toBeFocused();
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Menu")).toBeFocused();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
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

test("portfolio links, anchors, and contact", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("/");
  await page.locator(".actions .solid").click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("nav [aria-current]")).toHaveText("Work");
  for (const [name, url] of [
    ["YachtJet", "https://yachtjetportfolio.vercel.app/"],
    ["Simply Chocolate", "https://simplychocolate.vercel.app/"],
  ]) {
    const link = page
      .locator(".published")
      .filter({ hasText: name })
      .locator(".live");
    await expect(link).toHaveAttribute("href", url);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  await page.locator(".talk").click();
  await expect(page.locator("nav [aria-current]")).toHaveText("Contact");
  await expect(page.locator(".email a")).toHaveAttribute(
    "href",
    "mailto:" + email,
  );
  await page.locator(".copy").click();
  await expect(page.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
  await page.locator('.foot a[href="#top"]').click();
  await expect(page.locator(".hero")).toBeInViewport();
});

test("landscape menu, keyboard and interrupted animations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 667, height: 320 });
  await page.goto("/");
  await expect(page.locator(".actions")).toBeInViewport({ ratio: 1 });
  const trigger = page.getByLabel("Menu");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("nav a").first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator("nav a").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await trigger.click({ clickCount: 3 });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  const cta = page.locator(".actions .solid");
  await cta.hover({ position: { x: 10, y: 10 } });
  await expect
    .poll(() => cta.evaluate((el) => el.style.getPropertyValue("--dx")))
    .not.toBe("");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(cta).toHaveCSS("translate", "none");
  await expect(page.locator(".actions")).toHaveCSS("animation-name", "none");
});

test("metadata, security headers and static content without JavaScript", async ({
  browser,
  request,
}) => {
  const site = "https://www.arcticstudio.space";
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (entry) => entry[1],
  );
  expect(locations).toHaveLength(20);
  const titles = new Set<string>();
  for (const location of locations) {
    const response = await request.get(new URL(location).pathname);
    expect(response.status()).toBe(200);
    const title = (await response.text()).match(/<title>([^<]+)<\/title>/)?.[1];
    expect(title).toBeTruthy();
    expect(titles.has(title!), location).toBe(false);
    titles.add(title!);
  }
  expect(await (await request.get("/robots.txt")).text()).toContain(
    site + "/sitemap.xml",
  );
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const path of [
    "/",
    "/ua",
    "/work/yachtjet",
    "/ua/work/simply-chocolate",
  ]) {
    const response = await page.goto(path);
    const headers = response!.headers();
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["strict-transport-security"]).toContain("max-age=");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      site + path,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      site + path,
    );
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator(".email a")).toBeVisible();
    if (!path.includes("work"))
      await expect(page.locator(".live")).toHaveCount(3);
  }
  await page.close();
});

test("the active underline only measures desktop links", async ({ page }) => {
  await page.goto("/ua/work/pulse");
  const nav = page.locator("nav");
  for (let i = 0; i < 3; i++) {
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect
      .poll(() =>
        nav.evaluate((el) => el.style.getPropertyValue("--line-width")),
      )
      .toBe("");
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect
      .poll(() => nav.evaluate((el) => getComputedStyle(el, "::after").width))
      .toBe(
        await nav
          .locator("[aria-current]")
          .evaluate(
            (el) => Math.round(el.getBoundingClientRect().width) + "px",
          ),
      );
    expect(
      await page
        .locator(".mast")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
});
