// Load only on demand. Speech stays in the browser and the worker is destroyed after each clip.
import { env, pipeline } from "/speech/v1/transformers.min.js";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = "/speech/v1/";
env.useBrowserCache = false; // The server already caches the pinned assets with immutable URLs.
env.backends.onnx.wasm.wasmPaths = new URL("/speech/v1/", location.origin).href;
env.backends.onnx.wasm.numThreads = 1;

self.onmessage = async ({ data }) => {
  try {
    const transcribe = await pipeline("automatic-speech-recognition", "whisper-tiny.en", {
      device:"wasm", dtype:"q8"
    });
    self.postMessage({ready:true});
    const result = await transcribe(data, {chunk_length_s:30, stride_length_s:5});
    self.postMessage({text:result.text.trim()});
  } catch (error) {
    self.postMessage({error:error.message});
  }
};
