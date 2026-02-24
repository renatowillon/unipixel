import path from "node:path";
import { existsSync } from "node:fs";
import { Canvas, Image, ImageData, createCanvas, loadImage } from "canvas";
import { env } from "@/lib/env";

export interface FaceProvider {
  extractQueryEmbedding(image: Buffer): Promise<number[]>;
  extractPhotoEmbeddings(image: Buffer): Promise<Array<{ embedding: number[]; detectionScore: number }>>;
}

let initialized = false;
let faceapi: typeof import("@vladmandic/face-api") | null = null;

const REQUIRED_MANIFESTS = [
  "tiny_face_detector_model-weights_manifest.json",
  "face_landmark_68_model-weights_manifest.json",
  "face_recognition_model-weights_manifest.json",
];

async function getFaceApi() {
  if (faceapi) {
    return faceapi;
  }

  const mod = await import("@vladmandic/face-api/dist/face-api.node-wasm.js");
  faceapi = mod as unknown as typeof import("@vladmandic/face-api");
  return faceapi;
}

function hasRequiredModels(dir: string): boolean {
  return REQUIRED_MANIFESTS.every((file) => existsSync(path.join(dir, file)));
}

async function ensureBackend(api: Awaited<ReturnType<typeof getFaceApi>>) {
  const tf = api.tf as unknown as {
    setBackend: (name: string) => Promise<boolean>;
    ready: () => Promise<void>;
  };

  try {
    await tf.setBackend("wasm");
    await tf.ready();
    return;
  } catch {
    await tf.setBackend("cpu");
    await tf.ready();
  }
}

async function tryLoadFromDir(api: Awaited<ReturnType<typeof getFaceApi>>, dir: string) {
  await Promise.all([
    api.nets.tinyFaceDetector.loadFromDisk(dir),
    api.nets.ssdMobilenetv1.loadFromDisk(dir),
    api.nets.faceLandmark68Net.loadFromDisk(dir),
    api.nets.faceRecognitionNet.loadFromDisk(dir),
  ]);
}

function l2Normalize(vector: number[]): number[] {
  const norm = Math.sqrt(vector.reduce((acc, value) => acc + value * value, 0));
  if (!norm) {
    return vector;
  }
  return vector.map((value) => value / norm);
}

function meanVectors(vectors: number[][]): number[] {
  const length = vectors[0]?.length ?? 0;
  if (!length) {
    return [];
  }

  const out = new Array<number>(length).fill(0);
  for (const vector of vectors) {
    for (let i = 0; i < length; i += 1) {
      out[i] += vector[i];
    }
  }

  return out.map((value) => value / vectors.length);
}

async function detectDescriptor(
  api: Awaited<ReturnType<typeof getFaceApi>>,
  input: Parameters<typeof api.detectSingleFace>[0],
): Promise<Float32Array | null> {
  const tiny = await api
    .detectSingleFace(
      input,
      new api.TinyFaceDetectorOptions({
        inputSize: 512,
        scoreThreshold: 0.35,
      }),
    )
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (tiny?.descriptor) {
    return tiny.descriptor;
  }

  const ssd = await api
    .detectSingleFace(input, new api.SsdMobilenetv1Options({ minConfidence: 0.3 }))
    .withFaceLandmarks()
    .withFaceDescriptor();

  return ssd?.descriptor ?? null;
}

async function detectAllDescriptors(
  api: Awaited<ReturnType<typeof getFaceApi>>,
  input: Parameters<typeof api.detectAllFaces>[0],
): Promise<Array<{ descriptor: Float32Array; score: number }>> {
  const tiny = await api
    .detectAllFaces(
      input,
      new api.TinyFaceDetectorOptions({
        inputSize: 512,
        scoreThreshold: 0.25,
      }),
    )
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (tiny.length > 0) {
    return tiny.map((item) => ({
      descriptor: item.descriptor,
      score: item.detection.score,
    }));
  }

  const ssd = await api
    .detectAllFaces(input, new api.SsdMobilenetv1Options({ minConfidence: 0.2 }))
    .withFaceLandmarks()
    .withFaceDescriptors();

  return ssd.map((item) => ({
    descriptor: item.descriptor,
    score: item.detection.score,
  }));
}

async function buildMirroredImageBuffer(imageBuffer: Buffer): Promise<Buffer> {
  const image = await loadImage(imageBuffer);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext("2d");

  ctx.translate(image.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(image, 0, 0, image.width, image.height);

  return canvas.toBuffer("image/jpeg");
}

async function initializeModels() {
  if (initialized) {
    return;
  }

  const api = await getFaceApi();
  await ensureBackend(api);

  api.env.monkeyPatch({ Canvas, Image, ImageData } as unknown as Parameters<typeof api.env.monkeyPatch>[0]);

  const localPath = path.join(process.cwd(), "models", "face-api");
  const packagePath = path.join(process.cwd(), "node_modules", "@vladmandic", "face-api", "model");
  const candidates = [localPath, packagePath].filter(hasRequiredModels);

  if (!candidates.length) {
    throw new Error(
      "Face models not found. Add models to models/face-api or run npm install to use package models.",
    );
  }

  const errors: string[] = [];
  let loaded = false;

  for (const dir of candidates) {
    try {
      await tryLoadFromDir(api, dir);
      loaded = true;
      break;
    } catch (error) {
      errors.push(`${dir}: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }

  if (!loaded) {
    throw new Error(
      `Face models are unreadable in all candidate paths. Remove broken local models and retry. Details: ${errors.join(" | ")}`,
    );
  }

  initialized = true;
}

class LocalFaceApiProvider implements FaceProvider {
  async extractQueryEmbedding(image: Buffer): Promise<number[]> {
    if (!image.length) {
      throw new Error("Image payload is empty");
    }

    await initializeModels();
    const api = await getFaceApi();
    const loaded = await loadImage(image);

    const baseDescriptor = await detectDescriptor(
      api,
      loaded as unknown as Parameters<typeof api.detectSingleFace>[0],
    );

    if (!baseDescriptor) {
      throw new Error("No face detected in image");
    }

    const descriptors: number[][] = [l2Normalize(Array.from(baseDescriptor))];

    try {
      const mirroredBuffer = await buildMirroredImageBuffer(image);
      const mirroredImage = await loadImage(mirroredBuffer);
      const mirroredDescriptor = await detectDescriptor(
        api,
        mirroredImage as unknown as Parameters<typeof api.detectSingleFace>[0],
      );
      if (mirroredDescriptor) {
        descriptors.push(l2Normalize(Array.from(mirroredDescriptor)));
      }
    } catch {
      // ignore mirror failures; base descriptor is already available
    }

    return l2Normalize(meanVectors(descriptors));
  }

  async extractPhotoEmbeddings(
    image: Buffer,
  ): Promise<Array<{ embedding: number[]; detectionScore: number }>> {
    if (!image.length) {
      throw new Error("Image payload is empty");
    }

    await initializeModels();
    const api = await getFaceApi();
    const loaded = await loadImage(image);
    const faces = await detectAllDescriptors(
      api,
      loaded as unknown as Parameters<typeof api.detectAllFaces>[0],
    );

    if (!faces.length) {
      throw new Error("No face detected in image");
    }

    return faces
      .map((item) => ({
        embedding: l2Normalize(Array.from(item.descriptor)),
        detectionScore: item.score,
      }))
      .sort((a, b) => b.detectionScore - a.detectionScore);
  }
}

type CompreFaceResult = {
  box?: {
    x_min?: number;
    y_min?: number;
    x_max?: number;
    y_max?: number;
    probability?: number;
  };
  embedding?: number[];
};

class CompreFaceProvider implements FaceProvider {
  private endpoint(): string {
    const base = env.COMPREFACE_URL as string;
    const url = new URL("/api/v1/detection/detect", base);
    url.searchParams.set("face_plugins", "calculator");
    url.searchParams.set("limit", "0");
    url.searchParams.set("det_prob_threshold", String(env.COMPREFACE_DET_PROB_THRESHOLD));
    url.searchParams.set("status", "false");
    return url.toString();
  }

  private async detect(image: Buffer): Promise<CompreFaceResult[]> {
    const form = new FormData();
    const bytes = new Uint8Array(image.buffer, image.byteOffset, image.byteLength);
    form.append("file", new Blob([bytes as unknown as BlobPart], { type: "image/jpeg" }), "face.jpg");
    let lastError: Error | null = null;
    const attempts = 2;
    let response: Response | null = null;

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), env.COMPREFACE_TIMEOUT_MS);

      try {
        response = await fetch(this.endpoint(), {
          method: "POST",
          headers: {
            "x-api-key": env.COMPREFACE_DETECTION_API_KEY as string,
          },
          body: form,
          signal: controller.signal,
        });
        break;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          lastError = new Error(
            `CompreFace timeout after ${env.COMPREFACE_TIMEOUT_MS}ms (attempt ${attempt}/${attempts})`,
          );
        } else {
          lastError = error instanceof Error ? error : new Error("CompreFace request failed");
        }

        if (attempt < attempts) {
          await new Promise((resolve) => setTimeout(resolve, 600));
        }
      } finally {
        clearTimeout(timeout);
      }
    }

    if (!response) {
      throw lastError ?? new Error("CompreFace request failed");
    }

    if (!response.ok) {
      const message = await response.text();
      throw new Error(`CompreFace request failed: ${response.status} ${message}`);
    }

    const payload = (await response.json()) as { result?: CompreFaceResult[] };
    return payload.result ?? [];
  }

  private boxArea(item: CompreFaceResult): number {
    const xMin = item.box?.x_min ?? 0;
    const yMin = item.box?.y_min ?? 0;
    const xMax = item.box?.x_max ?? 0;
    const yMax = item.box?.y_max ?? 0;
    return Math.max(0, xMax - xMin) * Math.max(0, yMax - yMin);
  }

  async extractQueryEmbedding(image: Buffer): Promise<number[]> {
    const faces = await this.detect(image);
    const candidates = faces.filter((face) => Array.isArray(face.embedding) && face.embedding.length > 0);

    if (!candidates.length) {
      throw new Error("No face detected in image");
    }

    const best = candidates.sort((a, b) => this.boxArea(b) - this.boxArea(a))[0];
    const embeddings: number[][] = [l2Normalize(best.embedding as number[])];

    try {
      const mirroredBuffer = await buildMirroredImageBuffer(image);
      const mirroredFaces = await this.detect(mirroredBuffer);
      const mirroredCandidates = mirroredFaces.filter(
        (face) => Array.isArray(face.embedding) && face.embedding.length > 0,
      );

      if (mirroredCandidates.length) {
        const mirroredBest = mirroredCandidates.sort((a, b) => this.boxArea(b) - this.boxArea(a))[0];
        embeddings.push(l2Normalize(mirroredBest.embedding as number[]));
      }
    } catch {
      // ignore mirror failures and keep base embedding
    }

    return l2Normalize(meanVectors(embeddings));
  }

  async extractPhotoEmbeddings(
    image: Buffer,
  ): Promise<Array<{ embedding: number[]; detectionScore: number }>> {
    const faces = await this.detect(image);
    const candidates = faces.filter((face) => Array.isArray(face.embedding) && face.embedding.length > 0);

    if (!candidates.length) {
      throw new Error("No face detected in image");
    }

    return candidates.map((face) => ({
      embedding: l2Normalize(face.embedding as number[]),
      detectionScore: face.box?.probability ?? 1,
    }));
  }
}

export const faceProvider: FaceProvider =
  env.FACE_ENGINE === "compreface" ? new CompreFaceProvider() : new LocalFaceApiProvider();
