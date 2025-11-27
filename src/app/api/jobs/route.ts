import { NextRequest, NextResponse } from "next/server";
import { createJob, updateJobGridImage, failJob } from "@/lib/job-repository";
import { generateGridImage } from "@/lib/image-generator";
import { uploadImage } from "@/lib/storage";
import { CreateJobRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: CreateJobRequest = await request.json();

    if (!body.prompt || typeof body.prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const job = await createJob(body.prompt);

    // 非同期でグリッド画像を生成
    (async () => {
      try {
        const imageBuffer = await generateGridImage(body.prompt);
        const fileName = `grids/${job.id}.png`;
        const gcsUrl = await uploadImage(imageBuffer, fileName);
        await updateJobGridImage(job.id, gcsUrl);
      } catch (error) {
        console.error("Failed to generate grid image:", error);
        await failJob(
          job.id,
          error instanceof Error ? error.message : "Unknown error"
        );
      }
    })();

    return NextResponse.json({
      id: job.id,
      status: job.status,
      prompt: job.prompt,
      gridImageUrl: job.gridImageUrl,
      selectedQuadrant: job.selectedQuadrant,
      finalImageUrl: job.finalImageUrl,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Failed to create job:", error);
    return NextResponse.json(
      { error: "Failed to create job" },
      { status: 500 }
    );
  }
}
