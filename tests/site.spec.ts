import { expect, test, type Page } from "@playwright/test";

const fillBooking = async (page: Page) => {
  const form = page.getByRole("form", { name: "Book a delivery" });
  await form.getByLabel("Pickup location").fill("Ikeja, Lagos");
  await form.getByLabel("Delivery destination").fill("Wuse 2, Abuja");
  await form.getByLabel("Package type").selectOption("Electronics");
  await form.getByRole("button", { name: "Increase weight" }).click();
  await form.getByLabel("Next-day delivery").check();
  await form.getByLabel("Full name").fill("Test Sender");
  await form.getByLabel("Phone number").fill("0803 123 4567");
  return form;
};

test.describe("booking", () => {
  test("empty form shows errors, focuses the first and clears as you type", async ({ page }) => {
    await page.goto("/#book");
    await page.getByRole("button", { name: "GET DELIVERY QUOTE" }).click();
    const pickup = page.getByLabel("Pickup location");
    await expect(pickup).toBeFocused();
    await expect(page.locator("#book .field-error")).toHaveCount(5);
    await pickup.fill("Yaba");
    await expect(page.locator("#book .field-error")).toHaveCount(4);
  });

  test("rejects a bad phone number and email", async ({ page }) => {
    await page.goto("/#book");
    const form = await fillBooking(page);
    await form.getByLabel("Phone number").fill("12345");
    await form.getByLabel("Email").fill("nope");
    await page.getByRole("button", { name: "GET DELIVERY QUOTE" }).click();
    await expect(page.locator("#book .field-error")).toHaveCount(2);
  });

  test("label fills in live; without a backend it says so and offers WhatsApp", async ({ page }) => {
    await page.goto("/#book");
    await fillBooking(page);
    await expect(page.locator(".waybill-route")).toHaveText("LOSABV");
    await expect(page.locator(".waybill")).toContainText("3 kg");
    await page.getByRole("button", { name: "GET DELIVERY QUOTE" }).click();
    await expect(page.getByRole("button", { name: "Preparing your request" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your details are ready, but not sent yet" })).toBeFocused();
    const href = await page.getByRole("link", { name: "Send on WhatsApp" }).getAttribute("href");
    expect(decodeURIComponent(href!)).toContain("Pickup: Ikeja, Lagos");
    await page.getByRole("button", { name: "Edit details" }).click();
    await expect(page.getByLabel("Pickup location")).toHaveValue("Ikeja, Lagos");
  });

  test("sent and failed states", async ({ page }) => {
    let status = "error";
    await page.route("**/api/quote", (r) => r.fulfill({ json: { status } }));
    await page.goto("/#book");
    await fillBooking(page);
    await page.getByRole("button", { name: "GET DELIVERY QUOTE" }).click();
    await expect(page.getByText("Your request could not be sent.")).toBeVisible();
    status = "sent";
    await page.getByRole("button", { name: "GET DELIVERY QUOTE" }).click();
    await expect(page.getByRole("heading", { name: "Quote request sent" })).toBeVisible();
    await expect(page.locator(".stamp")).toHaveText("Quote requested");
  });
});

test.describe("tracking", () => {
  test("hero widget validates, then opens the tracking page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Track Shipment" }).click();
    await expect(page.getByText("Enter your tracking number", { exact: true })).toBeVisible();
    await page.getByLabel("Shipment tracking number").fill("sample-1002");
    await page.getByRole("button", { name: "Track Shipment" }).click();
    await expect(page).toHaveURL(/\/track\?number=sample-1002/);
    await expect(page.getByRole("heading", { name: "Out for Delivery" })).toBeVisible();
    await expect(page.getByText("Sample data.")).toBeVisible();
  });

  test("samples, empty and unknown numbers", async ({ page }) => {
    await page.goto("/track");
    await expect(page.getByRole("heading", { name: "In Transit" })).toBeVisible();
    await page.getByRole("button", { name: "SAMPLE-1003" }).click();
    await expect(page.getByText("Finding your shipment")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Delivered" })).toBeVisible();
    await expect(page.locator('.timeline [data-status="done"]')).toHaveCount(5);
    await page.getByLabel("Tracking number").fill("");
    await page.getByRole("button", { name: "Track Now" }).click();
    await expect(page.getByText("Enter your tracking number", { exact: true })).toBeVisible();
    await page.getByLabel("Tracking number").fill("NG-99887766");
    await page.getByRole("button", { name: "Track Now" }).click();
    await expect(page.getByRole("heading", { name: "No shipment found for NG-99887766" })).toBeVisible();
    await expect(page.getByText("Live tracking is not connected")).toBeVisible();
  });
});

test("contact form validates, reports the preview state and keeps details", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "REQUEST A QUOTE" }).click();
  await expect(page.locator(".field-error")).toHaveCount(5);
  await page.getByLabel("Full name").fill("Test Buyer");
  await page.getByLabel("Email", { exact: true }).fill("buyer@example.com");
  await page.getByLabel("Phone number").fill("+2348031234567");
  await page.getByLabel("Service", { exact: true }).selectOption("Haulage and Freight");
  await page.getByLabel("What do you need to move?").fill("Weekly pallets from Lagos to Kano");
  await page.getByRole("button", { name: "REQUEST A QUOTE" }).click();
  await expect(page.getByRole("heading", { name: "Your details are ready, but not sent yet" })).toBeVisible();
  await page.getByRole("button", { name: "Edit details" }).click();
  await expect(page.getByLabel("Full name")).toHaveValue("Test Buyer");
});

test("coverage checker answers for listed and unlisted cities", async ({ page }) => {
  await page.goto("/#coverage");
  const check = page.getByRole("button", { name: "CHECK DELIVERY AVAILABILITY" });
  await check.click();
  await expect(page.locator("#coverage-error")).toBeVisible();
  await page.getByLabel("Where are we delivering to?").fill("kano");
  await check.click();
  await expect(page.getByText("Kano is on our network.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Kano", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Where are we delivering to?").fill("Jos");
  await check.click();
  await expect(page.getByText("Jos is not on our list yet.")).toBeVisible();
});

test("FAQ accordion opens one answer at a time", async ({ page }) => {
  await page.goto("/#faq");
  const first = page.getByRole("button", { name: "How do I book a delivery?" });
  const cod = page.getByRole("button", { name: "Do you offer cash-on-delivery services?" });
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await cod.click();
  await expect(cod).toHaveAttribute("aria-expanded", "true");
  await expect(first).toHaveAttribute("aria-expanded", "false");
});

test("mobile menu opens, closes with Escape and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-menu")).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator("#mobile-menu").getByRole("link", { name: "Industries" }).click();
  await expect(page.locator("#mobile-menu")).toBeHidden();
  await expect(page.locator("#industries")).toBeInViewport();
});

test("every internal link resolves", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const start of ["/", "/contact", "/login", "/services/same-day-delivery"]) {
    await page.goto(start);
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    hrefs.filter((h) => h.startsWith("http://localhost")).forEach((h) => seen.add(h));
  }
  const html = new Map<string, string>();
  for (const link of seen) {
    const url = new URL(link);
    if (!html.has(url.pathname)) {
      const res = await request.get(url.pathname);
      expect(res.status(), link).toBe(200);
      html.set(url.pathname, await res.text());
    }
    if (url.hash) expect(html.get(url.pathname), link).toContain(`id="${url.hash.slice(1)}"`);
  }
});

for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  test(`no sideways scroll or console errors at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/track", "/contact", "/services/warehousing-and-distribution"]) {
      await page.goto(path);
      const extra = await page.evaluate(() => {
        document.body.style.overflowX = "visible";
        return document.documentElement.scrollWidth - innerWidth;
      });
      expect(extra, path).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}

test("heading letters turn into objects under the mouse and come back", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "Delivering more than packages. Delivering trust." });
  const box = (await heading.boundingBox())!;
  // Keep moving until the page is interactive, as a real pointer would.
  await expect(async () => {
    await page.mouse.move(box.x + box.width / 3, box.y + box.height / 4);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 4, { steps: 3 });
    await expect(heading.locator("[data-on] img").first()).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.mouse.move(2, 2);
  await expect(heading.locator("[data-on]")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 4, { steps: 3 });
  await expect(heading.locator("[data-on]")).toHaveCount(0);
});

test("hero vehicles drive, and park with reduced motion", async ({ page }) => {
  const spots = () => page.locator(".vehicle").evaluateAll((all) => all.map((v) => getComputedStyle(v).left + getComputedStyle(v).top));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Delivering more than packages. Delivering trust." })).toBeVisible();
  const before = await spots();
  expect(before).toHaveLength(6);
  await expect.poll(async () => (await spots()).every((s, i) => s !== before[i])).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const parked = await spots();
  await page.waitForTimeout(400);
  expect(await spots()).toEqual(parked);
});

test("hero fits the screen on phones and laptops", async ({ page }) => {
  for (const [width, height] of [[320, 640], [375, 667], [390, 844], [768, 1024], [1280, 640], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const box = (await page.locator(".track-widget").boundingBox())!;
    expect(box.y + box.height, `${width}x${height}`).toBeLessThanOrEqual(height);
    const chat = (await page.locator(".whatsapp-fab").boundingBox())!;
    const button = (await page.locator(".track-widget .btn").boundingBox())!;
    const overlaps = button.x + button.width > chat.x && button.y + button.height > chat.y && button.x < chat.x + chat.width;
    expect(overlaps, `WhatsApp button covers tracking at ${width}x${height}`).toBe(false);
  }
});

test("hero holds while the hill rises, and stays still with reduced motion", async ({ page }) => {
  const top = () => page.locator(".hill").evaluate((e) => Math.round(e.getBoundingClientRect().top));
  const heading = page.getByRole("heading", { level: 1 });
  await page.goto("/");
  const start = await top();
  const headingTop = (await heading.boundingBox())!.y;
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.75, behavior: "instant" }));
  await expect.poll(top).toBeLessThan(start - 200);
  expect((await heading.boundingBox())!.y).toBeCloseTo(headingTop, 0);

  // Keyboard focus on a covered field brings it back into view.
  await page.getByRole("link", { name: "Track your shipment" }).focus();
  await page.keyboard.press("Tab");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await page.locator(".hero-scroll").evaluate((e) => e.clientHeight - e.firstElementChild!.clientHeight)).toBe(0);
});

test("main buttons stick to the mouse, let go, and still work", async ({ page }) => {
  await page.goto("/");
  const button = page.locator(".hero").getByRole("link", { name: "Book a delivery" });
  const root = page.locator("html");
  const box = (await button.boundingBox())!;
  const x = box.x + box.width / 2;
  const pull = async () => {
    await page.mouse.move(x, box.y + box.height / 2, { steps: 3 });
    await page.mouse.move(x, box.y - 40, { steps: 6 });
  };
  await expect(async () => {
    await pull();
    await expect(root).toHaveAttribute("data-stuck", "", { timeout: 500 });
  }).toPass();
  // Left alone, the strands snap and the canvas is put away.
  await expect(root).not.toHaveAttribute("data-stuck", "", { timeout: 9000 });
  await expect(page.locator(".strands")).toHaveAttribute("width", "0");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await pull();
  await expect(root).not.toHaveAttribute("data-stuck", "");
  await button.click();
  await expect(page).toHaveURL(/#book$/);
});

test("dark mode switches on, is remembered, and switches off", async ({ page, isMobile }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.goto("/");
  expect(await background()).toBe("rgb(255, 255, 255)");
  const flip = async (to: string) => {
    if (isMobile || page.viewportSize()!.width < 1100) await page.getByRole("button", { name: "Open menu" }).click();
    const control = page.getByRole("switch", { name: "Dark mode" });
    await control.click();
    await expect(control).toHaveAttribute("aria-checked", to);
  };
  await flip("true");
  expect(await background()).toBe("rgb(11, 18, 32)");
  await page.reload();
  expect(await background()).toBe("rgb(11, 18, 32)");
  await flip("false");
  expect(await background()).toBe("rgb(255, 255, 255)");
});
