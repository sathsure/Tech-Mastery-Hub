// Exercise study paths through the chat so these checks include the index and routing.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.TUTOR_URL || "http://127.0.0.1:8787/";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({viewport:{width:1250,height:820}});
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  const ask = async text => {
    await page.fill("#input",text);
    await page.click("#send");
  };
  const fits = async () => assert.deepEqual(await page.evaluate(() =>
    [...document.querySelectorAll("body,#thread,.path-section,.path-tools,.round-prompt")]
      .filter(el => el.scrollWidth > el.clientWidth+1).map(el => el.className)),[]);
  await page.goto(base);
  await ask("Behavioral & HR study path");
  await page.waitForSelector(".path-section");
  const path = page.locator(".assistant").first();
  const sections = path.locator(".path-section");
  const field = path.locator(".path-search input");
  assert.equal(await sections.count(),4);
  assert.equal(await path.locator(".path-section[open]").count(),1);
  assert.doesNotMatch(await path.textContent(),/Behavioral Patterns|Observer pattern/);
  await field.fill("conflict");
  await path.locator(".repo-link").filter({hasText:"conflict"}).waitFor();
  assert.equal(await path.locator(".path-section:visible").count(),1);
  assert.match(await path.innerText(),/conflict/);
  await field.fill("no-result-here");
  await path.locator(".path-empty").waitFor();
  await field.fill("");
  assert.equal(await sections.first().evaluate(el=>el.open),true);
  await path.getByText("Expand all").click();
  assert.equal(await path.locator(".path-section[open]").count(),4);
  await path.getByText("Collapse all").click();
  await sections.first().locator("summary").press("Enter");
  await page.setViewportSize({width:360,height:780});
  await fits();
  await path.locator(".src-btn").click();
  await page.waitForSelector("#viewer-body .path-section");
  await page.keyboard.press("Escape");
  await path.locator(".repo-link").filter({hasText:"STAR method"}).click();
  await page.waitForSelector(".assistant ~ .assistant .msg-foot:visible");
  assert.match(await page.locator(".assistant").last().innerText(),/Situation/i);
  await page.setViewportSize({width:1250,height:820});
  await ask("Java study path");
  await page.waitForSelector(".path-header h2:text-is('Java')");
  const java = page.locator(".assistant").last();
  await java.locator(".path-header button").click();
  await page.waitForSelector(".topic-card,.topic-choice");
  assert.match(await page.locator(".assistant").last().textContent(),/Collections Framework/);
  await ask("Mock interview");
  await page.click('[data-ask="Mock interview"]');
  await page.waitForSelector(".topic-choices");
  const picker = page.locator(".assistant").last();
  await picker.locator(".path-search input").fill("LLMs");
  assert.equal(await picker.locator(".topic-choices button:visible").count(),1);
  await picker.locator(".topic-choices button:visible").click();
  await page.waitForSelector(".round-prompt");
  await page.locator(".prompt-hint summary").click();
  await page.waitForSelector(".prompt-hint[open] p");
  await fits();
  assert.deepEqual(errors,[]);
  console.log("Passed study path filtering, keyboard controls, source reader, question links, Java overview and topic picker.");
} finally {
  await browser.close();
}
