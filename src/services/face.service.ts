import { loadImage } from "canvas";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { getFaceApi, loadModels } from "@/services/faceLoader";

type FaceDescriptorResult = {
  descriptor: number[];
  detectionScore: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

type FaceDistanceSample = {
  subjectId: string;
  descriptor: unknown;
};

type SubjectDistanceStat = {
  subjectId: string;
  bestDistance: number;
  avgTopKDistance: number;
  centroidDistance: number;
  closeHits: number;
  compositeDistance: number;
};

function normalizeDescriptor(input: unknown): number[] {
  if (Array.isArray(input) && input.every((item) => typeof item === "number")) {
    return input;
  }
  return [];
}

export function euclideanDistance(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) {
    return Number.POSITIVE_INFINITY;
  }
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

function average(values: number[]): number {
  if (!values.length) {
    return Number.POSITIVE_INFINITY;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function centroid(descriptors: number[][]): number[] {
  if (!descriptors.length) {
    return [];
  }
  const size = descriptors[0].length;
  const out = new Array<number>(size).fill(0);
  for (const descriptor of descriptors) {
    for (let i = 0; i < size; i += 1) {
      out[i] += descriptor[i];
    }
  }
  for (let i = 0; i < size; i += 1) {
    out[i] /= descriptors.length;
  }
  return out;
}

function intersectionOverUnion(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
): number {
  const ax2 = a.x + a.width;
  const ay2 = a.y + a.height;
  const bx2 = b.x + b.width;
  const by2 = b.y + b.height;

  const interX1 = Math.max(a.x, b.x);
  const interY1 = Math.max(a.y, b.y);
  const interX2 = Math.min(ax2, bx2);
  const interY2 = Math.min(ay2, by2);
  const interW = Math.max(0, interX2 - interX1);
  const interH = Math.max(0, interY2 - interY1);
  const intersection = interW * interH;

  const areaA = a.width * a.height;
  const areaB = b.width * b.height;
  const union = areaA + areaB - intersection;
  if (union <= 0) {
    return 0;
  }
  return intersection / union;
}

function buildSubjectDistanceStats(descriptor: number[], faces: FaceDistanceSample[]): SubjectDistanceStat[] {
  const bySubject = new Map<string, number[][]>();

  for (const face of faces) {
    const currentDescriptor = normalizeDescriptor(face.descriptor);
    if (!currentDescriptor.length) {
      continue;
    }
    const list = bySubject.get(face.subjectId) ?? [];
    list.push(currentDescriptor);
    bySubject.set(face.subjectId, list);
  }

  const stats: SubjectDistanceStat[] = [];
  for (const [subjectId, descriptorList] of bySubject) {
    const distances = descriptorList
      .map((candidate) => euclideanDistance(descriptor, candidate))
      .filter((distance) => Number.isFinite(distance));

    if (!distances.length) {
      continue;
    }

    const sorted = distances.sort((a, b) => a - b);
    const bestDistance = sorted[0];
    const topK = sorted.slice(0, 3);
    const avgTopKDistance = average(topK);
    const subjectCentroid = centroid(descriptorList);
    const centroidDistance = euclideanDistance(descriptor, subjectCentroid);
    const closeHits = sorted.filter((distance) => distance < env.FACE_SEARCH_THRESHOLD).length;
    const compositeDistance = bestDistance * 0.6 + avgTopKDistance * 0.25 + centroidDistance * 0.15;
    stats.push({
      subjectId,
      bestDistance,
      avgTopKDistance,
      centroidDistance,
      closeHits,
      compositeDistance,
    });
  }

  return stats.sort((a, b) => a.compositeDistance - b.compositeDistance);
}

function pickBestSubjectForCluster(stats: SubjectDistanceStat[]): { subjectId: string; distance: number } | null {
  if (!stats.length) {
    return null;
  }
  const best = stats[0];
  const second = stats[1];

  const isAboveThreshold = best.compositeDistance >= env.FACE_CLUSTER_THRESHOLD;
  const isAmbiguous =
    second !== undefined && second.compositeDistance - best.compositeDistance < env.FACE_MAX_SCORE_GAP_FROM_BEST / 2;

  if (isAboveThreshold || isAmbiguous) {
    return null;
  }

  return {
    subjectId: best.subjectId,
    distance: best.compositeDistance,
  };
}

function pickBestSubjectForSearch(stats: SubjectDistanceStat[]): { subjectId: string; distance: number } | null {
  if (!stats.length) {
    return null;
  }
  const best = stats[0];
  const second = stats[1];

  const hardReject = best.compositeDistance >= env.FACE_SEARCH_THRESHOLD;
  if (hardReject) {
    return null;
  }

  const isClearlyBest =
    second === undefined || second.compositeDistance - best.compositeDistance >= env.FACE_MAX_SCORE_GAP_FROM_BEST;

  const hasEvidence = best.closeHits >= 2 || best.bestDistance < env.FACE_CLUSTER_THRESHOLD - 0.05;

  if (!isClearlyBest && !hasEvidence) {
    return null;
  }

  if (!hasEvidence && best.compositeDistance > env.FACE_CLUSTER_THRESHOLD + 0.03) {
    return null;
  }

  return {
    subjectId: best.subjectId,
    distance: best.compositeDistance,
  };
}

async function getLargestFaceDescriptor(imageBuffer: Buffer): Promise<number[]> {
  const all = await getAllFaceDescriptors(imageBuffer);
  if (!all.length) {
    throw new Error("No face detected in selfie");
  }

  const best = all.sort((a, b) => {
    const scoreA = a.boundingBox.width * a.boundingBox.height * Math.max(a.detectionScore, 0.01);
    const scoreB = b.boundingBox.width * b.boundingBox.height * Math.max(b.detectionScore, 0.01);
    return scoreB - scoreA;
  })[0];
  return best.descriptor;
}

export async function getAllFaceDescriptors(imageBuffer: Buffer): Promise<FaceDescriptorResult[]> {
  await loadModels();
  const faceapi = await getFaceApi();

  const img = await loadImage(imageBuffer);
  const tinyDetections = await faceapi
    .detectAllFaces(
      img as unknown as Parameters<typeof faceapi.detectAllFaces>[0],
      new faceapi.TinyFaceDetectorOptions({
        inputSize: 512,
        scoreThreshold: Math.max(0.2, env.FACE_MIN_DETECTION_CONFIDENCE - 0.1),
      }),
    )
    .withFaceLandmarks()
    .withFaceDescriptors();

  const ssdDetections = await faceapi
    .detectAllFaces(
      img as unknown as Parameters<typeof faceapi.detectAllFaces>[0],
      new faceapi.SsdMobilenetv1Options({
        minConfidence: env.FACE_MIN_DETECTION_CONFIDENCE,
      }),
    )
    .withFaceLandmarks()
    .withFaceDescriptors();

  const merged = [...tinyDetections, ...ssdDetections].sort(
    (a, b) =>
      b.detection.score - a.detection.score ||
      b.detection.box.width * b.detection.box.height - a.detection.box.width * a.detection.box.height,
  );

  const deduped = merged.filter((candidate, index, array) => {
    for (let i = 0; i < index; i += 1) {
      const prev = array[i];
      if (intersectionOverUnion(candidate.detection.box, prev.detection.box) > 0.45) {
        return false;
      }
    }
    return true;
  });

  return deduped
    .map((face) => ({
      descriptor: Array.from(face.descriptor),
      detectionScore: face.detection.score,
      boundingBox: {
        x: face.detection.box.x,
        y: face.detection.box.y,
        width: face.detection.box.width,
        height: face.detection.box.height,
      },
    }))
    .filter((face) => face.boundingBox.width >= env.FACE_MIN_SIZE_PX && face.boundingBox.height >= env.FACE_MIN_SIZE_PX);
}

export async function findOrCreateSubject(eventId: string, descriptor: number[]): Promise<string> {
  const faces = await prisma.face.findMany({
    where: { eventId },
    select: {
      subjectId: true,
      descriptor: true,
    },
  });
  const stats = buildSubjectDistanceStats(descriptor, faces);
  const best = pickBestSubjectForCluster(stats);
  if (best) {
    return best.subjectId;
  }

  const subject = await prisma.subject.create({
    data: {
      id: uuidv4(),
      eventId,
    },
  });
  return subject.id;
}

async function registerDetectedFaces(input: {
  eventId: string;
  imageId: string;
  imageBuffer: Buffer;
}): Promise<{ facesDetected: number; assignedSubjects: string[] }> {
  const descriptors = await getAllFaceDescriptors(input.imageBuffer);
  if (!descriptors.length) {
    return { facesDetected: 0, assignedSubjects: [] };
  }

  const assignedSubjects: string[] = [];

  for (const item of descriptors) {
    const subjectId = await findOrCreateSubject(input.eventId, item.descriptor);
    assignedSubjects.push(subjectId);

    await prisma.face.create({
      data: {
        eventId: input.eventId,
        subjectId,
        imageId: input.imageId,
        descriptor: item.descriptor,
        boundingBox: item.boundingBox,
      },
    });
  }

  return {
    facesDetected: descriptors.length,
    assignedSubjects,
  };
}

export async function searchBySelfie(eventId: string, imageBuffer: Buffer): Promise<{
  found: boolean;
  subjectId?: string;
  imageUrls?: string[];
  distance?: number;
}> {
  const selfieDescriptor = await getLargestFaceDescriptor(imageBuffer);

  const faces = await prisma.face.findMany({
    where: { eventId },
    select: {
      subjectId: true,
      descriptor: true,
    },
  });

  if (!faces.length) {
    return { found: false };
  }
  const stats = buildSubjectDistanceStats(selfieDescriptor, faces);
  const best = pickBestSubjectForSearch(stats);
  if (!best) {
    return { found: false };
  }

  const subjectFaces = await prisma.face.findMany({
    where: {
      eventId,
      subjectId: best.subjectId,
    },
    select: {
      image: {
        select: {
          url: true,
        },
      },
    },
    distinct: ["imageId"],
  });

  const imageUrls = subjectFaces.map((item) => item.image.url);
  return {
    found: true,
    subjectId: best.subjectId,
    imageUrls,
    distance: best.distance,
  };
}

export const faceService = {
  loadModels,
  getAllFaceDescriptors,
  euclideanDistance,
  findOrCreateSubject,
  searchBySelfie,
  registerDetectedFaces,
};

export const faceServiceExamples = {
  loadModels: () => faceService.loadModels(),
  getAllFaceDescriptors: (buffer: Buffer) => faceService.getAllFaceDescriptors(buffer),
  euclideanDistance: () => faceService.euclideanDistance([0, 1], [1, 0]),
  findOrCreateSubject: (eventId: string, descriptor: number[]) =>
    faceService.findOrCreateSubject(eventId, descriptor),
  searchBySelfie: (eventId: string, buffer: Buffer) => faceService.searchBySelfie(eventId, buffer),
};
