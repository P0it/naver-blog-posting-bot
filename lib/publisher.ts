import { chromium, type Page, type BrowserContext } from "playwright";

const NAVER_LOGIN_URL = "https://nid.naver.com/nidlogin.login";
const BLOG_WRITE_URL = "https://blog.naver.com/WRITE";

// User data directory for persistent login sessions
const USER_DATA_DIR = ".playwright-data";

interface PublishOptions {
  title: string;
  htmlContent: string;
  photos: { path: string; caption: string }[];
  headless?: boolean;
}

interface PublishResult {
  success: boolean;
  message: string;
  postUrl?: string;
}

/**
 * Launch browser with stealth measures to avoid detection
 */
async function launchBrowser(headless: boolean = false): Promise<BrowserContext> {
  const context = await chromium.launchPersistentContext(USER_DATA_DIR, {
    headless,
    channel: "chrome", // Use system Chrome if available
    args: [
      "--disable-blink-features=AutomationControlled",
      "--no-sandbox",
    ],
    viewport: { width: 1280, height: 800 },
    locale: "ko-KR",
    timezoneId: "Asia/Seoul",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });

  // Remove webdriver property
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", {
      get: () => undefined,
    });
    // Remove automation-related properties
    delete (window as unknown as Record<string, unknown>).__playwright;
    delete (window as unknown as Record<string, unknown>).__pw_manual;
  });

  return context;
}

/**
 * Check if user is already logged into Naver
 */
async function isLoggedIn(page: Page): Promise<boolean> {
  await page.goto("https://www.naver.com", { waitUntil: "domcontentloaded" });
  await randomDelay(1000, 2000);

  // Check for login button absence (logged in users see profile area)
  const loginBtn = await page.$(".MyView-module__link_login___HpHMW");
  return loginBtn === null;
}

/**
 * Wait for user to complete manual login
 */
async function waitForLogin(page: Page): Promise<void> {
  await page.goto(NAVER_LOGIN_URL, { waitUntil: "domcontentloaded" });

  // Wait for navigation away from login page (user completes login)
  await page.waitForURL((url) => !url.toString().includes("nidlogin"), {
    timeout: 300000, // 5 minutes for manual login
  });

  await randomDelay(2000, 3000);
}

/**
 * Navigate to blog write page and fill in content
 */
async function writePost(
  page: Page,
  options: PublishOptions
): Promise<PublishResult> {
  // Go to blog write page
  await page.goto(BLOG_WRITE_URL, { waitUntil: "networkidle" });
  await randomDelay(2000, 4000);

  // Wait for SmartEditor to load
  const editorFrame = page.frameLocator("iframe#mainFrame");

  // Set title
  const titleInput = editorFrame.locator(
    ".se-title-text .se-text-paragraph"
  );
  await titleInput.waitFor({ timeout: 15000 });
  await titleInput.click();
  await randomDelay(300, 600);
  await page.keyboard.type(options.title, { delay: randomInt(30, 80) });
  await randomDelay(500, 1000);

  // Click on content area
  const contentArea = editorFrame.locator(
    ".se-content .se-component-content .se-text-paragraph"
  );
  await contentArea.first().click();
  await randomDelay(300, 600);

  // Type content as plain text (SmartEditor handles formatting)
  // Strip HTML tags for safe typing
  const plainText = stripHtml(options.htmlContent);
  const paragraphs = plainText.split("\n\n").filter((p) => p.trim());

  for (const paragraph of paragraphs) {
    await page.keyboard.type(paragraph.trim(), { delay: randomInt(20, 60) });
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await randomDelay(200, 500);
  }

  // Upload photos if available
  for (const photo of options.photos) {
    // Click image upload button in toolbar
    const imageBtn = editorFrame.locator(
      'button.se-toolbar-button[data-name="image"]'
    );
    if (await imageBtn.isVisible()) {
      await imageBtn.click();
      await randomDelay(500, 1000);

      // Handle file upload dialog
      const fileInput = editorFrame.locator('input[type="file"]');
      if (await fileInput.isVisible()) {
        await fileInput.setInputFiles(photo.path);
        await randomDelay(2000, 4000); // Wait for upload
      }
    }
  }

  return {
    success: true,
    message:
      "블로그 에디터에 내용이 입력되었습니다. 확인 후 발행 버튼을 눌러주세요.",
  };
}

/**
 * Full publish workflow
 */
export async function publishViaBrowser(
  options: PublishOptions
): Promise<PublishResult> {
  let context: BrowserContext | null = null;

  try {
    context = await launchBrowser(options.headless);
    const page = context.pages()[0] || (await context.newPage());

    // Check login status
    const loggedIn = await isLoggedIn(page);

    if (!loggedIn) {
      return {
        success: false,
        message:
          "네이버 로그인이 필요합니다. 브라우저 창에서 로그인을 완료해주세요.",
      };
    }

    // Write the post
    const result = await writePost(page, options);

    // Don't close browser - let user review and publish manually
    // The browser stays open for user to review and click publish

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "발행 오류";
    return { success: false, message };
  }
  // Note: We don't close the context here so the user can review
}

/**
 * Open browser for initial Naver login (saves session for later)
 */
export async function openLoginBrowser(): Promise<PublishResult> {
  let context: BrowserContext | null = null;

  try {
    context = await launchBrowser(false);
    const page = context.pages()[0] || (await context.newPage());

    const loggedIn = await isLoggedIn(page);

    if (loggedIn) {
      await context.close();
      return { success: true, message: "이미 로그인되어 있습니다." };
    }

    await waitForLogin(page);
    await context.close();

    return { success: true, message: "로그인 완료! 세션이 저장되었습니다." };
  } catch (error) {
    if (context) await context.close();
    const message = error instanceof Error ? error.message : "로그인 오류";
    return { success: false, message };
  }
}

// Utility functions
function randomDelay(min: number, max: number): Promise<void> {
  const ms = randomInt(min, max);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
