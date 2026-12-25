// The offline recognizer runs in a browser worker. No recordings are accepted by the server.
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const runtime = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/";
const model = "https://huggingface.co/Xenova/whisper-tiny.en/resolve/79fb389fc764e7c395bd330e9531d9d32ada7049/";
const root = fileURLToPath(new URL("../state/speech/v1/", import.meta.url));
const files = new Map([
  ["ort-wasm-simd-threaded.jsep.mjs", "08fb86ec433c78bfb032c5d84a68b8e8e5a8d81268fa39e24314179a5767a5b9"],
  ["ort-wasm-simd-threaded.jsep.wasm", "c46655e8a94afc45338d4cb2b840475f88e5012d524509916e505079c00bfa39"],
  ["transformers.min.js", "aa5002b70e789798da263f5f99c62bd3e8fcd0c119258a493c40c180648365fa"],
  ["whisper-tiny.en/config.json", "37a1073be00d19118c06557896c7c148598f4d8277edc0f5bc07c9f5554839f1"],
  ["whisper-tiny.en/generation_config.json", "132c95ba9db45f4498f2eab3fea7c1d6a174005010f8f6b7d20cfd5e9795996b"],
  ["whisper-tiny.en/preprocessor_config.json", "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d"],
  ["whisper-tiny.en/tokenizer.json", "c6ee8f089220a5b1188f6426456772572671c6141ae007eecb83c6a8349f5deb"],
  ["whisper-tiny.en/tokenizer_config.json", "e082c1ad251541bf277967a703252cddd4bb37a71a43737e03d050c22ec08238"],
  ["whisper-tiny.en/onnx/decoder_model_merged_quantized.onnx", "dbb2e063b7fbc41d9803b9698f93ecb035c50cbb3fb87b56cb131e4a5eb99059"],
  ["whisper-tiny.en/onnx/encoder_model_quantized.onnx", "8cc3c6f8563d1b3fbd2c5af9f64c2bed8b020bc593c402d1ef53b9f08fbf1b90"],
]);

// Only these pinned assets can be served. Keep test clips and other runtime state private.
export function voiceAsset(name: string): string | null {
  return files.has(name) ? resolve(root, name) : null;
}

async function install() {
  const digest = (data: Buffer) => createHash("sha256").update(data).digest("hex");
  for (const [name, expected] of files) {
    const file = resolve(root, name);
    const existing = await readFile(file).catch(() => null);
    if (existing && digest(existing) === expected) continue;
    const url = name.startsWith("whisper-tiny.en/") ? model + name.slice("whisper-tiny.en/".length) : runtime + name;
    console.log("Downloading", name);
    const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
    if (!response.ok) throw new Error(`Failed to fetch ${name} (HTTP ${response.status})`);
    const data = Buffer.from(await response.arrayBuffer());
    if (digest(data) !== expected) throw new Error("Unexpected contents for " + name);
    await mkdir(dirname(file), { recursive:true });
    const temp = file + "." + process.pid + ".part";
    await writeFile(temp, data);
    await rename(temp, file);
  }
  console.log("Verified the browser speech runtime and Whisper Tiny English model.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await install();
