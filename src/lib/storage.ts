import { Storage } from "@google-cloud/storage";

const storage = new Storage();
const bucketName = process.env.GCS_BUCKET || "image-generator-bucket";

export async function uploadImage(
  buffer: Buffer,
  fileName: string,
  contentType: string = "image/png"
): Promise<string> {
  const bucket = storage.bucket(bucketName);
  const file = bucket.file(fileName);

  await file.save(buffer, {
    metadata: {
      contentType,
    },
  });

  return `gs://${bucketName}/${fileName}`;
}

export async function getSignedUrl(
  fileName: string,
  expiresInMinutes: number = 60
): Promise<string> {
  const bucket = storage.bucket(bucketName);
  const file = bucket.file(fileName);

  const [url] = await file.getSignedUrl({
    action: "read",
    expires: Date.now() + expiresInMinutes * 60 * 1000,
  });

  return url;
}

export async function downloadImage(fileName: string): Promise<Buffer> {
  const bucket = storage.bucket(bucketName);
  // gs:// プレフィックスを除去
  const cleanFileName = fileName.replace(`gs://${bucketName}/`, "");
  const file = bucket.file(cleanFileName);

  const [contents] = await file.download();
  return contents;
}

export function getFileNameFromGcsUrl(gcsUrl: string): string {
  return gcsUrl.replace(`gs://${bucketName}/`, "");
}
