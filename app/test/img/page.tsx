import ProtectedImage from "../../components/ProtectedImage";

export default function ImgTestPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Type.0: Basic &lt;img&gt; Tag
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          通常の&lt;img&gt;タグ。保護なし。ベースライン比較用。
        </p>
      </div>

      {/* Security Checklist */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6 mb-6">
        <h2 className="font-bold text-lg mb-4">検証チェックリスト</h2>
        <div className="space-y-3">
          <CheckItem
            label="右クリック保存"
            status="fail"
            note="右クリック → 名前を付けて画像を保存"
          />
          <CheckItem
            label="DevTools Network"
            status="fail"
            note="F12 → Network → Img → URLをコピー"
          />
          <CheckItem
            label="ドラッグ&ドロップ"
            status="fail"
            note="画像をデスクトップにドラッグ"
          />
          <CheckItem
            label="OSスクリーンショット"
            status="fail"
            note="Cmd+Shift+4 / Win+Shift+S"
          />
        </div>
      </div>

      {/* Image Display */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">画像</h2>
        <div className="flex justify-center bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden p-4">
          <ProtectedImage
            src="/IMG_7709.JPG"
            alt="Test image"
            maxWidth={600}
            mode="img"
          />
        </div>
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
