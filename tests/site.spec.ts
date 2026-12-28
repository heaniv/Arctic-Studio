import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";
import AxeBuilder from "@axe-core/playwright";
import { projects, email } from "../app/data";

// Isolate the WebGL rendering assertions from unrelated weather motion.
async function isolateScene(page: Page) {
  await page.addStyleTag({
    content: `
      .snowfall, .contours { visibility: hidden !important; }
      #top:has(.snowfall) .hero::before,
      #top:has(.snowfall) .hero::after { --wind: none !important; }
    `,
  });
}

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
  await expect(page.locator(".hero img")).toHaveAttribute(
    "src",
    "/arch-wide.webp",
  );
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
      page.getByRole("link", {
        name: p.kind === "featured" ? /Open demo/ : /Visit website/,
      }),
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
        await expect(page.locator(".demo .feature p")).toContainText("Silver");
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

test("scroll to explore leaves project links keyboard accessible without a section outline", async ({
  page,
}) => {
  await page.goto("/ua");
  const explore = page.getByRole("link", { name: "Гортайте далі" });
  const work = page.locator("#work");

  await explore.click();
  await expect(page).toHaveURL(/#work$/);
  await expect(work).toHaveCSS("outline-style", "none");

  await page.goto("/ua");
  await explore.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#work$/);
  await expect(work).toBeFocused();
  await expect(work).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  const firstProject = work.locator(".project").first();
  await expect(firstProject).toBeFocused();
  await expect(firstProject).toHaveCSS("outline-style", "solid");
});

test("the fjord and work previews adapt to the viewport", async ({ page }) => {
  await page.goto("/ua");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Arctic Studio");
  const hero = page.locator(".hero img");
  for (const [width, height, image] of [
    [320, 568, "phone"],
    [390, 844, "phone"],
    [768, 1024, "tablet"],
    [1024, 768, "laptop"],
    [1440, 900, "wide"],
    [667, 320, "wide"],
  ] as const) {
    await page.setViewportSize({ width, height });
    const file = `/arch-${image}.webp`;
    await expect
      .poll(() =>
        hero.evaluate(
          (img) => new URL((img as HTMLImageElement).currentSrc).pathname,
        ),
      )
      .toBe(file);
    await hero.evaluate((img) => (img as HTMLImageElement).decode());
    await expect(page.locator(".rail")).toBeInViewport({ ratio: 1 });
    const layout = await page.evaluate(() => {
      const box = (q: string) =>
        document.querySelector(q)!.getBoundingClientRect();
      const preview = box(".published .tile");
      const text = box(".published .summary");
      return {
        titleBelowNav: box("h1").top >= box(".mast").bottom,
        buttonAboveHorizon:
          box(".actions a").bottom < box(".hero").height * 0.75,
        separate: preview.bottom <= text.top || preview.right <= text.left,
        conceptsBelow: box(".gallery").top > box(".showreel").bottom,
      };
    });
    expect(layout, String(width)).toEqual({
      titleBelowNav: true,
      buttonAboveHorizon: true,
      separate: true,
      conceptsBelow: true,
    });
  }
});

test.describe("touchscreen", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  test("navigation works without hover or magnetic motion", async ({
    page,
  }) => {
    await page.goto("/ua");
    await expect(page.locator(".actions .solid")).toHaveCSS(
      "translate",
      "none",
    );
    await page.locator(".explore").tap();
    await expect(page.locator("#work")).toHaveCSS("outline-style", "none");
    await expect(page.locator(".published .tile").first()).toBeInViewport();
    await page.locator(".published .project").first().tap();
    await expect(page).toHaveURL(/ua\/work\/family-pizza-sushi$/);
  });
});

test("the glacier loads on approach, separates on scroll and restores its poster", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ua");
  await page.evaluate(() => document.fonts.ready);
  const scene = page.locator(".scenery");
  const glacier = page.locator(".glacier img");
  const canvas = page.locator(".glacier canvas");
  await expect(canvas).not.toHaveAttribute("data-ready", "true");
  const fjord = page.locator(".scene canvas");
  await expect(fjord).toHaveAttribute("data-ready", "true", { timeout: 30000 });
  await expect(fjord).toHaveCSS("opacity", "1");
  await expect(canvas).not.toHaveAttribute("data-ready", "true");
  const scroll = (top: number) =>
    page.evaluate((top) => scrollTo({ top, behavior: "instant" }), top);
  const scale = () =>
    scene.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  await scroll(280);
  await expect.poll(scale).toBeGreaterThan(1.02);
  await scroll(0);
  await expect.poll(scale).toBeCloseTo(1, 3);

  // Snow would change the screenshot even if the glacier stopped moving.
  await isolateScene(page);
  const ice = await canvas.boundingBox();
  await scroll(ice!.y - 310);
  await expect(canvas).toHaveAttribute("data-ready", "true", {
    timeout: 15000,
  });
  await expect(glacier).toBeHidden();
  const steps = page.locator(".steps");
  const start = await steps.evaluate(
    (el) => el.getBoundingClientRect().top + scrollY,
  );
  await scroll(start - 110);
  await expect(canvas).toHaveCSS("opacity", "1");
  const title = page.locator(".process h2");
  const before = await title.boundingBox();
  const firstFrame = await canvas.screenshot();
  // Repeated scroll events at the same position must not resubmit all four
  // meshes. The next real movement must still render the newest pose.
  const draws = await canvas.evaluateHandle((element) => {
    const gl = (element as HTMLCanvasElement).getContext("webgl2")!;
    const counter = { count: 0 };
    const draw = gl.drawElements.bind(gl);
    gl.drawElements = (...args) => {
      counter.count++;
      draw(...args);
    };
    return counter;
  });
  await page.evaluate(async () => {
    for (let i = 0; i < 3; i++) {
      window.dispatchEvent(new Event("scroll"));
      await new Promise(requestAnimationFrame);
    }
  });
  expect(await draws.evaluate((counter) => counter.count)).toBe(0);
  await scroll(start - 70);
  expect((await title.boundingBox())!.y).toBeCloseTo(before!.y, 0);
  await expect
    .poll(async () => (await canvas.screenshot()).equals(firstFrame))
    .toBe(false);
  expect(
    await draws.evaluate((counter) => counter.count),
  ).toBeGreaterThanOrEqual(4);
  await draws.dispose();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await scroll(280);
  await expect(scene).toHaveCSS("transform", "none");
  await expect(fjord).not.toHaveAttribute("data-ready", "true");
  await expect(canvas).not.toHaveAttribute("data-ready", "true");
  await expect(glacier).toBeVisible();
});

test("next project preview supports hover and keyboard without moving the link", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ua/work/yachtjet");
  const link = page.getByRole("link", { name: "Наступний проєкт Forma" });
  const peek = link.locator(".peek");
  await expect(peek).toHaveCSS("opacity", "0");
  await link.hover();
  await expect(peek).toHaveCSS("opacity", "1");
  const label = await link.locator(":scope > strong").boundingBox();
  const image = await peek.locator(".sample").boundingBox();
  expect(image!.x + image!.width).toBeLessThan(label!.x);
  await page.mouse.move(0, 0);
  await expect(peek).toHaveCSS("opacity", "0");
  expect((await link.locator(":scope > strong").boundingBox())!.x).toBe(
    label!.x,
  );
  await page.locator(".switch button").last().focus();
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(peek).toHaveCSS("opacity", "1");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ua\/work\/forma$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".peek")).toBeHidden();
});

test("matte actions retain their touch targets and keyboard focus", async ({
  page,
}) => {
  for (const path of ["/", "/ua"]) {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const buttons = page.locator(
      ".actions a, .rail a, .live, .email a, .social, .foot a[href='#top']",
    );
    await expect(buttons).toHaveCount(9);
    const small = await buttons.evaluateAll((links) =>
      links
        .filter((link) => {
          const box = link.getBoundingClientRect();
          return box.height < 44 || box.left < 0 || box.right > innerWidth;
        })
        .map((link) => link.className),
    );
    expect(small).toEqual([]);
    const explore = await page.locator(".explore").boundingBox();
    const contact = await page.locator(".rail-contact").boundingBox();
    expect(explore!.y).toBe(contact!.y);
    expect(explore!.x + explore!.width).toBeLessThan(contact!.x);
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const button = page.locator(".rail-contact");
  for (const link of await page.locator(".pill").all()) {
    await expect(link).toHaveCSS("background-image", "none");
    await expect(link).toHaveCSS("backdrop-filter", "none");
    await expect(link).not.toHaveCSS("box-shadow", "none");
  }
  await page.locator(".explore").focus();
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(button).toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/ua#contact$/);
  await expect(page.locator(".email a")).toBeInViewport();
});

test("the foreground and background scroll independently with a static fallback", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const contour = () =>
    page
      .locator(".hero")
      .evaluate((el) => getComputedStyle(el, "::before").transform);
  const phone = page.locator(".published .screens img + img").first();
  await expect.poll(contour).toBe("none");
  await expect(phone).toHaveCSS("translate", "none");
  await expect(page.locator(".cave")).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => scrollTo({ top: 250, behavior: "instant" }));
  await expect.poll(contour).not.toBe("none");
  await expect(phone).toHaveCSS("animation-name", "device-drift");
  const before = await phone.evaluate((el) => getComputedStyle(el).translate);
  await phone.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect
    .poll(() => phone.evaluate((el) => getComputedStyle(el).translate))
    .not.toBe(before);
  await expect(page.locator(".cave")).toHaveCSS("animation-name", "cave-drift");
});

test("project cards keep their information and actions together in both languages", async ({
  page,
}) => {
  for (const lang of ["en", "uk"] as const) {
    const root = lang === "uk" ? "/ua" : "";
    await page.goto(root || "/");
    await page.evaluate(() => document.fonts.ready);
    const cards = page.locator("#work .work-card");
    await expect(cards).toHaveCount(projects(lang).length);
    for (const [i, project] of projects(lang).entries()) {
      const card = cards.nth(i);
      await expect(card.locator("h3")).toHaveText(project.name);
      await expect(card.locator(".caption p")).toHaveText(project.category);
      await expect(card.locator(".project")).toHaveAttribute(
        "href",
        root + "/work/" + project.slug,
      );
      await expect(card.locator(".summary p")).toHaveText(
        project.kind === "concept" ? project.desc : project.brief,
      );
      if (project.kind === "concept") {
        await expect(card.getByRole("link")).toHaveCount(1);
        await expect(card.locator(".pill")).toHaveText(
          lang === "uk" ? "Відкрити демо" : "Open demo",
        );
      } else {
        await expect(card.locator(".live")).toHaveAttribute(
          "href",
          project.url,
        );
      }
    }
    for (const [width, columns] of [
      [320, 1],
      [390, 1],
      [768, 2],
      [1100, 3],
      [1440, 3],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await cards.evaluateAll((els) =>
        els.map((card) => {
          const rect = card.getBoundingClientRect();
          const button = card.querySelector(".pill")!.getBoundingClientRect();
          return {
            x: Math.round(rect.left),
            bottom: Math.round(button.bottom),
            fits:
              button.height >= 44 &&
              button.bottom <= rect.bottom &&
              button.left >= rect.left &&
              button.right <= rect.right &&
              card.scrollWidth <= card.clientWidth + 1,
          };
        }),
      );
      expect(
        layout.every((card) => card.fits),
        lang + " " + width,
      ).toBe(true);
      for (const row of [layout.slice(0, 3), layout.slice(3)]) {
        expect(new Set(row.map((c) => c.x)).size).toBe(columns);
        if (columns === 3)
          expect(new Set(row.slice(0, 3).map((c) => c.bottom)).size).toBe(1);
      }
    }
    await cards.nth(3).locator(".pill").click();
    await expect(page).toHaveURL(new RegExp(root + "/work/forma$"));
  }
});

test("all mobile scenes retain their artwork when WebGL is unavailable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      if (args[0] === "webgl2") {
        this.dataset.unavailable = "true";
        return null;
      }
      return Reflect.apply(get, this, args);
    } as typeof get;
  });
  await page.goto("/");
  await expect(page.locator(".scene canvas")).toHaveAttribute(
    "data-unavailable",
    "true",
  );
  await expect(page.locator(".scene canvas")).toHaveCSS("opacity", "0");
  await expect(page.locator(".scenery")).toBeInViewport();
  await page
    .locator("#process")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".glacier canvas")).toHaveAttribute(
    "data-unavailable",
    "true",
  );
  const image = page.locator(".glacier img");
  await image.evaluate((el) => (el as HTMLImageElement).decode());
  await expect(image).toBeInViewport();
  await expect(image).toBeVisible();
  await expect(page.locator(".glacier canvas")).toHaveCSS("opacity", "0");
  await page
    .locator("footer")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".cavern canvas")).toHaveAttribute(
    "data-unavailable",
    "true",
  );
  await expect(page.locator(".cavern canvas")).toHaveCSS("opacity", "0");
  await page
    .locator(".cave")
    .evaluate((el) => (el as HTMLImageElement).decode());
  await expect(page.locator(".cave")).toBeInViewport();
  await expect(page.locator(".email a")).toHaveAttribute(
    "href",
    "mailto:" + email,
  );
});

test("fjord moves with the mouse, keeps the CTA usable and skips 3D for reduced motion", async ({
  page,
}) => {
  const textures = [
    "/firn.webp",
    "/glacier-sky.hdr",
    "/ridge-height.png",
    "/ridge.webp",
  ];
  const requests: string[] = [];
  page.on("request", (r) => {
    const path = new URL(r.url()).pathname;
    if (textures.includes(path)) requests.push(path);
  });
  await page.setViewportSize({ width: 1024, height: 690 });
  await page.goto("/ua");
  const fjord = page.locator(".scene canvas");
  await expect(page.locator(".scenery")).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  await expect(fjord).toHaveCSS("opacity", "0");
  expect(requests).toEqual([]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(fjord).toHaveAttribute("data-ready", "true", { timeout: 30000 });
  await expect(fjord).toHaveCSS("opacity", "1");
  // A single relief map supplies both the arch and the snow-covered floes.
  expect(requests.sort()).toEqual(textures);
  await isolateScene(page);
  const clip = { x: 610, y: 380, width: 260, height: 160 };
  const before = await page.screenshot({ clip });
  await page.mouse.move(900, 510);
  await expect
    .poll(async () => (await page.screenshot({ clip })).equals(before), {
      timeout: 15000,
    })
    .toBe(false);
  await page.locator(".actions .solid").click();
  await expect(page).toHaveURL(/ua#work$/);
});

test("the phone poster matches the first interactive frame", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ua");
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator(".scenery")
    .evaluate((el) => (el as HTMLImageElement).decode());
  // Downsample to compare framing and light, allowing for GPU and codec differences.
  const frame = async () =>
    sharp(await page.screenshot())
      .resize(24, 48, { fit: "fill" })
      .removeAlpha()
      .raw()
      .toBuffer();
  const still = await frame();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const canvas = page.locator(".scene canvas");
  await expect(canvas).toHaveAttribute("data-ready", "true", {
    timeout: 30000,
  });
  await expect(canvas).toHaveCSS("opacity", "1");
  const live = await frame();
  const meanDifference =
    live.reduce((sum, c, i) => sum + Math.abs(c - still[i]), 0) / live.length;
  expect(meanDifference).toBeLessThan(6);
});

test("the project footer loads its own 3D ice, reacts to the pointer and returns to the original photo", async ({
  page,
}) => {
  const issues: string[] = [];
  page.on("pageerror", (err) => issues.push(err.message));
  page.on("console", (message) => {
    if (message.type() === "error") issues.push(message.text());
  });
  await page.setViewportSize({ width: 1120, height: 740 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ua/work/yachtjet");
  const footer = page.locator("footer");
  const canvas = footer.locator("canvas");
  await expect(canvas).not.toHaveAttribute("data-ready", "true");
  await isolateScene(page);
  await footer.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(canvas).toHaveAttribute("data-ready", "true", {
    timeout: 30000,
  });
  await expect(canvas).toHaveCSS("opacity", "1");
  const crop = { x: 694, y: 344, width: 304, height: 170 };
  const still = await page.screenshot({ clip: crop });
  await page.mouse.move(1050, 510);
  await expect
    .poll(async () => (await page.screenshot({ clip: crop })).equals(still), {
      timeout: 15000,
    })
    .toBe(false);
  await expect(footer.locator(".email a")).toHaveAttribute(
    "href",
    "mailto:" + email,
  );
  await expect(footer.locator(".social")).toHaveAttribute(
    "href",
    "https://www.instagram.com/arcticwebworks/",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).not.toHaveAttribute("data-ready", "true");
  await expect(canvas).toHaveCSS("opacity", "0");
  await expect(footer.locator(".cave")).toHaveAttribute("src", "/cave.webp");
  await footer.locator('a[href="#top"]').click();
  await expect(page.locator("h1")).toBeInViewport();
  expect(issues).toEqual([]);
});
