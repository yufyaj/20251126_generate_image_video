import { getFirebaseAdmin } from "../firebase-admin";
import {
  CarouselJob,
  CarouselJobStatus,
  CarouselInput,
  CarouselContent,
  GeneratedImage,
} from "./types";
import { v4 as uuidv4 } from "uuid";

const COLLECTION_NAME = "carousel_jobs";

/**
 * 新しいカルーセルジョブを作成
 * 注意: personImagesはbase64データのためFirestoreには保存しない
 */
export async function createCarouselJob(
  input: CarouselInput
): Promise<CarouselJob> {
  const { db } = getFirebaseAdmin();
  const id = uuidv4();
  const now = new Date();

  // Firestoreに保存する際はpersonImagesを除外
  const inputForStorage = { ...input };
  delete inputForStorage.personImages;

  const job: CarouselJob = {
    id,
    status: "GENERATING_CONTENT",
    input: inputForStorage,
    content: null,
    generatedImages: [],
    errorMessage: null,
    createdAt: now,
    updatedAt: now,
  };

  await db
    .collection(COLLECTION_NAME)
    .doc(id)
    .set({
      ...job,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });

  return job;
}

/**
 * カルーセルジョブを取得
 */
export async function getCarouselJob(id: string): Promise<CarouselJob | null> {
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
  } as CarouselJob;
}

/**
 * カルーセルジョブのステータスを更新
 */
export async function updateCarouselJobStatus(
  id: string,
  status: CarouselJobStatus,
  updates: Partial<CarouselJob> = {}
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

/**
 * 生成されたコンテンツを更新
 */
export async function updateCarouselJobContent(
  id: string,
  content: CarouselContent
): Promise<void> {
  await updateCarouselJobStatus(id, "GENERATING_IMAGES", { content });
}

/**
 * 生成された画像URLを更新
 */
export async function updateCarouselJobImages(
  id: string,
  generatedImages: GeneratedImage[]
): Promise<void> {
  const { db } = getFirebaseAdmin();
  const now = new Date();

  await db.collection(COLLECTION_NAME).doc(id).update({
    generatedImages,
    updatedAt: now.toISOString(),
  });
}

/**
 * カルーセルジョブを完了状態にする
 */
export async function completeCarouselJob(
  id: string,
  generatedImages: GeneratedImage[]
): Promise<void> {
  await updateCarouselJobStatus(id, "COMPLETED", { generatedImages });
}

/**
 * カルーセルジョブを失敗状態にする
 */
export async function failCarouselJob(
  id: string,
  errorMessage: string
): Promise<void> {
  await updateCarouselJobStatus(id, "FAILED", { errorMessage });
}
