# 要件定義書：画像生成・選定システム (Grid Generation Model)

## 1. プロジェクト概要
### 1.1. 目的
ユーザーのプロンプトに基づき、**「4つのバリエーションを含む1枚の画像（2x2グリッド）」**を生成する。
ユーザーはその中から好みの構図（1区画）を選択し、それを元に最終的な高解像度画像を生成する。これにより、試行錯誤のコストを抑えつつ、確実な成果物を得る。

### 1.2. ターゲット
社内または特定関係者（Basic認証利用者）

## 2. システム構成案
### 2.1. アーキテクチャ
*   **Web App:** Next.js + Cloud Run
*   **Database:** Firestore (ジョブ管理)
*   **Storage:** Cloud Storage (GCS)
*   **Infrastructure:** Terraform

### 2.2. 利用AIモデル
*   **画像生成:** **NanoBananaPro** (Gemini 3 Pro Image)
*   **活用テクニック:**
    *   **Prompt Engineering:** プロンプトに「2x2 grid, split into 4 panels, variations」等の指示を自動付与し、1枚絵の中に4パターンを描画させる。
    *   **Image-to-Image (本番生成時):** 選ばれた区画をクロップ（切り出し）し、それを参照画像として入力することで、構図を維持したまま高画質化する。

## 3. 機能要件

### 3.1. 画面機能 (UI)

**① 生成設定画面**
*   **プロンプト入力:** テキストエリア
*   **「ラフ作成」ボタン:** 4分割画像の生成を開始する。

**② 候補選択画面 (Grid Selection)**
*   **グリッド表示:** 生成された「1枚の画像」を表示する。
*   **領域選択:** 画像上に見えない4つのクリック領域（左上、右上、左下、右下）を配置する。
    *   ユーザーが任意の区画をクリックすると、その部分が太枠で囲まれる。
*   **「これを正式生成」ボタン:** 選択した区画を元に、高解像度化ジョブを開始する。

**③ 完了画面 (Result)**
*   正式生成された「1枚の高解像度画像」を表示・ダウンロード可能にする。

### 3.2. バックエンド処理フロー

1.  **Draft Phase (4分割生成)**
    *   ユーザーのプロンプトに**「4分割グリッド表示 (split into 4 panels, 2x2 grid)」**の指示を追加し、APIをコール。
    *   生成された「4分割の1枚絵」をGCSに保存。
2.  **Processing Phase (切り出し)**
    *   ユーザーが選択した領域（例：左上）に基づき、バックエンド側で画像処理（クロップ）を行い、該当部分だけを切り出した一時画像を生成する。
3.  **Finalize Phase (本番生成)**
    *   **Input:** 切り出した画像 + 元のプロンプト
    *   **Process:** Image-to-Image（またはUpscale）機能を利用し、構図を維持したまま高解像度な1枚絵として再生成する。
    *   **Output:** 最終成果物を保存し、ステータスを完了にする。

### 3.3. セキュリティ
*   **Basic認証:** Next.js Middlewareにて実装。

## 4. データモデル (Firestore)

**Collection: `jobs`**
```json
{
  "id": "uuid",
  "status": "WAITING_FOR_SELECTION",
  "prompt": "...",
  "gridImageUrl": "gs://.../grid_image.png", // 4分割された元の絵
  "selectedQuadrant": null, // "TOP_LEFT", "TOP_RIGHT", "BOTTOM_LEFT", "BOTTOM_RIGHT"
  "finalImageUrl": "gs://.../final_image.png", // 完成品
  "createdAt": "timestamp"
}
```

## 5. 非機能要件・実装指示

*   **プロンプト制御:** ユーザーが「グリッド」と書かなくても、システム側で強制的にグリッド生成のプロンプトを追加してAPIに投げるロジックを実装すること。
*   **画像処理:** `sharp` (Node.jsライブラリ) 等を使用し、選択された1/4エリアを正確に切り出す処理を実装すること。
*   **IaC:** Firestore, GCS, Cloud Runの構成をTerraformで管理する。