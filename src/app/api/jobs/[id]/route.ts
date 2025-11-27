import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/job-repository";
import { getSignedUrl, getFileNameFromGcsUrl } from "@/lib/storage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const job = await getJob(id);

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    let gridImageSignedUrl: string | null = null;
    let finalImageSignedUrl: string | null = null;

    if (job.gridImageUrl) {
      const fileName = getFileNameFromGcsUrl(job.gridImageUrl);
      gridImageSignedUrl = await getSignedUrl(fileName);
    }

    if (job.finalImageUrl) {
      const fileName = getFileNameFromGcsUrl(job.finalImageUrl);
      finalImageSignedUrl = await getSignedUrl(fileName);
    }

    return NextResponse.json({
      id: job.id,
      status: job.status,
      prompt: job.prompt,
      gridImageUrl: gridImageSignedUrl,
      selectedQuadrant: job.selectedQuadrant,
      finalImageUrl: finalImageSignedUrl,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Failed to get job:", error);
    return NextResponse.json({ error: "Failed to get job" }, { status: 500 });
  }
}
