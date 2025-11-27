"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  CarouselJobResponse,
  CarouselSlide,
  TopSlideContent,
  SecondSlideContent,
  FinalSlideContent,
} from "@/lib/carousel/types";

const STATUS_MESSAGES: Record<string, string> = {
  GENERATING_CONTENT: "広告文を生成中...",
  GENERATING_IMAGES: "画像を生成中...",
  COMPLETED: "完成しました",
  FAILED: "エラーが発生しました",
};

const SLIDE_TYPE_LABELS: Record<string, string> = {
  top: "トップ",
  second: "中間ページ",
  final: "最終ページ",
};

// スライドコンテンツ表示コンポーネント
function SlideContentDisplay({
  slide,
  index,
  currentSlide,
  goToSlide,
}: {
  slide: CarouselSlide;
  index: number;
  currentSlide: number;
  goToSlide: (index: number) => void;
}) {
  const renderContent = () => {
    switch (slide.type) {
      case "top": {
        const topSlide = slide as TopSlideContent;
        return (
          <>
            <div className="grid grid-cols-2 gap-2 text-sm mb-2">
              <div>
                <span className="text-gray-500">地域タグ:</span>
                <span className="ml-1 text-gray-800">{topSlide.regionTag}</span>
              </div>
              <div>
                <span className="text-gray-500">カテゴリ:</span>
                <span className="ml-1 text-gray-800">{topSlide.categoryTag}</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-gray-500">挨拶:</span> {topSlide.greeting}
            </p>
            <p className="font-semibold text-gray-800 mb-1">
              <span className="text-gray-500 font-normal text-sm">見出し:</span>{" "}
              {topSlide.mainHeadline}
            </p>
            <p className="text-sm text-gray-600">
              <span className="text-gray-500">店舗名:</span> {topSlide.storeName}
            </p>
          </>
        );
      }
      case "second": {
        const secondSlide = slide as SecondSlideContent;
        return (
          <>
            <p className="font-semibold text-gray-800 mb-1">
              <span className="text-gray-500 font-normal text-sm">タイトル:</span>{" "}
              {secondSlide.title}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-gray-500">ミッション:</span> {secondSlide.missionText}
            </p>
            <p className="text-sm text-gray-600">
              <span className="text-gray-500">メッセージ:</span> {secondSlide.messageBox}
            </p>
          </>
        );
      }
      case "final": {
        const finalSlide = slide as FinalSlideContent;
        return (
          <>
            <p className="font-semibold text-gray-800 mb-1">
              <span className="text-gray-500 font-normal text-sm">タイトル:</span>{" "}
              {finalSlide.topTitle}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-gray-500">オファー:</span> {finalSlide.offerText}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-gray-500">ベネフィット:</span> {finalSlide.benefitText}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-gray-500">提案:</span> {finalSlide.proposalText}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-gray-500">CTA:</span> {finalSlide.ctaText}
            </p>
            <p className="text-sm text-gray-600">
              <span className="text-gray-500">誘導:</span> {finalSlide.actionGuide}
            </p>
          </>
        );
      }
    }
  };

  return (
    <div
      className={`p-4 rounded-lg border transition-colors cursor-pointer ${
        index === currentSlide
          ? "bg-pink-100 border-pink-300"
          : "bg-pink-50 border-pink-100 hover:bg-pink-75"
      }`}
      onClick={() => goToSlide(index)}
      role="button"
      tabIndex={0}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2 py-1 bg-pink-200 text-pink-800 rounded text-xs font-medium">
          {slide.order}枚目 - {SLIDE_TYPE_LABELS[slide.type]}
        </span>
      </div>
      {renderContent()}
    </div>
  );
}

export default function CarouselJobPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<CarouselJobResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const fetchJob = useCallback(async () => {
    try {
      const response = await fetch(`/api/carousel/${params.id}`);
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
        job?.status === "GENERATING_CONTENT" ||
        job?.status === "GENERATING_IMAGES"
      ) {
        fetchJob();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [fetchJob, job?.status]);

  const handleDownloadImage = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Download failed:", err);
    }
  };

  const handleDownloadAll = async () => {
    if (!job?.generatedImages.length) return;

    setDownloadingAll(true);
    try {
      for (const img of job.generatedImages) {
        if (img.signedUrl) {
          await handleDownloadImage(
            img.signedUrl,
            `carousel_${job.id}_${img.slideType}_${img.order}.png`
          );
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    } finally {
      setDownloadingAll(false);
    }
  };

  // スワイプ処理
  const sortedImages = job?.generatedImages?.sort((a, b) => a.order - b.order) || [];
  const totalSlides = sortedImages.length;

  const goToSlide = (index: number) => {
    if (index >= 0 && index < totalSlides) {
      setCurrentSlide(index);
    }
  };

  const goToPrev = () => goToSlide(currentSlide - 1);
  const goToNext = () => goToSlide(currentSlide + 1);

  // タッチスワイプ対応
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
  };

  if (error && !job) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => router.push("/carousel")}
            className="px-6 py-2 bg-pink-600 hover:bg-pink-700 rounded-lg text-white"
          >
            入力画面に戻る
          </button>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-pink-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => router.push("/carousel")}
            className="mb-6 text-gray-600 hover:text-gray-800 flex items-center gap-2"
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
            入力画面に戻る
          </button>

          {/* ステータスヘッダー */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold text-gray-800">
                {STATUS_MESSAGES[job.status] || job.status}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-sm text-white ${
                  job.status === "COMPLETED"
                    ? "bg-green-600"
                    : job.status === "FAILED"
                      ? "bg-red-600"
                      : "bg-pink-600"
                }`}
              >
                {job.status}
              </span>
            </div>
            <p className="text-gray-600 text-sm">
              店舗: {job.input.storeInfo.storeName}
            </p>
            <p className="text-gray-500 text-sm">
              サービス: {job.input.productInfo.serviceName}
            </p>
          </div>

          {/* 生成中 */}
          {(job.status === "GENERATING_CONTENT" ||
            job.status === "GENERATING_IMAGES") && (
            <div className="bg-white rounded-lg shadow p-12">
              <div className="flex flex-col items-center justify-center">
                <div className="animate-spin h-12 w-12 border-4 border-pink-500 border-t-transparent rounded-full mb-4"></div>
                <p className="text-gray-600">
                  {job.status === "GENERATING_CONTENT"
                    ? "AIが広告文を考えています..."
                    : "画像を生成しています..."}
                </p>
                {job.status === "GENERATING_IMAGES" && job.content && (
                  <p className="text-gray-500 text-sm mt-2">
                    {job.content.slides.length}枚の画像を生成中
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 完了 - 横スワイプカルーセル */}
          {job.status === "COMPLETED" && sortedImages.length > 0 && (
            <div className="space-y-6">
              {/* 一括ダウンロードボタン */}
              <div className="flex justify-end">
                <button
                  onClick={handleDownloadAll}
                  disabled={downloadingAll}
                  className="px-6 py-2 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-400 rounded-lg text-white flex items-center gap-2"
                >
                  {downloadingAll ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      ダウンロード中...
                    </>
                  ) : (
                    <>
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
                      すべてダウンロード
                    </>
                  )}
                </button>
              </div>

              {/* 横スワイプカルーセル */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="relative">
                  {/* カルーセル本体 */}
                  <div
                    ref={carouselRef}
                    className="relative overflow-hidden"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                  >
                    <div
                      className="flex transition-transform duration-300 ease-in-out"
                      style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                    >
                      {sortedImages.map((img, index) => (
                        <div
                          key={index}
                          className="w-full flex-shrink-0 flex flex-col items-center px-4"
                        >
                          {/* 画像 */}
                          <div className="relative w-full max-w-md mx-auto" style={{ aspectRatio: "749/941" }}>
                            {img.signedUrl && (
                              <Image
                                src={img.signedUrl}
                                alt={`${SLIDE_TYPE_LABELS[img.slideType]} ${img.order}`}
                                fill
                                className="object-contain rounded-lg shadow-lg"
                                unoptimized
                              />
                            )}
                          </div>
                          {/* スライド情報 */}
                          <div className="mt-4 text-center">
                            <span className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-sm font-medium">
                              {img.order}枚目 - {SLIDE_TYPE_LABELS[img.slideType]}
                            </span>
                            <button
                              onClick={() =>
                                img.signedUrl &&
                                handleDownloadImage(
                                  img.signedUrl,
                                  `carousel_${job.id}_${img.slideType}_${img.order}.png`
                                )
                              }
                              className="ml-4 text-pink-600 hover:text-pink-700 inline-flex items-center gap-1"
                            >
                              <svg
                                className="w-4 h-4"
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
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 左右のナビゲーションボタン */}
                  {currentSlide > 0 && (
                    <button
                      onClick={goToPrev}
                      className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 bg-white shadow-lg rounded-full p-3 hover:bg-gray-100 transition-colors z-10"
                    >
                      <svg
                        className="w-6 h-6 text-gray-600"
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
                    </button>
                  )}
                  {currentSlide < totalSlides - 1 && (
                    <button
                      onClick={goToNext}
                      className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 bg-white shadow-lg rounded-full p-3 hover:bg-gray-100 transition-colors z-10"
                    >
                      <svg
                        className="w-6 h-6 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  )}
                </div>

                {/* ドットインジケーター */}
                <div className="flex justify-center gap-2 mt-6">
                  {sortedImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => goToSlide(index)}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        index === currentSlide
                          ? "bg-pink-600"
                          : "bg-gray-300 hover:bg-gray-400"
                      }`}
                    />
                  ))}
                </div>

                {/* スワイプヒント */}
                <p className="text-center text-gray-400 text-sm mt-4">
                  ← スワイプまたは矢印で切り替え →
                </p>
              </div>

              {/* 生成されたコピー */}
              {job.content && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
                    生成された広告文
                  </h2>
                  <div className="space-y-4">
                    {job.content.slides.map((slide, index) => (
                      <SlideContentDisplay
                        key={index}
                        slide={slide}
                        index={index}
                        currentSlide={currentSlide}
                        goToSlide={goToSlide}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* 新しいカルーセルを生成ボタン */}
              <div className="flex justify-center pt-6">
                <button
                  onClick={() => router.push("/carousel")}
                  className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium text-white transition-colors"
                >
                  新しいカルーセルを生成
                </button>
              </div>
            </div>
          )}

          {/* エラー */}
          {job.status === "FAILED" && (
            <div className="bg-white rounded-lg shadow p-12 text-center">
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
              <p className="text-red-600 mb-2">エラーが発生しました</p>
              {job.errorMessage && (
                <p className="text-gray-500 text-sm mb-6">{job.errorMessage}</p>
              )}
              <button
                onClick={() => router.push("/carousel")}
                className="px-6 py-2 bg-pink-600 hover:bg-pink-700 rounded-lg text-white"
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
