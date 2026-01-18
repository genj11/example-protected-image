"use client";

import { useState } from "react";
import ProtectedImage, {
  type ProtectionMode,
} from "./components/ProtectedImage";

// =============================================================================
// Mode Configuration
// =============================================================================

const MODES: {
  value: ProtectionMode;
  label: string;
  type: string;
  description: string;
  protections: string[];
  vulnerabilities: string[];
}[] = [
  {
    value: "img",
    label: "Basic <img>",
    type: "Type.0",
    description: "通常の<img>タグ。保護なし。",
    protections: [],
    vulnerabilities: [
      "右クリック保存可能",
      "NetworkでURL取得可能",
      "ドラッグ&ドロップ可能",
    ],
  },
  {
    value: "canvas",
    label: "Canvas描画",
    type: "Type.1",
    description: "Canvas描画 + 基本保護（右クリック/ドラッグ/選択無効）",
    protections: [
      "右クリック無効",
      "ドラッグ無効",
      "選択無効",
      "長押し無効",
      "DOMに<img>なし",
    ],
    vulnerabilities: ["NetworkでURL見える", "Canvas保存は可能"],
  },
  {
    value: "tiles",
    label: "タイル分割",
    type: "Type.2",
    description: "画像をN×Mタイルに分割してランダム順で取得・復元",
    protections: [
      "Type.1の保護",
      "Network取得してもバラバラ",
      "自動DLツール対策",
    ],
    vulnerabilities: ["本気で復元すれば可能", "スクショは止められない"],
  },
  {
    value: "watermark",
    label: "ウォーターマーク",
    type: "Type.3",
    description: "ユーザーID焼き込み（動的位置・透過度）",
    protections: [
      "Type.1の保護",
      "スクショにもIDが残る",
      "流出時に追跡可能",
      "心理的抑止効果",
    ],
    vulnerabilities: [
      "技術的には撮影可能",
      "IDを消す作業が必要",
      "タイル分割なし",
    ],
  },
  {
    value: "signed",
    label: "署名付きURL",
    type: "Type.4",
    description: "画像URL直リンク対策（短命トークン + セッション検証）",
    protections: [
      "Type.1の保護",
      "URL直リンク共有しても30秒で期限切れ",
      "別ブラウザ/セッションからアクセス不可",
      "自動スクレイピング・ボット対策",
      "外部サイトへの埋め込み防止",
    ],
    vulnerabilities: [
      "スクショは止められない",
      "同一セッション内では有効",
      "タイル/ウォーターマークなし",
    ],
  },
];

// =============================================================================
// Security Test Checklist
// =============================================================================

function SecurityChecklist({ mode }: { mode: ProtectionMode }) {
  const config = MODES.find((m) => m.value === mode);
  if (!config) return null;

  return (
    <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4 space-y-4">
      <h3 className="font-bold text-lg">検証チェックリスト</h3>

      <div className="space-y-3">
        <CheckItem
          label="右クリック保存できる？"
          target="一般ユーザー想定"
          blocked={mode !== "img"}
        />
        <CheckItem
          label="DevTools/Networkで元データ取れる？"
          target="技術者想定"
          blocked={
            mode === "tiles" || mode === "watermark" || mode === "signed"
          }
          partial={mode === "canvas"}
        />
        <CheckItem
          label="OSスクショで中身写る？"
          target="最終壁"
          blocked={false}
          partial={mode === "watermark"}
          note={mode === "watermark" ? "IDが焼き込まれる" : undefined}
        />
      </div>

      {config.protections.length > 0 && (
        <div>
          <h4 className="font-semibold text-green-600 dark:text-green-400 mb-2">
            有効な保護:
          </h4>
          <ul className="text-sm space-y-1">
            {config.protections.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="text-green-500">✓</span> {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {config.vulnerabilities.length > 0 && (
        <div>
          <h4 className="font-semibold text-red-600 dark:text-red-400 mb-2">
            残る脆弱性:
          </h4>
          <ul className="text-sm space-y-1">
            {config.vulnerabilities.map((v) => (
              <li key={v} className="flex items-center gap-2">
                <span className="text-red-500">✗</span> {v}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function CheckItem({
  label,
  target,
  blocked,
  partial,
  note,
}: {
  label: string;
  target: string;
  blocked: boolean;
  partial?: boolean;
  note?: string;
}) {
  return (
    <div className="flex items-start gap-3 p-2 bg-white dark:bg-zinc-900 rounded">
      <div
        className={`w-6 h-6 rounded flex items-center justify-center text-sm font-bold ${
          blocked
            ? "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400"
            : partial
              ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400"
              : "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400"
        }`}
      >
        {blocked ? "✓" : partial ? "△" : "✗"}
      </div>
      <div className="flex-1">
        <div className="font-medium">{label}</div>
        <div className="text-xs text-zinc-500">({target})</div>
        {note && (
          <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
            ※ {note}
          </div>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// Main Page
// =============================================================================

export default function Home() {
  const [mode, setMode] = useState<ProtectionMode>("img");
  const [watermarkText, setWatermarkText] = useState("USER-12345");

  // 検証用画像（public/に配置済み）
  const sampleImage = "/IMG_7709.JPG";

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            画像保護検証ツール
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            保護レベルを切り替えて、各手法の効果を検証できます
          </p>
          <div className="flex flex-wrap justify-center items-center gap-2 pt-2">
            <a
              href="/test/img"
              className="text-sm px-3 py-1.5 rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
            >
              /test/img
            </a>
            <a
              href="/test/canvas"
              className="text-sm px-3 py-1.5 rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
            >
              /test/canvas
            </a>
            <a
              href="/test/tiles"
              className="text-sm px-3 py-1.5 rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
            >
              /test/tiles
            </a>
            <a
              href="/test/watermark"
              className="text-sm px-3 py-1.5 rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
            >
              /test/watermark
            </a>
            <a
              href="/test/signed"
              className="text-sm px-3 py-1.5 rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
            >
              /test/signed
            </a>
            <span className="text-zinc-300 dark:text-zinc-600 mx-1">|</span>
            <a
              href="/test/screenshot"
              className="text-sm font-medium px-3 py-1.5 rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-200 dark:hover:bg-amber-800/50 transition-colors"
            >
              なぜスクショは防げない？
            </a>
          </div>
        </header>

        {/* Mode Selector */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
          <h2 className="font-bold text-lg mb-4">保護モード選択</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {MODES.map((m) => (
              <button
                type="button"
                key={m.value}
                onClick={() => setMode(m.value)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  mode === m.value
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
                }`}
              >
                <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {m.type}
                </div>
                <div className="font-bold text-zinc-900 dark:text-zinc-100">
                  {m.label}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  {m.description}
                </div>
              </button>
            ))}
          </div>

          {/* Watermark Text Input (only for watermark mode) */}
          {mode === "watermark" && (
            <div className="mt-4 p-4 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
              <label
                htmlFor="watermark-input"
                className="block text-sm font-medium mb-2"
              >
                ウォーターマークテキスト (ユーザーID):
              </label>
              <input
                id="watermark-input"
                type="text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                className="w-full px-3 py-2 rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900"
              />
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Image Display */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
              <h2 className="font-bold text-lg mb-4">
                画像プレビュー
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  (mode: {mode})
                </span>
              </h2>
              <div className="flex justify-center items-center min-h-100 bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden">
                <ProtectedImage
                  src={sampleImage}
                  alt="Protected sample image"
                  maxWidth={600}
                  mode={mode}
                  watermarkText={watermarkText}
                  tileSize={64}
                />
              </div>
              <p className="text-xs text-zinc-500 mt-3 text-center">
                ※
                この画像に対して右クリック、ドラッグ、DevTools確認を試してください
              </p>
            </div>
          </div>

          {/* Security Checklist */}
          <div className="lg:col-span-1">
            <SecurityChecklist mode={mode} />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-zinc-500 dark:text-zinc-400">
          画像保護は「完全防御」ではなく「コスト上昇」が目的。
          <br />
          流出のハードルを上げ、流出時の追跡を可能にすることが現実的なゴール。
        </footer>
      </div>
    </div>
  );
}
