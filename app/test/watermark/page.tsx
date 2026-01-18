"use client";

import { useState } from "react";
import ProtectedImage from "../../components/ProtectedImage";

export default function WatermarkTestPage() {
  const [userId, setUserId] = useState("USER-12345");

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Type.3: Dynamic Watermark
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          ユーザーIDを動的に焼き込み。流出時の追跡・心理的抑止効果。
        </p>
      </div>

      {/* Security Checklist */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6 mb-6">
        <h2 className="font-bold text-lg mb-4">検証チェックリスト</h2>
        <div className="space-y-3">
          <CheckItem
            label="右クリック保存"
            status="pass"
            note="Canvas描画のため不可"
          />
          <CheckItem
            label="DevTools Network"
            status="pass"
            note="取得してもウォーターマークなしの元画像（別途焼き込み）"
          />
          <CheckItem
            label="ドラッグ&ドロップ"
            status="pass"
            note="無効化済み"
          />
          <CheckItem
            label="OSスクリーンショット"
            status="partial"
            note="スクショにもIDが焼き込まれる（追跡可能）"
          />
        </div>
      </div>

      {/* Points */}
      <div className="bg-blue-50 dark:bg-blue-950 rounded-xl p-4 mb-6 text-sm">
        <strong>ポイント:</strong>
        <ul className="mt-2 space-y-1 text-zinc-700 dark:text-zinc-300">
          <li>- ユーザーIDをCanvas上に動的描画</li>
          <li>- 位置が時間とともにゆっくり移動（固定位置だと消しやすい）</li>
          <li>- 複数箇所に表示（冗長性）</li>
          <li>- 半透明 + 微妙な回転でクロップ除去を困難に</li>
        </ul>
      </div>

      {/* User ID Input */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6 mb-6">
        <label htmlFor="userId" className="block font-medium mb-2">
          ウォーターマーク テキスト（ユーザーID）:
        </label>
        <input
          id="userId"
          type="text"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800"
        />
        <p className="text-xs text-zinc-500 mt-2">
          実際のシステムではログインユーザーのIDやセッションIDを自動挿入
        </p>
      </div>

      {/* Image Display */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">画像</h2>
        <div className="flex justify-center bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden p-4">
          <ProtectedImage
            src="/IMG_7709.JPG"
            alt="Test image"
            maxWidth={600}
            mode="watermark"
            watermarkText={userId}
          />
        </div>
        <p className="text-xs text-zinc-500 mt-3 text-center">
          ウォーターマークが動いているのを確認してください
        </p>
      </div>
    </div>
  );
}

function CheckItem({
  label,
  status,
  note,
}: {
  label: string;
  status: "pass" | "fail" | "partial";
  note: string;
}) {
  const statusConfig = {
    pass: {
      icon: "✓",
      bg: "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400",
      text: "Protected",
    },
    fail: {
      icon: "✗",
      bg: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400",
      text: "Vulnerable",
    },
    partial: {
      icon: "△",
      bg: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400",
      text: "Partial",
    },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-4 p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${config.bg}`}
      >
        {config.icon}
      </div>
      <div className="flex-1">
        <div className="font-medium">{label}</div>
        <div className="text-sm text-zinc-500">{note}</div>
      </div>
      <div className={`text-sm font-medium ${config.bg} px-2 py-1 rounded`}>
        {config.text}
      </div>
    </div>
  );
}
