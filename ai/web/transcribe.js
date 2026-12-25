// Decode the browser's actual recording (WebM, MP4, etc.) and resample it for Whisper.
export async function transcribeClip(blob, signal, onReady) {
  const decoder = new OfflineAudioContext(1, 1, 16000);
  const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
  signal.throwIfAborted();
  const samples = audio.getChannelData(0);
  // A silent track can otherwise produce made-up words.
  if (audio.duration < 0.3 || !samples.some(value => Math.abs(value) > 0.003)) return "";

  const worker = new Worker(new URL("./transcribe-worker.js", import.meta.url), {type:"module"});
  let timeout;
  let abort;
  try {
    return await new Promise((resolve, reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener("abort", abort, {once:true});
      timeout = setTimeout(() => reject(new Error("Speech processing timed out")), 120000);
      worker.onerror = () => reject(new Error("Could not load the speech worker"));
      worker.onmessage = ({data}) => {
        if (data.ready) return onReady();
        if (data.error) reject(new Error(data.error));
        else resolve(data.text);
      };
      worker.postMessage(samples, [samples.buffer]);
    });
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", abort);
    worker.terminate();
  }
}
