import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  CarouselInput,
  CarouselContent,
  TopSlideContent,
  SecondSlideContent,
  FinalSlideContent,
} from "./types";
import { getBeautyClinicPrompt } from "./prompts/beauty-clinic";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * 業種に応じたプロンプトテンプレートを取得
 */
function getPromptTemplate(
  businessType: string
): (input: CarouselInput) => string {
  // 将来的に他業種を追加する場合はここに分岐を追加
  switch (businessType.toLowerCase()) {
    case "美容クリニック":
    case "beauty_clinic":
    case "美容皮膚科":
    case "エステ":
    default:
      return getBeautyClinicPrompt;
  }
}

/**
 * カルーセル広告用のコンテンツ（文章）を生成
 */
export async function generateCarouselContent(
  input: CarouselInput
): Promise<CarouselContent> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp",
  });

  // 業種に応じたプロンプトを生成
  const promptTemplate = getPromptTemplate(input.businessType);
  const prompt = promptTemplate(input);

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  });

  const response = result.response;
  const text = response.text();

  // JSONをパース
  const content = parseContentResponse(text);

  // バリデーション
  validateCarouselContent(content);

  return content;
}

/**
 * AIレスポンスからJSONをパース
 */
function parseContentResponse(response: string): CarouselContent {
  // マークダウンのコードブロックを除去
  let jsonStr = response.trim();

  // ```json ... ``` または ``` ... ``` を除去
  if (jsonStr.startsWith("```")) {
    jsonStr = jsonStr.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
  }

  try {
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Failed to parse AI response:", response);
    throw new Error(
      `AIレスポンスのパースに失敗しました: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * カルーセルコンテンツのバリデーション
 */
function validateCarouselContent(content: CarouselContent): void {
  if (!content.slides || !Array.isArray(content.slides)) {
    throw new Error("slidesが配列ではありません");
  }

  if (content.slides.length < 4 || content.slides.length > 5) {
    throw new Error(
      `スライド数が不正です: ${content.slides.length}枚（4-5枚である必要があります）`
    );
  }

  // top, final は1枚ずつ必須
  const topSlides = content.slides.filter((s) => s.type === "top");
  const finalSlides = content.slides.filter((s) => s.type === "final");
  const secondSlides = content.slides.filter((s) => s.type === "second");

  if (topSlides.length !== 1) {
    throw new Error(`topスライドは1枚である必要があります（現在: ${topSlides.length}枚）`);
  }

  if (finalSlides.length !== 1) {
    throw new Error(`finalスライドは1枚である必要があります（現在: ${finalSlides.length}枚）`);
  }

  if (secondSlides.length < 2 || secondSlides.length > 3) {
    throw new Error(
      `secondスライドは2-3枚である必要があります（現在: ${secondSlides.length}枚）`
    );
  }

  // 各スライドの必須フィールドチェック
  for (const slide of content.slides) {
    if (!slide.type || !slide.order) {
      throw new Error(
        `スライドの必須フィールドが不足しています: ${JSON.stringify(slide)}`
      );
    }

    // タイプごとの必須フィールドチェック
    switch (slide.type) {
      case "top": {
        const topSlide = slide as TopSlideContent;
        if (
          !topSlide.regionTag ||
          !topSlide.categoryTag ||
          !topSlide.greeting ||
          !topSlide.mainHeadline ||
          !topSlide.storeName
        ) {
          throw new Error(
            `topスライドの必須フィールドが不足しています: ${JSON.stringify(slide)}`
          );
        }
        break;
      }
      case "second": {
        const secondSlide = slide as SecondSlideContent;
        if (
          !secondSlide.title ||
          !secondSlide.missionText ||
          !secondSlide.messageBox
        ) {
          throw new Error(
            `secondスライドの必須フィールドが不足しています: ${JSON.stringify(slide)}`
          );
        }
        break;
      }
      case "final": {
        const finalSlide = slide as FinalSlideContent;
        if (
          !finalSlide.topTitle ||
          !finalSlide.offerText ||
          !finalSlide.benefitText ||
          !finalSlide.proposalText ||
          !finalSlide.ctaText ||
          !finalSlide.actionGuide
        ) {
          throw new Error(
            `finalスライドの必須フィールドが不足しています: ${JSON.stringify(slide)}`
          );
        }
        break;
      }
    }
  }
}
