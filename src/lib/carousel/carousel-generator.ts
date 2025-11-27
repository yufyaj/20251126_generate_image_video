import { GoogleGenerativeAI } from "@google/generative-ai";
import sharp from "sharp";
import {
  CarouselContent,
  CarouselSlide,
  TopSlideContent,
  SecondSlideContent,
  FinalSlideContent,
  PersonImageConfig,
} from "./types";
import { TemplateManager } from "./template-manager";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * 人物画像差し替え設定
 */
interface PersonImageOptions {
  personImages?: PersonImageConfig;
}

/**
 * スライド用の画像編集プロンプトを構築
 * テンプレート画像のテキスト部分を書き換え、必要に応じて人物も差し替える
 */
function buildImagePrompt(slide: CarouselSlide, hasPersonImage: boolean): string {
  switch (slide.type) {
    case "top": {
      const topSlide = slide as TopSlideContent;
      const personInstruction = hasPersonImage
        ? `- 画像内の人物を、2つ目に添付した人物画像の人物に差し替えてください。服装は白衣のままで、顔と髪型を新しい人物に変更してください。`
        : `- 人物の顔や服装は絶対に変更しない`;

      return `この画像を編集してください。画像内のテキスト部分を以下の内容に書き換えてください。

## 書き換えるテキスト
- 左上の角丸タグ内（ピンク背景）: 「${topSlide.regionTag}」
- タグの右横のカテゴリテキスト: 「${topSlide.categoryTag}」
- 人物の左側の挨拶文（赤い手書き風フォント）: 「${topSlide.greeting}」
- 下部の白い帯内のメイン見出し（黒い大きな文字）: 「${topSlide.mainHeadline}」
- 最下部のピンク帯内の店舗名: 「${topSlide.storeName}」

## 人物について
${personInstruction}

## 重要な指示
- レイアウト、デザイン、色、背景などの視覚的要素は維持
- 日本語テキストを正確に表示
- 元のフォントサイズ、色、スタイルをできるだけ維持`;
    }

    case "second": {
      const secondSlide = slide as SecondSlideContent;
      return `この画像を編集してください。画像内のテキスト部分のみを以下の内容に書き換えてください。レイアウト、デザイン、色、背景などの視覚的要素は一切変更しないでください。

## 書き換えるテキスト
- 上部のピンク帯内のタイトル（白文字）: 「${secondSlide.title}」
- 中央の手書き風テキスト（赤い文字）: 「${secondSlide.missionText}」
- 下部の角丸メッセージボックス内のテキスト: 「${secondSlide.messageBox}」

## 重要な指示
- テキストのみを変更し、他の全ての要素（レイアウト、色、装飾）はそのまま維持
- 日本語テキストを正確に表示
- 手書き風フォントの雰囲気を維持
- 右下の「swipe」表示はそのまま維持`;
    }

    case "final": {
      const finalSlide = slide as FinalSlideContent;
      const personInstruction = hasPersonImage
        ? `- 右下の円形人物画像を、2つ目に添付した人物画像の人物に差し替えてください。円形のフレームと位置は維持してください。`
        : `- 人物の顔や服装は絶対に変更しない`;

      return `この画像を編集してください。画像内のテキスト部分を以下の内容に書き換えてください。

## 書き換えるテキスト
- 最上部のタイトル（赤い手書き風フォント）: 「${finalSlide.topTitle}」
- オファー文（「＼」「／」で囲まれた部分）: 「${finalSlide.offerText}」
- ベネフィット文（赤い文字）: 「${finalSlide.benefitText}」
- 提案文（黒い文字）: 「${finalSlide.proposalText}」
- 右側のCTAテキスト（赤い手書き風）: 「${finalSlide.ctaText}」
- 誘導テキスト（「プロフィールのリンクを...」の部分）: 「${finalSlide.actionGuide}」

## 人物について
${personInstruction}

## 重要な指示
- レイアウト、デザイン、色、スマホ画面のモックアップは維持
- 日本語テキストを正確に表示
- スマートフォン内のプロフィール画面は変更しない`;
    }
  }
}

/**
 * 単一スライドの画像を編集
 */
async function generateSlideImage(
  slide: CarouselSlide,
  templateManager: TemplateManager,
  options?: PersonImageOptions
): Promise<Buffer> {
  const model = genAI.getGenerativeModel({
    model: "gemini-3-pro-image-preview", // Nano Banana Pro
  });

  // テンプレート画像を取得
  const templateBuffer = await templateManager.getTemplateImageBuffer(slide.type);
  const templateBase64 = templateBuffer.toString("base64");

  // 元のテンプレート画像のサイズを取得
  const templateMetadata = await sharp(templateBuffer).metadata();
  const originalWidth = templateMetadata.width || 749;
  const originalHeight = templateMetadata.height || 941;

  // スライドタイプに応じた人物画像を取得（top/finalで共通の画像を使用）
  let personImageBase64: string | undefined;
  if ((slide.type === "top" || slide.type === "final") && options?.personImages?.personImage) {
    personImageBase64 = options.personImages.personImage;
  }

  const hasPersonImage = !!personImageBase64;
  const prompt = buildImagePrompt(slide, hasPersonImage);

  // リクエストのパーツを構築
  const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [
    {
      inlineData: {
        mimeType: "image/png",
        data: templateBase64,
      },
    },
  ];

  // 人物画像がある場合は追加
  if (personImageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: personImageBase64,
      },
    });
  }

  parts.push({ text: prompt });

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts,
      },
    ],
    generationConfig: {
      responseModalities: ["image", "text"],
    } as never,
  });

  const response = result.response;
  const responseParts = response.candidates?.[0]?.content?.parts || [];

  for (const part of responseParts) {
    const partData = part as { inlineData?: { mimeType: string; data: string } };
    if (partData.inlineData?.mimeType?.startsWith("image/")) {
      const generatedBuffer = Buffer.from(partData.inlineData.data, "base64");

      // 生成された画像を元のテンプレートサイズにリサイズ
      const resizedBuffer = await sharp(generatedBuffer)
        .resize(originalWidth, originalHeight, {
          fit: "fill", // アスペクト比を無視して正確にリサイズ
        })
        .png()
        .toBuffer();

      return resizedBuffer;
    }
  }

  throw new Error(`Failed to generate image for slide: ${slide.type} (order: ${slide.order})`);
}

/**
 * 生成された画像データ（Bufferを含む）
 */
export interface GeneratedImageWithBuffer {
  slideType: "top" | "second" | "final";
  order: number;
  buffer: Buffer;
}

/**
 * カルーセル広告の全画像を生成
 */
export async function generateCarouselImages(
  content: CarouselContent,
  businessType: string,
  personImages?: PersonImageConfig
): Promise<GeneratedImageWithBuffer[]> {
  // 業種に応じたテンプレートセットを選択
  const templateSetId = TemplateManager.getTemplateSetIdByBusinessType(businessType);
  const templateManager = new TemplateManager(templateSetId);

  const options: PersonImageOptions = { personImages };

  // 全スライドを並列で生成
  const results = await Promise.all(
    content.slides.map(async (slide) => {
      const buffer = await generateSlideImage(slide, templateManager, options);
      return {
        slideType: slide.type,
        order: slide.order,
        buffer,
      };
    })
  );

  // order順にソート
  return results.sort((a, b) => a.order - b.order);
}
