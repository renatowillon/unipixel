import path from "node:path";
import { existsSync } from "node:fs";
import { Canvas, Image, ImageData } from "canvas";

let modelsLoaded = false;
let loadingPromise: Promise<void> | null = null;
let faceapiModule: typeof import("@vladmandic/face-api") | null = null;

function resolveModelDir(): string {
  const local = path.join(process.cwd(), "models", "face-api");
  if (existsSync(local)) {
    return local;
  }
  return path.join(process.cwd(), "public", "models", "face-api");
}

export async function getFaceApi(): Promise<typeof import("@vladmandic/face-api")> {
  if (faceapiModule) {
    return faceapiModule;
  }

  const mod = await import("@vladmandic/face-api/dist/face-api.node-wasm.js");
  faceapiModule = mod as unknown as typeof import("@vladmandic/face-api");
  return faceapiModule;
}

async function ensureBackend(api: Awaited<ReturnType<typeof getFaceApi>>) {
  const tf = api.tf as unknown as {
    setBackend: (name: string) => Promise<boolean>;
    ready: () => Promise<void>;
  };

  await tf.setBackend("wasm");
  await tf.ready();
}

export async function loadModels(): Promise<void> {
  if (modelsLoaded) {
    return;
  }

  if (loadingPromise) {
    await loadingPromise;
    return;
  }

  loadingPromise = (async () => {
    const api = await getFaceApi();
    await ensureBackend(api);
    api.env.monkeyPatch({ Canvas, Image, ImageData } as unknown as Parameters<typeof api.env.monkeyPatch>[0]);

    const modelDir = resolveModelDir();
    await Promise.all([
      api.nets.ssdMobilenetv1.loadFromDisk(modelDir),
      api.nets.tinyFaceDetector.loadFromDisk(modelDir),
      api.nets.faceLandmark68Net.loadFromDisk(modelDir),
      api.nets.faceRecognitionNet.loadFromDisk(modelDir),
    ]);
    modelsLoaded = true;
  })();

  await loadingPromise;
}
