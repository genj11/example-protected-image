"use client";

import { useState, useEffect } from "react";
import ProtectedImage from "../../components/ProtectedImage";

export default function SignedTestPage() {
  const [tokenUrl, setTokenUrl] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string>("");

  // Get a sample token URL for demonstration
  useEffect(() => {
    fetch("/api/signed-image?image=/IMG_7709.JPG", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        const url = `${window.location.origin}/api/signed-image/${data.token}`;
        setTokenUrl(url);
      })
      .catch(console.error);
  }, []);

  const copyTokenUrl = () => {
    if (tokenUrl) {
      navigator.clipboard.writeText(tokenUrl);
      setCopyStatus("Copied!");
      setTimeout(() => setCopyStatus(""), 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Type.4: Signed URL + Session Validation
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          <strong>画像URLの直リンク共有・スクレイピング対策。</strong>
          <br />
          短命トークン（30秒）+
          セッション検証で、URLを共有されても別ブラウザ/別セッションからはアクセス不可。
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
            label="DevTools Network (URL直リンク)"
            status="pass"
            note="URLコピーして共有しても30秒で期限切れ＆別セッション拒否"
          />
          <CheckItem
            label="別ブラウザ/シークレット"
            status="pass"
            note="セッションIDが異なるため403エラー"
          />
          <CheckItem
            label="OSスクリーンショット"
            status="fail"
            note="スクショは防げない"
          />
        </div>
      </div>

      {/* What This Protects Against */}
      <div className="bg-orange-50 dark:bg-orange-950 rounded-xl p-4 mb-6 text-sm">
        <strong>この対策が防ぐもの:</strong>
        <ul className="mt-2 space-y-1 text-zinc-700 dark:text-zinc-300">
          <li>
            - <strong>URL直リンク共有:</strong>{" "}
            SNSやチャットでURLを共有されても、別ユーザーはアクセス不可
          </li>
          <li>
            - <strong>自動スクレイピング:</strong>{" "}
            ボットが画像URLを収集しても、トークン期限切れで取得不可
          </li>
          <li>
            - <strong>外部サイトへの埋め込み:</strong>{" "}
            画像URLを別サイトに貼られても表示されない
          </li>
        </ul>
      </div>

      {/* Points */}
      <div className="bg-blue-50 dark:bg-blue-950 rounded-xl p-4 mb-6 text-sm">
        <strong>ポイント:</strong>
        <ul className="mt-2 space-y-1 text-zinc-700 dark:text-zinc-300">
          <li>- HMAC-SHA256で署名付きトークン生成</li>
          <li>- トークン有効期限: 30秒（短命化）</li>
          <li>- セッションID（Cookie）との紐付け検証</li>
          <li>- 別セッションからのアクセスは403 Forbidden</li>
        </ul>
      </div>

      {/* Token URL Demo */}
      <div className="bg-zinc-900 text-green-400 rounded-xl p-4 mb-6 font-mono text-xs overflow-x-auto">
        <div className="text-zinc-500 mb-2">
          # 署名付きURL例（30秒で期限切れ）:
        </div>
        {tokenUrl ? (
          <div className="flex items-center gap-2">
            <code className="break-all flex-1">{tokenUrl}</code>
            <button
              type="button"
              onClick={copyTokenUrl}
              className="px-2 py-1 bg-zinc-700 rounded text-white hover:bg-zinc-600"
            >
              {copyStatus || "Copy"}
            </button>
          </div>
        ) : (
          <div>Loading token...</div>
        )}
        <div className="text-zinc-500 mt-2">
          # コピーして別ブラウザで開くと「Session mismatch」エラー
        </div>
      </div>

      {/* Test Instructions */}
      <div className="bg-yellow-50 dark:bg-yellow-950 rounded-xl p-4 mb-6 text-sm">
        <strong>検証方法:</strong>
        <ol className="mt-2 space-y-1 text-zinc-700 dark:text-zinc-300 list-decimal list-inside">
          <li>上記URLをコピー</li>
          <li>シークレットモードまたは別ブラウザで開く</li>
          <li>「Session mismatch」または「No session」エラーを確認</li>
          <li>30秒待ってから同じブラウザで開く → 「Token expired」エラー</li>
        </ol>
      </div>

      {/* Image Display */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">画像</h2>
        <div className="flex justify-center bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden p-4">
          <ProtectedImage
            src="/IMG_7709.JPG"
            alt="Test image"
            maxWidth={600}
            mode="signed"
          />
        </div>
        <p className="text-xs text-zinc-500 mt-3 text-center">
          右上に「Token valid」バッジが表示されていれば成功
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
