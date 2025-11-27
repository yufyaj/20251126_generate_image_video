import { getFirebaseAdmin } from "./firebase-admin";
import { Job, JobStatus, Quadrant } from "./types";
import { v4 as uuidv4 } from "uuid";

const COLLECTION_NAME = "jobs";

export async function createJob(prompt: string): Promise<Job> {
  const { db } = getFirebaseAdmin();
  const id = uuidv4();
  const now = new Date();

  const job: Job = {
    id,
    status: "GENERATING_GRID",
    prompt,
    gridImageUrl: null,
    selectedQuadrant: null,
    croppedImageUrl: null,
    finalImageUrl: null,
    errorMessage: null,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(COLLECTION_NAME).doc(id).set({
    ...job,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  });

  return job;
}

export async function getJob(id: string): Promise<Job | null> {
  const { db } = getFirebaseAdmin();
  const doc = await db.collection(COLLECTION_NAME).doc(id).get();

  if (!doc.exists) {
    return null;
  }

  const data = doc.data()!;
  return {
    ...data,
    id: doc.id,
    createdAt: new Date(data.createdAt),
    updatedAt: new Date(data.updatedAt),
  } as Job;
}

export async function updateJobStatus(
  id: string,
  status: JobStatus,
  updates: Partial<Job> = {}
): Promise<void> {
  const { db } = getFirebaseAdmin();
  const now = new Date();

  await db
    .collection(COLLECTION_NAME)
    .doc(id)
    .update({
      status,
      ...updates,
      updatedAt: now.toISOString(),
    });
}

export async function updateJobGridImage(
  id: string,
  gridImageUrl: string
): Promise<void> {
  await updateJobStatus(id, "WAITING_FOR_SELECTION", { gridImageUrl });
}

export async function selectQuadrant(
  id: string,
  quadrant: Quadrant
): Promise<void> {
  await updateJobStatus(id, "PROCESSING", { selectedQuadrant: quadrant });
}

export async function updateCroppedImage(
  id: string,
  croppedImageUrl: string
): Promise<void> {
  const { db } = getFirebaseAdmin();
  const now = new Date();

  await db.collection(COLLECTION_NAME).doc(id).update({
    croppedImageUrl,
    status: "FINALIZING",
    updatedAt: now.toISOString(),
  });
}

export async function completeJob(
  id: string,
  finalImageUrl: string
): Promise<void> {
  await updateJobStatus(id, "COMPLETED", { finalImageUrl });
}

export async function failJob(id: string, errorMessage: string): Promise<void> {
  await updateJobStatus(id, "FAILED", { errorMessage });
}
