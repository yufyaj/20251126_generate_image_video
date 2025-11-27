import { NextRequest, NextResponse } from "next/server";
import { getCarouselJob } from "@/lib/carousel/job-repository";
import { getSignedUrl, getFileNameFromGcsUrl } from "@/lib/storage";
import { CarouselJobResponse } from "@/lib/carousel/types";

/**
 * カルーセルジョブの状態を取得
 * GET /api/carousel/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const job = await getCarouselJob(id);

    if (!job) {
      return NextResponse.json(
        { error: "ジョブが見つかりません" },
        { status: 404 }
      );
    }

    // 署名付きURLを生成
    const imagesWithSignedUrls = await Promise.all(
      job.generatedImages.map(async (img) => ({
        ...img,
        signedUrl: img.imageUrl
          ? await getSignedUrl(getFileNameFromGcsUrl(img.imageUrl))
          : undefined,
      }))
    );

    const response: CarouselJobResponse = {
      id: job.id,
      status: job.status,
      input: job.input,
      content: job.content,
      generatedImages: imagesWithSignedUrls,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Failed to get carousel job:", error);
    return NextResponse.json(
      { error: "ジョブの取得に失敗しました" },
      { status: 500 }
    );
  }
}
