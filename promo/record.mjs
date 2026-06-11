/**
 * Records real product footage for the promo: one browser context per scene,
 * 1920x1080 webm into footage/. Run with the shotblock dev server on :5179.
 */
import { chromium } from 'playwright';
import { rename, readdir } from 'fs/promises';

const URL = 'http://localhost:5179';
const SIZE = { width: 1920, height: 1080 };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scene(browser, name, fn) {
  const ctx = await browser.newContext({
    viewport: SIZE,
    recordVideo: { dir: 'footage/tmp', size: SIZE },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(URL);
  await page.waitForTimeout(2200);
  // deterministic state: load the kitchen sample project
  await page.locator('button', { hasText: '文件 ▾' }).click();
  await page.locator('.menu-pop button', { hasText: '载入示例项目' }).click();
  await page.waitForTimeout(1500);
  try {
    await fn(page);
  } finally {
    const video = page.video();
    await ctx.close();
    const path = await video.path();
    await rename(path, `footage/${name}.webm`);
    console.log(`✓ ${name}`);
  }
}

/** smooth range-input sweep — sets the value directly so visibility
 *  heuristics never stall the recording */
async function sweep(page, locator, from, to, steps = 40, dwell = 45) {
  await locator.waitFor({ state: 'attached' });
  await locator.scrollIntoViewIfNeeded().catch(() => {});
  for (let i = 0; i <= steps; i++) {
    const v = from + ((to - from) * i) / steps;
    await locator.evaluate((el, value) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, String(value));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, Math.round(v * 1000) / 1000);
    await sleep(dwell);
  }
}

/** slow orbit drag in the main viewport */
async function orbit(page, dx, dy = 0, steps = 60) {
  const vp = page.locator('section.viewport');
  const box = await vp.boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(cx + (dx * i) / steps, cy + (dy * i) / steps);
    await sleep(33);
  }
  await page.mouse.up();
}

const browser = await chromium.launch();

// ---- A. hero orbit of the staged scene ----
await scene(browser, 'hero', async (page) => {
  await sleep(800);
  await orbit(page, -420, -60, 80);
  await sleep(600);
  await orbit(page, 260, 40, 50);
  await sleep(900);
});

// ---- B. pose editing ----
await scene(browser, 'pose', async (page) => {
  await page.locator('.outliner button', { hasText: 'Maya' }).first().click();
  await sleep(900);
  for (const pose of ['打斗', '奔跑', '倒地']) {
    await page.locator('button.chip', { hasText: pose }).first().click();
    await sleep(1400);
  }
  await page.locator('button.chip', { hasText: '坐姿' }).first().click();
  await sleep(800);
  await page.locator('details.joints > summary').click().catch(() => {});
  await page.evaluate(() => { const d = document.querySelector('details.joints'); if (d) d.open = true; });
  await sleep(700);
  const headYaw = page.locator('#joint-headYaw');
  await sweep(page, headYaw, 0, 70, 25, 40);
  await sweep(page, headYaw, 70, -40, 30, 40);
  await sleep(800);
});

// ---- C. key light presets ----
await scene(browser, 'keylight', async (page) => {
  await page.locator('.board-tabs button', { hasText: '场景生成' }).click();
  await sleep(900);
  const sel = page.locator('#meta-keylight');
  await sel.scrollIntoViewIfNeeded();
  for (const key of ['rembrandtL', 'sideR', 'rim', 'under']) {
    await sel.selectOption(key);
    await sleep(1500);
  }
});

// ---- D. multi-keyframe camera move ----
await scene(browser, 'keyframes', async (page) => {
  await page.locator('.insp-tabs button', { hasText: '机位' }).click();
  await sleep(700);
  // add a third keyframe for a curved path
  await page.locator('button.chip', { hasText: '＋ 添加关键帧' }).click();
  await sleep(700);
  const scrub = page.locator('.motion-scrub input[type=range]');
  await sweep(page, scrub, 0, 1, 55, 50);
  await sleep(400);
  await sweep(page, scrub, 1, 0.35, 30, 45);
  await sleep(700);
});

// ---- E. capture all -> storyboard ----
await scene(browser, 'board', async (page) => {
  await page.locator('button', { hasText: '导出 ▾' }).click();
  await sleep(400);
  await page.locator('.menu-pop button', { hasText: '全机位一键上板' }).click();
  await sleep(2600);
  await page.locator('.board-tabs button', { hasText: '故事板' }).click();
  await sleep(2200);
  await page.locator('.board-tabs button', { hasText: '动态分镜' }).click();
  await sleep(2600);
});

// ---- F. built-in library + AI prompt export ----
await scene(browser, 'library', async (page) => {
  await page.locator('details.builtin-lib > summary').click();
  await sleep(700);
  await page
    .locator('.builtin-lib .outliner-row', { hasText: '皮卡车' })
    .locator('button[title="放入场景"]')
    .click();
  await sleep(1600);
  await page
    .locator('.builtin-lib .outliner-row', { hasText: '角色素模' })
    .locator('button[title="放入场景"]')
    .click();
  await sleep(1800);
  // AI prompts dialog
  await page.locator('header.topbar > button.btn-accent', { hasText: '导出' }).click();
  await sleep(2600);
});

await browser.close();
const files = await readdir('footage');
console.log('footage:', files.filter((f) => f.endsWith('.webm')).join(', '));
