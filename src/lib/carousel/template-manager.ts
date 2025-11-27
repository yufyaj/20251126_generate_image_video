import { TemplateConfig, TemplateSet } from "./types";
import path from "path";
import fs from "fs/promises";

// テンプレートセットのレジストリ
const TEMPLATE_SETS: Record<string, TemplateSet> = {
  beauty_clinic_v1: {
    id: "beauty_clinic_v1",
    name: "美容クリニック向けテンプレート v1",
    businessType: "美容クリニック",
    templates: [
      {
        id: "bc_top_v1",
        name: "Beauty Clinic Top V1",
        type: "top",
        imagePath: "templates/beauty-clinic/top.png",
      },
      {
        id: "bc_second_v1",
        name: "Beauty Clinic Second V1",
        type: "second",
        imagePath: "templates/beauty-clinic/second.png",
      },
      {
        id: "bc_final_v1",
        name: "Beauty Clinic Final V1",
        type: "final",
        imagePath: "templates/beauty-clinic/final.png",
      },
    ],
  },
};

/**
 * テンプレート管理クラス
 */
export class TemplateManager {
  private templateSetId: string;
  private templateSet: TemplateSet;

  constructor(templateSetId: string = "beauty_clinic_v1") {
    this.templateSetId = templateSetId;
    const set = TEMPLATE_SETS[templateSetId];
    if (!set) {
      throw new Error(`Template set not found: ${templateSetId}`);
    }
    this.templateSet = set;
  }

  /**
   * テンプレートセットを取得
   */
  getTemplateSet(): TemplateSet {
    return this.templateSet;
  }

  /**
   * テンプレート一覧を取得
   */
  getTemplates(): TemplateConfig[] {
    return this.templateSet.templates;
  }

  /**
   * タイプ別にテンプレートを取得
   */
  getTemplateByType(type: "top" | "second" | "final"): TemplateConfig | undefined {
    return this.templateSet.templates.find((t) => t.type === type);
  }

  /**
   * テンプレート画像をBufferとして読み込み
   */
  async getTemplateImageBuffer(type: "top" | "second" | "final"): Promise<Buffer> {
    const template = this.getTemplateByType(type);
    if (!template) {
      throw new Error(`Template not found for type: ${type}`);
    }

    const absolutePath = path.join(process.cwd(), "public", template.imagePath);

    try {
      return await fs.readFile(absolutePath);
    } catch (error) {
      throw new Error(
        `Failed to read template image: ${absolutePath} - ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * テンプレート画像をBase64として取得
   */
  async getTemplateImageBase64(type: "top" | "second" | "final"): Promise<string> {
    const buffer = await this.getTemplateImageBuffer(type);
    return buffer.toString("base64");
  }

  /**
   * 利用可能なテンプレートセット一覧を取得
   */
  static listAvailableTemplateSets(): string[] {
    return Object.keys(TEMPLATE_SETS);
  }

  /**
   * 業種からテンプレートセットIDを取得
   */
  static getTemplateSetIdByBusinessType(businessType: string): string {
    // 業種名でマッチするテンプレートセットを検索
    for (const [id, set] of Object.entries(TEMPLATE_SETS)) {
      if (
        set.businessType.toLowerCase() === businessType.toLowerCase() ||
        set.businessType.includes(businessType) ||
        businessType.includes(set.businessType)
      ) {
        return id;
      }
    }
    // デフォルトは美容クリニック
    return "beauty_clinic_v1";
  }

  /**
   * 新しいテンプレートセットを登録（将来の拡張用）
   */
  static registerTemplateSet(templateSet: TemplateSet): void {
    TEMPLATE_SETS[templateSet.id] = templateSet;
  }
}
