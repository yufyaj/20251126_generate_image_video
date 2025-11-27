import { NextRequest, NextResponse } from "next/server";
import {
  getJob,
  selectQuadrant,
  updateCroppedImage,
  completeJob,
  failJob,
} from "@/lib/job-repository";
import { downloadImage, uploadImage } from "@/lib/storage";
import { cropQuadrant } from "@/lib/image-processor";
import { generateFinalImage } from "@/lib/image-generator";
import { SelectQuadrantRequest, Quadrant } from "@/lib/types";

const VALID_QUADRANTS: Quadrant[] = [
  "TOP_LEFT",
  "TOP_RIGHT",
  "BOTTOM_LEFT",
  "BOTTOM_RIGHT",
];

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: SelectQuadrantRequest = await request.json();

    if (!body.quadrant || !VALID_QUADRANTS.includes(body.quadrant)) {
      return NextResponse.json(
        { error: "Valid quadrant is required (TOP_LEFT, TOP_RIGHT, BOTTOM_LEFT, BOTTOM_RIGHT)" },
        { status: 400 }
      );
    }

    const job = await getJob(id);

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.status !== "WAITING_FOR_SELECTION") {
      return NextResponse.json(
        { error: "Job is not in selection state" },
        { status: 400 }
      );
    }

    if (!job.gridImageUrl) {
      return NextResponse.json(
        { error: "Grid image not available" },
        { status: 400 }
      );
    }

    await selectQuadrant(id, body.quadrant);

    // 非同期で処理を実行
    (async () => {
      try {
        // 1. グリッド画像をダウンロード
        const gridImageBuffer = await downloadImage(job.gridImageUrl!);

        // 2. 選択された領域をクロップ
        const croppedBuffer = await cropQuadrant(gridImageBuffer, body.quadrant);
        const croppedFileName = `cropped/${id}.png`;
        const croppedGcsUrl = await uploadImage(croppedBuffer, croppedFileName);
        await updateCroppedImage(id, croppedGcsUrl);

        // 3. 高解像度画像を生成
        const croppedBase64 = croppedBuffer.toString("base64");
        const finalImageBuffer = await generateFinalImage(
          croppedBase64,
          job.prompt
        );
        const finalFileName = `final/${id}.png`;
        const finalGcsUrl = await uploadImage(finalImageBuffer, finalFileName);

        await completeJob(id, finalGcsUrl);
      } catch (error) {
        console.error("Failed to process selection:", error);
        await failJob(
          id,
          error instanceof Error ? error.message : "Unknown error"
        );
      }
    })();

    return NextResponse.json({
      message: "Selection received, processing started",
      jobId: id,
      selectedQuadrant: body.quadrant,
    });
  } catch (error) {
    console.error("Failed to process selection:", error);
    return NextResponse.json(
      { error: "Failed to process selection" },
      { status: 500 }
    );
  }
}
