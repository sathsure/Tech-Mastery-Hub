// Run against the local tutor with Chrome and playwright-core. No real microphone or speech service.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const mockUrl = (process.env.TUTOR_URL || "http://127.0.0.1:8787/")+"?view=interview&q=Quiz%20me%20on%20Java";
const browser = await chromium.launch({
  headless:true,
  args:["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"]
});

try {
  const page = await browser.newPage({viewport:{width:847,height:780}});
  page.setDefaultTimeout(9000);
  const errors = [];
  const posts = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("request", req => {
    if (req.url().endsWith("/chat")) posts.push(req.postDataJSON());
  });
  await page.addInitScript(() => {
    localStorage.setItem("tmh.theme","dark");
    // Real MediaRecorder and audio element, deterministic transcription events.
    window.SpeechRecognition = class {
      start(track) {
        window.recognizer = this;
        this.track = track;
        this.onstart();
      }
      emit(...words) { this.onresult({results:words.map(transcript => [{ transcript }])}); }
      stop() { this.onend(); }
      abort() { this.aborted = true; }
    };
  });
  const mic = page.locator("#voice");
  const input = page.locator("#input");
  const send = page.locator("#send");
  const status = page.locator("#voice-status");
  const preview = page.locator("#voice-playback audio");
  const fits = async () => assert.ok(await page.evaluate(() =>
    ["#composer","#thread"].every(sel => {
      const el = document.querySelector(sel);
      return el.scrollWidth <= el.clientWidth;
    })));
  const start = async () => {
    await mic.click();
    await page.waitForSelector("#voice-timer time:not(:empty)");
    assert.ok(await send.isDisabled());
    assert.ok(await input.evaluate(el => el.readOnly));
  };
  const answer = async () => {
    await start();
    await page.evaluate(() => {
      window.recognizer.emit("a class");
      window.recognizer.emit("a class receives", " its dependencies.");
    });
    await page.waitForTimeout(550);
    await mic.click();
    await preview.waitFor();
    await page.waitForFunction(() => document.querySelector("#voice-playback audio")?.readyState >= 1);
    await preview.evaluate(async player => {
      player.muted = true;
      await player.play();
    });
    await page.waitForFunction(() => document.querySelector("#voice-playback audio")?.currentTime > 0);
    await preview.evaluate(player => player.pause());
    assert.equal(await page.evaluate(() => window.recognizer.track.readyState),"ended");
    assert.ok(await send.isEnabled());
    assert.ok(await input.isEditable());
    await fits();
  };
  await page.goto(mockUrl);
  await mic.waitFor();
  await input.fill("In Java,");
  await answer();
  assert.equal(await input.inputValue(),"In Java, a class receives its dependencies.");
  await page.click("#voice-discard");
  assert.equal(await input.inputValue(),"In Java,");
  assert.equal(await preview.count(),0);
  await start();
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.recognizer.emit("ignored"));
  assert.equal(await input.inputValue(),"In Java,");
  assert.equal(await page.evaluate(() => window.recognizer.track.readyState),"ended");

  // A final transcript can arrive after pressing Stop.
  await start();
  await page.evaluate(() => {
    window.recognizer.stop = () => {};
    window.recognizer.emit("The client");
  });
  await mic.click();
  assert.ok(await send.isDisabled());
  await page.evaluate(() => {
    window.recognizer.emit("The client calls an API.");
    window.recognizer.onend();
  });
  await page.waitForFunction(() => !document.querySelector("#input").readOnly);
  assert.equal(await input.inputValue(),"In Java, The client calls an API.");
  await page.click("#voice-discard");

  await answer();
  const originalHeight = await input.evaluate(el => el.clientHeight);
  await input.fill("A service can receive its dependencies in its constructor. A test can then supply a mock client.");
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(() => {
    const el = document.querySelector("#input");
    return el.clientHeight >= el.scrollHeight;
  });
  await fits();
  await page.setViewportSize({width:847,height:780});
  await page.waitForFunction(height => document.querySelector("#input").clientHeight <= height + 24, originalHeight);
  await page.setViewportSize({width:390,height:844});
  assert.equal(posts.length,1);
  const edited = "Pass the dependency into the constructor. The class can then work with a mock in tests.";
  await input.fill(edited);
  const total = await page.locator(".interview-answer progress").first().getAttribute("max");
  await send.click();
  await page.waitForFunction(count => document.querySelector("#question-position").textContent.includes("2 of " + count), total);
  assert.equal(posts.length,2);
  assert.equal(posts[1].message,edited);
  assert.doesNotMatch(JSON.stringify(posts),/blob:|data:audio|"audio":/);
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(localStorage)),/blob:|data:audio/);
  assert.equal(await page.locator(".msg.user audio").count(),1);
  assert.equal(await input.inputValue(),"");
  await fits();
  if (await page.isVisible("#jump")) {
    assert.ok(await page.evaluate(() => document.querySelector("#jump").getBoundingClientRect().bottom <=
      document.querySelector("#composer").getBoundingClientRect().top));
  }

  // No speech, denied access and a permission prompt that resolves after navigation.
  await start();
  await page.evaluate(() => window.recognizer.onerror({error:"no-speech"}));
  assert.match(await status.innerText(),/Keep speaking/);
  await page.waitForTimeout(540);
  await page.route("**/app/transcribe-worker.js", route => route.abort());
  await mic.click();
  await page.waitForSelector("#voice-retry");
  assert.ok(await preview.isVisible());
  assert.ok(await send.isDisabled());
  await page.click("#voice-discard");
  await page.unroute("**/app/transcribe-worker.js");
  await page.evaluate(() => {
    window.getMic = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("blocked","NotAllowedError"));
  });
  await mic.click();
  assert.match(await status.innerText(),/blocked/);
  assert.ok(await input.isEditable());
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async options => {
      const stream = await window.getMic(options);
      window.pendingTrack = stream.getAudioTracks()[0];
      return new Promise(resolve => { window.grant = () => resolve(stream); });
    };
  });
  await mic.click();
  await page.waitForFunction(() => window.grant);
  await page.setViewportSize({width:1366,height:820});
  if(await page.isVisible("#studioTabs"))await page.click("#studioTabs [data-action=open-sidebar]");
  await page.click(".new-chat");
  await page.waitForSelector("#composer-home #input");
  await page.evaluate(() => window.grant());
  await page.waitForFunction(() => window.pendingTrack.readyState === "ended");
  assert.ok(await mic.isHidden());
  assert.equal(await page.locator(".msg.user audio").count(),0);
  await page.addInitScript(() => {
    Object.defineProperty(window,"SpeechRecognition",{value:undefined});
    Object.defineProperty(window,"webkitSpeechRecognition",{value:undefined});
  });
  await page.goto(mockUrl);
  await status.waitFor();
  assert.ok(await mic.isVisible());
  await start();
  assert.match(await status.innerText(),/Keep speaking/);
  await page.click("#voice-discard");
  await page.addInitScript(()=>Object.defineProperty(window,"MediaRecorder",{value:undefined}));
  await page.goto(mockUrl);
  await status.waitFor();
  assert.ok(await mic.isHidden());
  assert.match(await status.innerText(),/dictation/);
  assert.ok(await input.isEditable());
  assert.deepEqual(errors,[]);
  console.log("Passed voice review, cancellation, text-only scoring, mobile layout, mic cleanup and fallback checks.");
} finally {
  await browser.close();
}
