// Pass an existing speech-only WAV clip and a word it contains. This never uses a physical mic.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { access } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const [file, word] = process.argv.slice(2);
assert.ok(file && word, "Usage: node scripts/transcription-smoke.mjs clip.wav expected-word");
await access(file);
const browser = await chromium.launch({
  channel:"chrome", headless:true,
  args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--use-file-for-fake-audio-capture="+resolve(file)+"%noloop"]
});
try {
  const page = await browser.newPage();
  const posts = [];
  const offsite = [];
  page.on("request", req=>{
    if (req.method() === "POST") posts.push(req.url());
    if (/^https?:/.test(req.url()) && !req.url().startsWith("http://127.0.0.1:8787/")) offsite.push(req.url());
  });
  // Force the live service to fail. No mocked transcript or worker.
  await page.addInitScript(()=>{
    window.SpeechRecognition = class {
      start() { this.onerror({error:"network"}); this.onend(); }
      abort() {}
    };
  });
  await page.goto("http://127.0.0.1:8787/?view=interview&q=Quiz%20me%20on%20Java");
  await page.click("#voice");
  await page.waitForSelector("#voice-timer time:not(:empty)");
  await page.waitForTimeout(10500);
  await page.click("#voice");
  await page.waitForFunction(()=>!document.querySelector("#input").readOnly,null,{timeout:125000});
  assert.ok((await page.inputValue("#input")).toLowerCase().includes(word.toLowerCase()),"Missing expected word in local transcript");
  assert.ok(await page.isVisible("#voice-playback audio"));
  assert.deepEqual(offsite,[]);
  assert.deepEqual(posts,["http://127.0.0.1:8787/chat"]);
  console.log("Passed offline speech transcription through Chrome's simulated microphone without posting audio.");
} finally {
  await browser.close();
}
