import { NextRequest, NextResponse } from "next/server";
import {
  createCarouselJob,
  updateCarouselJobContent,
  completeCarouselJob,
  failCarouselJob,
} from "@/lib/carousel/job-repository";
import { generateCarouselContent } from "@/lib/carousel/content-generator";
import { generateCarouselImages } from "@/lib/carousel/carousel-generator";
import { uploadImage } from "@/lib/storage";
import { CarouselInput, GeneratedImage } from "@/lib/carousel/types";

/**
 * カルーセル広告生成ジョブを作成
 * POST /api/carousel
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input: CarouselInput = body.input || body;

    // 入力バリデーション
    if (!input.storeInfo?.storeName) {
      return NextResponse.json(
        { error: "店舗名は必須です" },
        { status: 400 }
      );
    }

    if (!input.businessType) {
      return NextResponse.json(
        { error: "業種は必須です" },
        { status: 400 }
      );
    }

    if (!input.productInfo?.serviceName) {
      return NextResponse.json(
        { error: "サービス名は必須です" },
        { status: 400 }
      );
    }

    // ジョブを作成
    const job = await createCarouselJob(input);

    // 非同期で処理を実行
    (async () => {
      try {
        console.log(`[Carousel Job ${job.id}] Starting content generation...`);

        // 1. 文章生成
        const content = await generateCarouselContent(input);
        console.log(
          `[Carousel Job ${job.id}] Content generated: ${content.slides.length} slides`
        );

        // 文章生成完了、画像生成開始
        await updateCarouselJobContent(job.id, content);

        // 2. 画像生成
        console.log(`[Carousel Job ${job.id}] Starting image generation...`);
        const imagesWithBuffers = await generateCarouselImages(
          content,
          input.businessType,
          input.personImages // 人物画像を渡す
        );
        console.log(
          `[Carousel Job ${job.id}] Generated ${imagesWithBuffers.length} images`
        );

        // 3. GCSにアップロード
        const generatedImages: GeneratedImage[] = [];
        for (const img of imagesWithBuffers) {
          const fileName = `carousel/${job.id}/${img.slideType}_${img.order}.png`;
          const gcsUrl = await uploadImage(img.buffer, fileName);
          generatedImages.push({
            slideType: img.slideType,
            order: img.order,
            imageUrl: gcsUrl,
          });
        }
        console.log(`[Carousel Job ${job.id}] Uploaded to GCS`);

        // 4. 完了
        await completeCarouselJob(job.id, generatedImages);
        console.log(`[Carousel Job ${job.id}] Completed successfully`);
      } catch (error) {
        console.error(`[Carousel Job ${job.id}] Failed:`, error);
        await failCarouselJob(
          job.id,
          error instanceof Error ? error.message : "Unknown error"
        );
      }
    })();

    // ジョブIDを即座に返却
    return NextResponse.json({
      id: job.id,
      status: job.status,
      message: "カルーセル生成を開始しました",
    });
  } catch (error) {
    console.error("Failed to create carousel job:", error);
    return NextResponse.json(
      { error: "カルーセルジョブの作成に失敗しました" },
      { status: 500 }
    );
  }
}
