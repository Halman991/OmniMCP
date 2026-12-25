import { chromium, Browser, Page } from "playwright";
import { z } from "zod";

let browser: Browser | undefined;
let page: Page | undefined;

async function getPage(): Promise<Page> {
  if (!browser || !browser.isConnected()) {
    browser = await chromium.launch({
      headless: process.env.BROWSER_HEADLESS !== "false"
    });
    page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  }
  if (!page || page.isClosed()) page = await browser.newPage();
  return page;
}

export async function closeBrowser() {
  if (browser?.isConnected()) await browser.close();
  browser = undefined;
  page = undefined;
}

export function registerBrowserTools(server: any) {
  server.registerTool("browser_open", {
    description: "Open a public HTTP or HTTPS webpage in a controlled Playwright browser.",
    inputSchema: { url: z.string().url() }
  }, async ({ url }: { url: string }) => {
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only HTTP and HTTPS URLs are allowed.");
      const p = await getPage();
      await p.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      return ok({ url: p.url(), title: await p.title() });
    } catch (e) { return fail(e); }
  });

  server.registerTool("browser_page_text", {
    description: "Extract readable page text and basic page metadata from the current browser tab.",
    inputSchema: {}
  }, async () => {
    try {
      const p = await getPage();
      const text = await p.locator("body").innerText({ timeout: 10000 });
      return ok({ url: p.url(), title: await p.title(), text: text.slice(0, 30000) });
    } catch (e) { return fail(e); }
  });

  server.registerTool("browser_screenshot", {
    description: "Capture a screenshot of the current browser page and return it as an image.",
    inputSchema: {}
  }, async () => {
    try {
      const p = await getPage();
      const image = await p.screenshot({ type: "png", fullPage: false });
      return { content: [
        { type: "text" as const, text: `Screenshot of ${p.url()}` },
        { type: "image" as const, data: image.toString("base64"), mimeType: "image/png" }
      ] };
    } catch (e) { return fail(e); }
  });

  server.registerTool("browser_click", {
    description: "Click a page element using a CSS selector. Only use on pages you are authorized to interact with.",
    inputSchema: { selector: z.string().min(1).max(500) }
  }, async ({ selector }: { selector: string }) => {
    try {
      const p = await getPage();
      await p.locator(selector).first().click({ timeout: 10000 });
      return ok({ clicked: selector, url: p.url() });
    } catch (e) { return fail(e); }
  });

  server.registerTool("browser_fill", {
    description: "Fill a form field identified by CSS selector. Do not enter passwords, payment data, or other secrets.",
    inputSchema: { selector: z.string().min(1).max(500), value: z.string().max(2000) }
  }, async ({ selector, value }: { selector: string; value: string }) => {
    try {
      const p = await getPage();
      await p.locator(selector).first().fill(value, { timeout: 10000 });
      return ok(`Filled ${selector}`);
    } catch (e) { return fail(e); }
  });

  server.registerTool("browser_close", {
    description: "Close the controlled Playwright browser session."
  }, async () => {
    try { await closeBrowser(); return ok("Browser closed."); }
    catch (e) { return fail(e); }
  });
}
function ok(value: unknown) { return { content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] }; }
function fail(error: unknown) { return { isError: true, content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }] }; }