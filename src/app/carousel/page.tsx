"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { CarouselInput } from "@/lib/carousel/types";

// デフォルトの人物画像パス
const DEFAULT_PERSON_IMAGE = "/doctor.png";

export default function CarouselPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // 人物画像のプレビュー用
  const [personImagePreview, setPersonImagePreview] = useState<string | null>(null);
  const personImageInputRef = useRef<HTMLInputElement>(null);

  // フォームの状態（デフォルト値：ゼロマーク新栄町院のサンプルデータ）
  const [formData, setFormData] = useState<CarouselInput>({
    businessType: "美容クリニック",
    customerInfo: {
      concerns: [
        "お腹とか背中とか、お尻周りにできちゃって、夏とか肌を出すのが恥ずかしい",
        "ギラギラして見えるから、露出のある服が着れない",
        "急に太ったり痩せたりして、体に線が入っちゃった",
        "恋愛するのに自信が持てない、相手に見られたくない",
        "水着とか着る時に人の目が気になって楽しめない",
        "産後でただでさえ自信がないのに、お腹の線でさらに落ち込む",
        "温泉とかスパに行くのも躊躇しちゃう",
        "美容皮膚科に行っても全然薄くならなかった",
        "帝王切開の跡が何年経っても目立つ",
        "傷跡のせいで自分の体が好きになれない",
      ],
      idealState: [
        "堂々と水着を着てビーチで楽しみたい",
        "パートナーの前で自信を持って肌を見せたい",
        "好きな服を線を気にせず自由に着たい",
        "温泉やスパで人目を気にせずリラックスしたい",
        "子供とプールに行って一緒に遊びたい",
        "新しい恋愛に積極的になりたい",
        "鏡を見て自分の体を好きになりたい",
        "傷跡を気にせず好きな服を着たい",
        "自分の体を愛せるようになりたい",
      ],
      pastFailures: [
        "ダーマペンやっても全然効果がなかった",
        "レーザー治療高い割に変化が分からなかった",
        "効くか効かないか半々って言われて不安だった",
        "何回も通わされたけど結局変わらなかった",
        "クリームばっかり売られて根本解決にならなかった",
        "形成外科では『これ以上は無理』と言われた",
      ],
      insightStory:
        "20代後半の主婦。産後、お腹の妊娠線が気になり始め、夏が近づくにつれて焦りを感じる。美容皮膚科でダーマペンを試すも効果なし。SNSで偶然ゼロマークの症例写真を見て「これは今までと違うかも」と直感。医師と看護師が共同開発したという信頼性と、実際の改善例の多さに惹かれて予約を決意。",
    },
    productInfo: {
      serviceName: "ゼロマーク（妊娠線・肉割れ・傷跡治療）",
      features: [
        "医師と美容看護師がタッグを組んで開発した独自成分と技術",
        "独自の深度調整技術で表皮と真皮の境界部分に正確にアクセス",
        "アメリカの医薬品(FDA)申請中のレジストリル配合セラムを使用",
        "4つの相乗効果（傷の収縮、コラーゲン生成、表皮肥厚、メラニン生成）",
        "8〜9割という驚異的な改善率を実現",
        "認定技術者によるマンツーマン施術",
      ],
      credibility: [
        "京都大学医学部出身の女性医師が全面監修",
        "アメリカで医薬品申請中の医師監修独自成分を使用",
        "15年間看護師として携わった美容ナースが日本人の肌に合わせた技術を開発",
        "300名以上の症例実績で効果を実証",
        "改善率86%以上という具体的な数値で実績を提示",
      ],
    },
    differentiators: [
      "体の線を消す専門クリニックとして妊娠線・肉割れ・手術痕・傷跡に完全特化",
      "独自の深度調整技術で基底膜への精密なアプローチを実現",
      "表面的に隠すのではなく線の構造自体を改善",
      "FDA申請という医薬品並みの厳格な基準をクリアしつつある成分を使用",
      "従来の50%から86%以上まで改善率を飛躍的に向上",
    ],
    storeInfo: {
      storeName: "加藤テスト店舗",
      location: "大阪府大阪市東淀川区",
      phone: "090-1122-3344",
      hours: "診療時間 10:00〜17:30（平日不定休）",
      instagramHandle: "",
    },
    keywords: [
      "妊娠線",
      "肉割れ",
      "美容クリニック",
      "治療",
      "産後",
      "美容皮膚科",
    ],
  });

  // 初期化時にデフォルト画像を読み込む
  useEffect(() => {
    if (isInitialized) return;

    const loadDefaultImage = async () => {
      try {
        const response = await fetch(DEFAULT_PERSON_IMAGE);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          const base64Data = base64.split(",")[1];
          setPersonImagePreview(base64);
          setFormData((prev) => ({
            ...prev,
            personImages: {
              personImage: base64Data,
            },
          }));
          setIsInitialized(true);
        };
        reader.readAsDataURL(blob);
      } catch (err) {
        console.error("Failed to load default image:", err);
        setIsInitialized(true);
      }
    };

    loadDefaultImage();
  }, [isInitialized]);

  // 配列フィールドの追加
  const addArrayItem = (
    field: "concerns" | "idealState" | "pastFailures" | "features" | "credibility" | "differentiators" | "keywords"
  ) => {
    if (field === "concerns" || field === "idealState" || field === "pastFailures") {
      setFormData((prev) => ({
        ...prev,
        customerInfo: {
          ...prev.customerInfo,
          [field]: [...(prev.customerInfo[field] || []), ""],
        },
      }));
    } else if (field === "features" || field === "credibility") {
      setFormData((prev) => ({
        ...prev,
        productInfo: {
          ...prev.productInfo,
          [field]: [...prev.productInfo[field], ""],
        },
      }));
    } else if (field === "differentiators") {
      setFormData((prev) => ({
        ...prev,
        differentiators: [...prev.differentiators, ""],
      }));
    } else if (field === "keywords") {
      setFormData((prev) => ({
        ...prev,
        keywords: [...(prev.keywords || []), ""],
      }));
    }
  };

  // 配列フィールドの更新
  const updateArrayItem = (
    field: "concerns" | "idealState" | "pastFailures" | "features" | "credibility" | "differentiators" | "keywords",
    index: number,
    value: string
  ) => {
    if (field === "concerns" || field === "idealState" || field === "pastFailures") {
      setFormData((prev) => ({
        ...prev,
        customerInfo: {
          ...prev.customerInfo,
          [field]: (prev.customerInfo[field] || []).map((item, i) =>
            i === index ? value : item
          ),
        },
      }));
    } else if (field === "features" || field === "credibility") {
      setFormData((prev) => ({
        ...prev,
        productInfo: {
          ...prev.productInfo,
          [field]: prev.productInfo[field].map((item, i) =>
            i === index ? value : item
          ),
        },
      }));
    } else if (field === "differentiators") {
      setFormData((prev) => ({
        ...prev,
        differentiators: prev.differentiators.map((item, i) =>
          i === index ? value : item
        ),
      }));
    } else if (field === "keywords") {
      setFormData((prev) => ({
        ...prev,
        keywords: (prev.keywords || []).map((item, i) =>
          i === index ? value : item
        ),
      }));
    }
  };

  // 配列フィールドの削除
  const removeArrayItem = (
    field: "concerns" | "idealState" | "pastFailures" | "features" | "credibility" | "differentiators" | "keywords",
    index: number
  ) => {
    if (field === "concerns" || field === "idealState" || field === "pastFailures") {
      setFormData((prev) => ({
        ...prev,
        customerInfo: {
          ...prev.customerInfo,
          [field]: (prev.customerInfo[field] || []).filter((_, i) => i !== index),
        },
      }));
    } else if (field === "features" || field === "credibility") {
      setFormData((prev) => ({
        ...prev,
        productInfo: {
          ...prev.productInfo,
          [field]: prev.productInfo[field].filter((_, i) => i !== index),
        },
      }));
    } else if (field === "differentiators") {
      setFormData((prev) => ({
        ...prev,
        differentiators: prev.differentiators.filter((_, i) => i !== index),
      }));
    } else if (field === "keywords") {
      setFormData((prev) => ({
        ...prev,
        keywords: (prev.keywords || []).filter((_, i) => i !== index),
      }));
    }
  };

  // 画像をbase64に変換
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // ファイルサイズチェック（5MB以下）
    if (file.size > 5 * 1024 * 1024) {
      setError("画像ファイルは5MB以下にしてください");
      return;
    }

    // 画像タイプチェック
    if (!file.type.startsWith("image/")) {
      setError("画像ファイルを選択してください");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      // data:image/xxx;base64, の部分を除去して純粋なbase64データを取得
      const base64Data = base64.split(",")[1];

      setPersonImagePreview(base64);
      setFormData((prev) => ({
        ...prev,
        personImages: {
          personImage: base64Data,
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  // 画像をクリア
  const clearImage = () => {
    setPersonImagePreview(null);
    setFormData((prev) => ({
      ...prev,
      personImages: {
        personImage: undefined,
      },
    }));
    if (personImageInputRef.current) {
      personImageInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 空の配列アイテムを除去
      const cleanedData: CarouselInput = {
        ...formData,
        customerInfo: {
          ...formData.customerInfo,
          concerns: formData.customerInfo.concerns.filter((c) => c.trim()),
          idealState: formData.customerInfo.idealState.filter((i) => i.trim()),
          pastFailures: formData.customerInfo.pastFailures?.filter((p) => p.trim()),
        },
        productInfo: {
          ...formData.productInfo,
          features: formData.productInfo.features.filter((f) => f.trim()),
          credibility: formData.productInfo.credibility.filter((c) => c.trim()),
        },
        differentiators: formData.differentiators.filter((d) => d.trim()),
        keywords: formData.keywords?.filter((k) => k.trim()),
      };

      const response = await fetch("/api/carousel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: cleanedData }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create carousel job");
      }

      const job = await response.json();
      router.push(`/carousel/${job.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
            カルーセル広告生成
          </h1>
          <p className="text-gray-600 text-center mb-8">
            入力情報を元に、Instagramカルーセル広告画像を自動生成します
          </p>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 業種 */}
            <section className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                業種
              </h2>
              <input
                type="text"
                value={formData.businessType}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    businessType: e.target.value,
                  }))
                }
                placeholder="例: 美容クリニック、育毛サロン"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </section>

            {/* 店舗情報 */}
            <section className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                店舗情報
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    店舗名 *
                  </label>
                  <input
                    type="text"
                    value={formData.storeInfo.storeName}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        storeInfo: { ...prev.storeInfo, storeName: e.target.value },
                      }))
                    }
                    placeholder="例: ゼロマーク新栄町院"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    所在地
                  </label>
                  <input
                    type="text"
                    value={formData.storeInfo.location || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        storeInfo: { ...prev.storeInfo, location: e.target.value },
                      }))
                    }
                    placeholder="例: 名古屋市中区新栄"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    電話番号
                  </label>
                  <input
                    type="text"
                    value={formData.storeInfo.phone || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        storeInfo: { ...prev.storeInfo, phone: e.target.value },
                      }))
                    }
                    placeholder="例: 090-1234-5678"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    営業時間
                  </label>
                  <input
                    type="text"
                    value={formData.storeInfo.hours || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        storeInfo: { ...prev.storeInfo, hours: e.target.value },
                      }))
                    }
                    placeholder="例: 10:00〜17:30"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Instagramアカウント
                  </label>
                  <input
                    type="text"
                    value={formData.storeInfo.instagramHandle || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        storeInfo: {
                          ...prev.storeInfo,
                          instagramHandle: e.target.value,
                        },
                      }))
                    }
                    placeholder="例: zeromark_shinsakae"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                </div>
              </div>
            </section>

            {/* 顧客情報 */}
            <section className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                顧客情報
              </h2>

              {/* 悩み（As-Is） */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  顧客の悩み（As-Is）
                </label>
                {formData.customerInfo.concerns.map((concern, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={concern}
                      onChange={(e) =>
                        updateArrayItem("concerns", index, e.target.value)
                      }
                      placeholder="例: 妊娠線が気になって水着が着れない"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                    {formData.customerInfo.concerns.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem("concerns", index)}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        削除
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("concerns")}
                  className="text-pink-600 hover:text-pink-700 text-sm font-medium"
                >
                  + 悩みを追加
                </button>
              </div>

              {/* 理想の姿（To-Be） */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  理想の姿（To-Be）
                </label>
                {formData.customerInfo.idealState.map((ideal, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={ideal}
                      onChange={(e) =>
                        updateArrayItem("idealState", index, e.target.value)
                      }
                      placeholder="例: 堂々と水着を着てビーチで楽しみたい"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                    {formData.customerInfo.idealState.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem("idealState", index)}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        削除
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("idealState")}
                  className="text-pink-600 hover:text-pink-700 text-sm font-medium"
                >
                  + 理想を追加
                </button>
              </div>

              {/* 他院での不満 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  他院での不満・失敗体験（任意）
                </label>
                {(formData.customerInfo.pastFailures || []).map((failure, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={failure}
                      onChange={(e) =>
                        updateArrayItem("pastFailures", index, e.target.value)
                      }
                      placeholder="例: ダーマペンやっても効果がなかった"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("pastFailures", index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      削除
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("pastFailures")}
                  className="text-pink-600 hover:text-pink-700 text-sm font-medium"
                >
                  + 不満を追加
                </button>
              </div>

              {/* インサイトストーリー */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  認知→来店インサイトストーリー（任意）
                </label>
                <textarea
                  value={formData.customerInfo.insightStory || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      customerInfo: {
                        ...prev.customerInfo,
                        insightStory: e.target.value,
                      },
                    }))
                  }
                  placeholder="例: 20代後半の主婦。産後、お腹の妊娠線が気になり始め..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                />
              </div>
            </section>

            {/* 商品・サービス情報 */}
            <section className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                商品・サービス情報
              </h2>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  サービス名 *
                </label>
                <input
                  type="text"
                  value={formData.productInfo.serviceName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      productInfo: {
                        ...prev.productInfo,
                        serviceName: e.target.value,
                      },
                    }))
                  }
                  placeholder="例: ゼロマーク（妊娠線・肉割れ治療）"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  required
                />
              </div>

              {/* 特徴 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  サービスの特徴
                </label>
                {formData.productInfo.features.map((feature, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) =>
                        updateArrayItem("features", index, e.target.value)
                      }
                      placeholder="例: 独自開発の深度調整技術"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                    {formData.productInfo.features.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem("features", index)}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        削除
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("features")}
                  className="text-pink-600 hover:text-pink-700 text-sm font-medium"
                >
                  + 特徴を追加
                </button>
              </div>

              {/* 信頼性の根拠 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  信頼性の根拠
                </label>
                {formData.productInfo.credibility.map((cred, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={cred}
                      onChange={(e) =>
                        updateArrayItem("credibility", index, e.target.value)
                      }
                      placeholder="例: 京都大学医学部出身の女性医師が全面監修"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                    {formData.productInfo.credibility.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem("credibility", index)}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        削除
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("credibility")}
                  className="text-pink-600 hover:text-pink-700 text-sm font-medium"
                >
                  + 信頼性の根拠を追加
                </button>
              </div>
            </section>

            {/* 人物画像 */}
            <section className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                人物画像（任意）
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                テンプレートの人物画像を差し替えたい場合は、ここで画像をアップロードしてください。
                トップスライドと最終スライドで共通で使用されます。
                指定しない場合はテンプレートの人物がそのまま使用されます。
              </p>

              <div className="max-w-md mx-auto">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  {personImagePreview ? (
                    <div className="relative">
                      <Image
                        src={personImagePreview}
                        alt="人物画像"
                        width={200}
                        height={200}
                        className="mx-auto object-contain max-h-48 rounded"
                      />
                      <button
                        type="button"
                        onClick={clearImage}
                        className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div
                      className="text-center cursor-pointer py-8"
                      onClick={() => personImageInputRef.current?.click()}
                    >
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      <p className="mt-2 text-sm text-gray-500">クリックして画像を選択</p>
                      <p className="text-xs text-gray-400">PNG, JPG (5MB以下)</p>
                    </div>
                  )}
                  <input
                    ref={personImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </section>

            {/* 競合差別化 */}
            <section className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                競合との差別化ポイント
              </h2>
              {formData.differentiators.map((diff, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={diff}
                    onChange={(e) =>
                      updateArrayItem("differentiators", index, e.target.value)
                    }
                    placeholder="例: 体の線を消す専門クリニック"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                  {formData.differentiators.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem("differentiators", index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      削除
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem("differentiators")}
                className="text-pink-600 hover:text-pink-700 text-sm font-medium"
              >
                + 差別化ポイントを追加
              </button>
            </section>

            {/* エラー表示 */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            {/* 送信ボタン */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2 text-lg"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>生成中...</span>
                </>
              ) : (
                "カルーセル広告を生成"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
