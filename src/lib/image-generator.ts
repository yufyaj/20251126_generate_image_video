import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// グリッド生成用のプロンプト拡張
function createGridPrompt(userPrompt: string): string {
  return `Create a 2x2 grid image with 4 variations of the following concept. Each quadrant should show a different interpretation or variation while maintaining the core idea. Split into 4 equal panels arranged in a grid layout.

User's concept: ${userPrompt}

Requirements:
- 2x2 grid layout with clear separation between panels
- Each panel shows a unique variation
- Consistent style across all 4 panels
- High quality, detailed artwork`;
}

// グリッド画像を生成
export async function generateGridImage(prompt: string): Promise<Buffer> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp", // 画像生成対応モデル
  });

  const gridPrompt = createGridPrompt(prompt);

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: gridPrompt }],
      },
    ],
    generationConfig: {
      // 画像生成の設定
      responseModalities: ["image", "text"],
    } as never, // Gemini 2.0の新機能のため型を回避
  });

  const response = result.response;
  const parts = response.candidates?.[0]?.content?.parts || [];

  for (const part of parts) {
    // 型を適切に処理
    const partData = part as { inlineData?: { mimeType: string; data: string } };
    if (partData.inlineData?.mimeType?.startsWith("image/")) {
      const base64Data = partData.inlineData.data;
      return Buffer.from(base64Data, "base64");
    }
  }

  throw new Error("No image generated in response");
}

// 選択された画像を高解像度で再生成
export async function generateFinalImage(
  croppedImageBase64: string,
  originalPrompt: string
): Promise<Buffer> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp",
  });

  const enhancePrompt = `Based on this reference image, create a high-quality, detailed version of the same scene. Maintain the exact composition and style, but enhance the details and resolution.

Original concept: ${originalPrompt}

Requirements:
- Keep the same composition as the reference
- Enhance details and quality
- Single image output (not a grid)
- High resolution artwork`;

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: "image/png",
              data: croppedImageBase64,
            },
          },
          { text: enhancePrompt },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["image", "text"],
    } as never,
  });

  const response = result.response;
  const parts = response.candidates?.[0]?.content?.parts || [];

  for (const part of parts) {
    const partData = part as { inlineData?: { mimeType: string; data: string } };
    if (partData.inlineData?.mimeType?.startsWith("image/")) {
      const base64Data = partData.inlineData.data;
      return Buffer.from(base64Data, "base64");
    }
  }

  throw new Error("No image generated in response");
}
