import ProtectedImage from "../../components/ProtectedImage";

export default function CanvasTestPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Type.1: Canvas + Basic Protection
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          Canvas描画 + 右クリック/ドラッグ/選択/長押し無効化
        </p>
      </div>

      {/* Security Checklist */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6 mb-6">
        <h2 className="font-bold text-lg mb-4">検証チェックリスト</h2>
        <div className="space-y-3">
          <CheckItem
            label="右クリック保存"
            status="pass"
            note="contextmenu イベントを無効化"
          />
          <CheckItem
            label="DevTools Network"
            status="fail"
            note="F12 → Network → 画像URLは見える"
          />
          <CheckItem
            label="ドラッグ&ドロップ"
            status="pass"
            note="dragstart イベントを無効化"
          />
          <CheckItem
            label="OSスクリーンショット"
            status="fail"
            note="スクショは防げない"
          />
        </div>
      </div>

      {/* Points */}
      <div className="bg-blue-50 dark:bg-blue-950 rounded-xl p-4 mb-6 text-sm">
        <strong>ポイント:</strong>
        <ul className="mt-2 space-y-1 text-zinc-700 dark:text-zinc-300">
          <li>- DOMに &lt;img&gt; タグは存在しない（Canvas描画）</li>
          <li>
            - contextmenu, dragstart, touchstart イベントを preventDefault
          </li>
          <li>- user-select: none で選択も無効化</li>
        </ul>
      </div>

      {/* Image Display */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">画像</h2>
        <div className="flex justify-center bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden p-4">
          <ProtectedImage
            src="/IMG_7709.JPG"
            alt="Test image"
            maxWidth={600}
            mode="canvas"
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
