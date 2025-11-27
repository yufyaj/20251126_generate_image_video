"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";

type JobStatus =
  | "GENERATING_GRID"
  | "WAITING_FOR_SELECTION"
  | "PROCESSING"
  | "FINALIZING"
  | "COMPLETED"
  | "FAILED";

type Quadrant = "TOP_LEFT" | "TOP_RIGHT" | "BOTTOM_LEFT" | "BOTTOM_RIGHT";

interface Job {
  id: string;
  status: JobStatus;
  prompt: string;
  gridImageUrl: string | null;
  selectedQuadrant: Quadrant | null;
  finalImageUrl: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

const QUADRANT_LABELS: Record<Quadrant, string> = {
  TOP_LEFT: "左上",
  TOP_RIGHT: "右上",
  BOTTOM_LEFT: "左下",
  BOTTOM_RIGHT: "右下",
};

const STATUS_MESSAGES: Record<JobStatus, string> = {
  GENERATING_GRID: "グリッド画像を生成中...",
  WAITING_FOR_SELECTION: "お好みの構図を選択してください",
  PROCESSING: "選択した構図を処理中...",
  FINALIZING: "高解像度画像を生成中...",
  COMPLETED: "完成しました",
  FAILED: "エラーが発生しました",
};

export default function JobPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [selectedQuadrant, setSelectedQuadrant] = useState<Quadrant | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJob = useCallback(async () => {
    try {
      const response = await fetch(`/api/jobs/${params.id}`);
      if (!response.ok) {
        throw new Error("Job not found");
      }
      const data = await response.json();
      setJob(data);
    } catch {
      setError("ジョブの取得に失敗しました");
    }
  }, [params.id]);

  useEffect(() => {
    fetchJob();

    const interval = setInterval(() => {
      if (
        job?.status === "GENERATING_GRID" ||
        job?.status === "PROCESSING" ||
        job?.status === "FINALIZING"
      ) {
        fetchJob();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [fetchJob, job?.status]);

  const handleQuadrantSelect = (quadrant: Quadrant) => {
    if (job?.status !== "WAITING_FOR_SELECTION") return;
    setSelectedQuadrant(quadrant);
  };

  const handleSubmit = async () => {
    if (!selectedQuadrant || !job) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/jobs/${job.id}/select`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quadrant: selectedQuadrant }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to submit selection");
      }

      fetchJob();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = async () => {
    if (!job?.finalImageUrl) return;

    const link = document.createElement("a");
    link.href = job.finalImageUrl;
    link.download = `generated-image-${job.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (error && !job) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            トップに戻る
          </button>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.push("/")}
            className="mb-6 text-gray-400 hover:text-white flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            戻る
          </button>

          <div className="bg-gray-800/50 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold">
                {STATUS_MESSAGES[job.status]}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-sm ${
                  job.status === "COMPLETED"
                    ? "bg-green-600"
                    : job.status === "FAILED"
                      ? "bg-red-600"
                      : "bg-blue-600"
                }`}
              >
                {job.status}
              </span>
            </div>
            <p className="text-gray-400 text-sm">プロンプト: {job.prompt}</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
              {error}
            </div>
          )}

          {job.status === "GENERATING_GRID" && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
              <p className="text-gray-400">画像を生成中です...</p>
            </div>
          )}

          {(job.status === "WAITING_FOR_SELECTION" ||
            job.status === "PROCESSING" ||
            job.status === "FINALIZING") &&
            job.gridImageUrl && (
              <div className="space-y-6">
                <div className="relative">
                  <div className="relative aspect-square w-full max-w-2xl mx-auto">
                    <Image
                      src={job.gridImageUrl}
                      alt="Generated grid"
                      fill
                      className="object-contain rounded-lg"
                      unoptimized
                    />

                    {job.status === "WAITING_FOR_SELECTION" && (
                      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                        {(
                          [
                            "TOP_LEFT",
                            "TOP_RIGHT",
                            "BOTTOM_LEFT",
                            "BOTTOM_RIGHT",
                          ] as Quadrant[]
                        ).map((quadrant) => (
                          <button
                            key={quadrant}
                            onClick={() => handleQuadrantSelect(quadrant)}
                            className={`border-2 transition-all ${
                              selectedQuadrant === quadrant
                                ? "border-blue-500 bg-blue-500/20"
                                : "border-transparent hover:border-white/50 hover:bg-white/10"
                            }`}
                            aria-label={QUADRANT_LABELS[quadrant]}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {selectedQuadrant && job.status === "WAITING_FOR_SELECTION" && (
                    <div className="text-center mt-4">
                      <p className="text-gray-400 mb-2">
                        選択中: {QUADRANT_LABELS[selectedQuadrant]}
                      </p>
                    </div>
                  )}
                </div>

                {job.status === "WAITING_FOR_SELECTION" && (
                  <div className="flex justify-center">
                    <button
                      onClick={handleSubmit}
                      disabled={!selectedQuadrant || isSubmitting}
                      className="px-8 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
                    >
                      {isSubmitting ? "処理中..." : "これを正式生成"}
                    </button>
                  </div>
                )}

                {(job.status === "PROCESSING" ||
                  job.status === "FINALIZING") && (
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
                    <p className="text-gray-400">
                      {job.status === "PROCESSING"
                        ? "選択した構図を切り出し中..."
                        : "高解像度画像を生成中..."}
                    </p>
                  </div>
                )}
              </div>
            )}

          {job.status === "COMPLETED" && job.finalImageUrl && (
            <div className="space-y-6">
              <div className="relative aspect-square w-full max-w-2xl mx-auto">
                <Image
                  src={job.finalImageUrl}
                  alt="Final generated image"
                  fill
                  className="object-contain rounded-lg"
                  unoptimized
                />
              </div>

              <div className="flex justify-center gap-4">
                <button
                  onClick={handleDownload}
                  className="px-8 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  ダウンロード
                </button>
                <button
                  onClick={() => router.push("/")}
                  className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors"
                >
                  新しい画像を生成
                </button>
              </div>
            </div>
          )}

          {job.status === "FAILED" && (
            <div className="text-center py-12">
              <div className="text-red-400 mb-4">
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <p className="text-red-400 mb-2">エラーが発生しました</p>
              {job.errorMessage && (
                <p className="text-gray-500 text-sm mb-6">{job.errorMessage}</p>
              )}
              <button
                onClick={() => router.push("/")}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                やり直す
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
