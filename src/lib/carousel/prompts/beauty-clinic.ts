import { CarouselInput } from "../types";

/**
 * 美容クリニック向けのカルーセル広告コピー生成プロンプト
 */
export function getBeautyClinicPrompt(input: CarouselInput): string {
  const concerns = input.customerInfo.concerns.join("\n- ");
  const idealState = input.customerInfo.idealState.join("\n- ");
  const pastFailures = input.customerInfo.pastFailures?.join("\n- ") || "なし";
  const features = input.productInfo.features.join("\n- ");
  const credibility = input.productInfo.credibility.join("\n- ");
  const differentiators = input.differentiators.join("\n- ");

  return `あなたは美容クリニックのInstagramカルーセル広告のプロフェッショナルなコピーライターです。

以下の情報を基に、魅力的なカルーセル広告のコンテンツを生成してください。

## クリニック情報
- 店舗名: ${input.storeInfo.storeName}
- 所在地: ${input.storeInfo.location || "未設定"}
- 業種: ${input.businessType}
${input.storeInfo.instagramHandle ? `- Instagram: @${input.storeInfo.instagramHandle}` : ""}

## ターゲット顧客の悩み（As-Is）
- ${concerns}

## ターゲット顧客の理想の姿（To-Be）
- ${idealState}

## 他院での不満・失敗体験
- ${pastFailures}

## サービス情報
- サービス名: ${input.productInfo.serviceName}
- 特徴:
  - ${features}

## 信頼性の根拠
- ${credibility}

## 競合との差別化ポイント
- ${differentiators}

${input.customerInfo.insightStory ? `## 顧客インサイトストーリー\n${input.customerInfo.insightStory}` : ""}

## 出力形式
必ず以下のJSON形式で出力してください。マークダウンのコードブロック(\`\`\`)は使わないでください。

{
  "slides": [
    {
      "type": "top",
      "order": 1,
      "regionTag": "（地域名：10文字以内、例：「名古屋・新栄町」）",
      "categoryTag": "（カテゴリ：15文字以内、例：「医療脱毛専門クリニック」）",
      "greeting": "（挨拶文：20文字以内、例：「はじめまして ゼロマーククリニックです」）",
      "mainHeadline": "（メイン見出し：50文字以内、ターゲットの悩みに刺さるキャッチコピー）",
      "storeName": "（店舗名表示：20文字以内）"
    },
    {
      "type": "second",
      "order": 2,
      "title": "（タイトル：25文字以内、例：「こんにちは！〇〇クリニックです」）",
      "missionText": "（ミッション・理念：80文字以内、サロン/クリニックの想いや姿勢を伝える）",
      "messageBox": "（メッセージ：60文字以内、顧客への約束や使命感を伝える）"
    },
    {
      "type": "second",
      "order": 3,
      "title": "（タイトル：25文字以内）",
      "missionText": "（特徴・強み：80文字以内、サービスの特徴や差別化ポイント）",
      "messageBox": "（ベネフィット：60文字以内、顧客が得られる価値）"
    },
    {
      "type": "final",
      "order": 4,
      "topTitle": "（上部タイトル：40文字以内、例：「〇〇で理想の自分を手に入れる体験を」）",
      "offerText": "（オファー：20文字以内、例：「＼今だけの初回体験をご用意／」）",
      "benefitText": "（ベネフィット：30文字以内、例：「鏡を見るたびに笑顔になれる体験をあなたに」）",
      "proposalText": "（提案文：25文字以内、例：「あなただけのプランをご提案します」）",
      "ctaText": "（CTA：20文字以内、例：「詳細・ご予約はホームページから」）",
      "actionGuide": "（誘導：15文字以内、例：「プロフィールのリンクをタップ」）"
    }
  ]
}

## 構成ガイドライン

### top（1枚目）- 表紙
テンプレート画像には以下の要素があります：
- 上部に地域タグ（regionTag）とカテゴリタグ（categoryTag）
- 中央に挨拶文（greeting）
- 下部にメイン見出し（mainHeadline）と店舗名（storeName）

ターゲットの最大の悩みに刺さるキャッチコピーを作成してください。
「あなたもこう思っていませんか？」という共感を引き出すフレーズが効果的です。

### second（2〜3枚目）- 中間ページ
テンプレート画像には以下の要素があります：
- 上部にタイトル（title）
- 中央に手書き風のミッション文（missionText）
- 下部にメッセージボックス（messageBox）

悩みの深さや差別化ポイントの量に応じて2枚または3枚を生成してください：
- 2枚の場合：悩みへの共感 → 解決策・実績
- 3枚の場合：悩みへの共感 → 解決策 → 信頼性・実績

入力された情報が豊富な場合（悩みが3つ以上、差別化ポイントが3つ以上など）は3枚、
シンプルな場合は2枚にしてください。

### final（最終ページ）- CTA
テンプレート画像には以下の要素があります：
- 上部タイトル（topTitle）
- オファー文（offerText）
- ベネフィット文（benefitText）
- 提案文（proposalText）
- CTA（ctaText）
- アクション誘導（actionGuide）

明確なCall To Actionでプロフィールへの誘導を促してください。

## 重要な注意事項
- 日本語で自然な表現を使用してください
- 誇大広告や医療広告規制に抵触する表現は避けてください
- 「必ず治る」「絶対に効果がある」などの断定的な表現は使用しないでください
- 具体的な数値や実績は、提供された情報の範囲内で使用してください
`;
}
