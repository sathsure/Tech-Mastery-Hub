// Voice notes belong to the current interview view. Only the reviewed text enters chat.
import { transcribeClip } from "./transcribe.js";

const privacy = "Privacy: live dictation may use your browser’s online speech service. If local fallback is needed, a downloaded English model processes the recording on this device. Only the reviewed transcript is sent to the tutor.";
const fallback = "Use your keyboard’s dictation button or type your answer.";
const maxLength = 2000; // Matches the chat API's message limit.

function errorMessage(code) {
  switch (code) {
    case "NotAllowedError": case "not-allowed": case "service-not-allowed":
      return "Microphone or speech access was blocked. Allow it in your browser settings and try again.";
    case "NotFoundError": case "NotReadableError": case "audio-capture":
      return "Check that your microphone is connected and available.";
    case "no-speech":
      return "I didn’t catch any speech. Try again closer to your microphone.";
    case "network":
      return "Speech recognition couldn’t connect. " + fallback;
    default:
      return "Speech recognition is unavailable. " + fallback;
  }
}

function release(stream) {
  stream?.getTracks().forEach(track => track.stop());
}

// Recording is optional. A browser with recognition alone can still fill the answer.
function record(stream) {
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  const result = new Promise(resolve => {
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onstop = () => resolve(chunks.length
      ? new Blob(chunks, { type:recorder.mimeType || chunks[0].type }) : null);
    recorder.onerror = () => resolve(null);
  });
  recorder.start();
  return { recorder, result };
}

function stopRecording(session) {
  const recorder = session.recording?.recorder;
  if (recorder?.state === "recording") recorder.stop();
  release(session.stream);
  clearInterval(session.clock);
}

function removeAudio(audio) {
  audio.pause();
  URL.revokeObjectURL(audio.src);
  audio.removeAttribute("src");
  audio.remove();
}

export function setupVoice(composer, input, resize) {
  const find = selector => composer.querySelector(selector);
  const mic = find("#voice");
  const send = find("#send");
  const strip = find("#voice-strip");
  const timer = find("#voice-timer");
  const discard = find("#voice-discard");
  const status = find("#voice-status");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canRecord = !!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
  const supported = window.isSecureContext && (canRecord || !!Recognition);
  const retry = find("#voice-retry");
  const sent = new Set();
  let enabled = false;
  let session = null;
  let feedback = "";

  function update() {
    const active = session && session.phase !== "review";
    const excess = input.value.trim().length - maxLength;
    input.readOnly = !!active;
    const noTranscript = session?.retry && !session.words && input.value === session.before;
    send.disabled = enabled && (!!active || excess > 0 || !!session && !input.value.trim() || !!noTranscript);
    const focus = document.activeElement;
    mic.hidden = session?.phase === "processing" || !enabled || !supported || !!session && !active;
    mic.disabled = session?.phase === "finishing" || session?.phase === "processing";
    mic.querySelector("use").setAttribute("href", active ? "#i-stop" : "#i-mic");
    mic.querySelector("span").textContent = active ? "Stop" : "Speak";
    mic.setAttribute("aria-label", active ? "Stop recording" : "Speak your answer");
    mic.classList.toggle("listening",!!active);
    strip.hidden = !session;
    timer.hidden = !active || session?.phase === "processing";
    retry.hidden = !session?.retry || !!active || input.value !== session.reviewed;
    if ((focus === mic && (mic.hidden || mic.disabled)) || (focus === retry && retry.hidden)) {
      (active ? discard : input).focus();
    } else if (focus === discard && session?.phase === "review") input.focus();
    discard.textContent = active ? "Cancel" : "Discard";
    status.hidden = !enabled;
    status.classList.toggle("voice-idle", !feedback && !session && excess <= 0);
    status.textContent = excess > 0 ? "Shorten the answer by " + excess + " characters before sending." :
      feedback || (supported ? privacy : "Voice transcription is unavailable here. " + fallback);
  }

  function setText(text) {
    input.value = text;
    resize();
    input.scrollTop = input.scrollHeight;
  }

  function recover(note, error) {
    if (session !== note) return;
    console.warn("Voice input failed", error);
    const draft = input.value;
    cancel();
    setText(draft);
    feedback = "Voice input stopped. Review the draft or try again.";
    update();
    input.focus();
  }
  function complete(note, error) {
    finish(note, error).catch(failure => recover(note, failure));
  }

  function cancel() {
    const previous = session;
    session = null; // Ignore late permission grants, recognition results and recorder events.
    if (previous) {
      clearTimeout(previous.timeout);
      if (previous.audio) removeAudio(previous.audio);
      previous.task?.abort();
      previous.engine?.abort();
      stopRecording(previous);
      setText(previous.before);
    }
    feedback = "";
    update();
  }

  function transcript(note, words) {
    note.words = words;
    setText([note.before.trimEnd(), words].filter(Boolean).join(" "));
  }

  async function localTranscript(note) {
    note.phase = "processing";
    note.task = new AbortController();
    feedback = "Loading the English speech model on this device…";
    update();
    try {
      const result = await transcribeClip(note.blob, note.task.signal, () => {
        if (session !== note) return;
        feedback = "Transcribing this recording on your device…";
        update();
      });
      if (session !== note) return;
      if (result) transcript(note, result);
      note.retry = !result;
      feedback = result ? "Check names and technical terms before sending." :
        "No clear speech detected. Check playback or discard and try again.";
    } catch (error) {
      if (session !== note) return;
      console.warn("Local transcription failed", error.message);
      note.retry = true;
      feedback = "Transcription failed. Your recording is still here. Retry or edit your answer.";
    }
    if (note.retry && note.words) feedback += " The transcript may be incomplete.";
    note.phase = "review";
    note.reviewed = input.value;
    update();
    resize();
  }

  async function finish(note, error = "") {
    if (session !== note || note.ended) return;
    note.ended = true;
    clearTimeout(note.timeout);
    stopRecording(note);
    note.blob = await note.recording?.result;
    if (session !== note) return;
    if (note.blob) {
      const player = document.createElement("audio");
      player.src = URL.createObjectURL(note.blob);
      player.controls = true;
      player.setAttribute("aria-label", "Play your voice note");
      find("#voice-playback").append(player);
      note.audio = player;
      if (!note.words || note.incomplete) return localTranscript(note);
    } else if (!note.words) {
      cancel();
      feedback = error || errorMessage("no-speech");
      update();
      return;
    }
    note.phase = "review";
    feedback = error || note.incomplete ? (error || "Recording ended early.") + " Review the partial transcript before sending." :
      note.blob ? "Listen or edit before sending. Audio lasts only in this chat view." :
      "Review the transcript before sending. Audio playback is unavailable.";
    update();
    resize();
  }

  function stop() {
    const note = session;
    if (!note || note.ended) return;
    if (note.phase === "requesting") return cancel();
    if (note.phase !== "listening") return;
    note.phase = "finishing";
    feedback = "Finishing the transcript…";
    timer.querySelector("span").textContent = "Stopped";
    update();
    stopRecording(note);
    if (!note.engine || note.incomplete) return complete(note);
    // Keep late final words, but never wait indefinitely for the browser's service.
    note.timeout = setTimeout(() => {
      note.incomplete = true;
      note.engine.abort();
      complete(note);
    }, 3500);
    try { note.engine.stop(); }
    catch { note.incomplete = true; complete(note); }
  }

  function listening(note) {
    if (session !== note || note.phase !== "requesting") return;
    note.phase = "listening";
    feedback = "Speak naturally. Stop when you’re ready to review.";
    timer.querySelector("span").textContent = "Listening";
    const started = Date.now();
    const tick = () => {
      const seconds = Math.floor((Date.now() - started)/1000);
      timer.querySelector("time").textContent = Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2,"0");
      if (seconds >= 180) stop();
    };
    tick();
    note.clock = setInterval(tick,1000);
    update();
  }

  // Losing browser dictation must never stop a working microphone or throw away the clip.
  function recognitionEnded(note, error = "") {
    if (session !== note || note.ended) return;
    if (error || note.phase !== "finishing") note.incomplete = true;
    if (!note.recording || note.phase === "finishing") return complete(note, error);
    feedback = "Keep speaking. Select Stop to transcribe the recording on this device.";
    update();
  }

  async function start() {
    if (!enabled || !supported || session) return;
    const note = { phase:"requesting", before:input.value, words:"" };
    session = note;
    feedback = "Allow microphone access to answer aloud.";
    timer.querySelector("span").textContent = "Starting microphone";
    timer.querySelector("time").textContent = "";
    update();
    try {
      if (canRecord) {
        const stream = await navigator.mediaDevices.getUserMedia({audio:true});
        if (session !== note) return release(stream);
        note.stream = stream;
        try { note.recording = record(stream); }
        catch { release(stream); note.stream = null; }
        if (note.recording) listening(note);
      }
      if (!Recognition) return recognitionEnded(note, errorMessage("unavailable"));
      const engine = new Recognition();
      note.engine = engine;
      engine.lang = navigator.languages?.find(lang => /^en(-|$)/i.test(lang)) || "en-US";
      engine.continuous = true;
      engine.interimResults = true;
      engine.onstart = () => listening(note);
      engine.onresult = event => {
        if (session !== note || note.ended || note.incomplete) return;
        const words = Array.from(event.results, result => result[0].transcript.trim()).filter(Boolean).join(" ");
        if (!words) return;
        transcript(note, words);
        if (input.value.length >= maxLength) stop();
      };
      engine.onerror = event => recognitionEnded(note, errorMessage(event.error));
      engine.onend = () => recognitionEnded(note);
      if (note.stream) engine.start(note.stream.getAudioTracks()[0]);
      else engine.start();
    } catch (error) {
      recognitionEnded(note, errorMessage(error.name));
    }
  }

  retry.addEventListener("click", () => {
    const note=session;
    if (note?.retry && note.phase === "review") localTranscript(note).catch(error=>recover(note,error));
  });
  mic.addEventListener("click", () => session ? stop() : start());
  discard.addEventListener("click", () => { cancel(); input.focus(); });
  input.addEventListener("input", () => { if (enabled) update(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", leave);

  function leave() {
    cancel();
    for (const player of sent) removeAudio(player);
    sent.clear();
  }

  return {
    leave, stop, cancel,
    get busy() { return !!session && session.phase !== "review"; },
    setEnabled(value) {
      enabled = value;
      if (!enabled) cancel();
      else update();
    },
    // Called only by an explicit answer submission. The player is never part of the stored message.
    attachTo(bubble) {
      if (session?.phase !== "review") return;
      if (session.audio) {
        session.audio.pause();
        session.audio.currentTime = 0;
        bubble.append(session.audio);
        sent.add(session.audio);
      }
      session = null;
      feedback = "";
      update();
    }
  };
}
