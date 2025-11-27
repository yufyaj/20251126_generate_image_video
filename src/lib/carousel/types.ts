// カルーセル広告生成用の型定義

// 人物画像の設定
export interface PersonImageConfig {
  personImage?: string;  // 人物画像（base64）- top/finalスライドで共通使用
}

// 入力データの型
export interface CarouselInput {
  businessType: string; // 業種（例：美容クリニック）
  customerInfo: {
    concerns: string[]; // 顧客の悩み（As-Is）
    idealState: string[]; // 理想の姿（To-Be）
    pastFailures?: string[]; // 他院での不満
    insightStory?: string; // 認知→来店インサイトストーリー
  };
  productInfo: {
    serviceName: string; // サービス名
    features: string[]; // 特徴
    credibility: string[]; // 信頼性の根拠
  };
  differentiators: string[]; // 競合差別化ポイント
  storeInfo: {
    storeName: string; // 店舗名
    location?: string; // 所在地
    phone?: string; // 電話番号
    hours?: string; // 営業時間
    instagramHandle?: string; // Instagramアカウント
  };
  keywords?: string[]; // 検索キーワード
  personImages?: PersonImageConfig; // 人物画像の設定
}

// top（1枚目）スライドのコンテンツ
export interface TopSlideContent {
  type: "top";
  order: number;
  regionTag: string;           // 地域タグ（例：「千葉・東金」）
  categoryTag: string;         // カテゴリタグ（例：「女性のための育毛特化サロン」）
  greeting: string;            // 挨拶（例：「はじめまして Alii Luanaです」）
  mainHeadline: string;        // メイン見出し（例：「40・50代女性の分け目・薄毛の悩みを根本から解決する育毛特化サロン」）
  storeName: string;           // 下部の店舗名（例：「毛密サロン Alii Luana」）
}

// second（2〜3枚目）スライドのコンテンツ
export interface SecondSlideContent {
  type: "second";
  order: number;
  title: string;               // タイトル（例：「こんにちは！Alii Luana MOUMITUサロンです」）
  missionText: string;         // ミッション文・手書き風テキスト
  messageBox: string;          // メッセージボックス内のテキスト
}

// final（最終）スライドのコンテンツ
export interface FinalSlideContent {
  type: "final";
  order: number;
  topTitle: string;            // 上部タイトル（例：「Alii Luanaで自信の持てる美しい髪を手に入れる体験を」）
  offerText: string;           // オファー（例：「＼今だけの初回体験をご用意／」）
  benefitText: string;         // ベネフィット（例：「鏡を見るたびに笑顔になれる体験をあなたに」）
  proposalText: string;        // 提案文（例：「あなただけのヘアプランをご提案します」）
  ctaText: string;             // CTA（例：「詳細・ご予約はホームページから」）
  actionGuide: string;         // アクション誘導（例：「プロフィールのリンクをタップ」）
}

// AIが生成するスライドコンテンツ（共用体型）
export type CarouselSlide = TopSlideContent | SecondSlideContent | FinalSlideContent;

// AIが生成するコンテンツ全体
export interface CarouselContent {
  slides: CarouselSlide[];
}

// 生成された画像情報
export interface GeneratedImage {
  slideType: "top" | "second" | "final";
  order: number;
  imageUrl: string;
}

// ジョブ状態
export type CarouselJobStatus =
  | "GENERATING_CONTENT"
  | "GENERATING_IMAGES"
  | "COMPLETED"
  | "FAILED";

// カルーセルジョブ
export interface CarouselJob {
  id: string;
  status: CarouselJobStatus;
  input: CarouselInput;
  content: CarouselContent | null;
  generatedImages: GeneratedImage[];
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// APIリクエスト・レスポンス用
export interface CreateCarouselJobRequest {
  input: CarouselInput;
}

export interface CarouselJobResponse {
  id: string;
  status: CarouselJobStatus;
  input: CarouselInput;
  content: CarouselContent | null;
  generatedImages: (GeneratedImage & { signedUrl?: string })[];
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

// テンプレート設定
export interface TemplateConfig {
  id: string;
  name: string;
  type: "top" | "second" | "final";
  imagePath: string;
}

// テンプレートセット
export interface TemplateSet {
  id: string;
  name: string;
  businessType: string;
  templates: TemplateConfig[];
}
