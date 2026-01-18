import ProtectedImage from "../../components/ProtectedImage";

export default function TilesTestPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Type.2: Server-side Tile Splitting
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          サーバー側で画像をN×Mタイルに分割。Networkで取得してもバラバラ。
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
            status="partial"
            note="タイル断片のみ取得可能（復元に手間がかかる）"
          />
          <CheckItem
            label="ドラッグ&ドロップ"
            status="pass"
            note="無効化済み"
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
          <li>- サーバーAPIで画像を64x64タイルに分割</li>
          <li>- タイルIDはランダム文字列（意味のない名前）</li>
          <li>- 取得順序もランダム化</li>
          <li>- Networkタブで見えるのはバラバラの小さなタイル</li>
        </ul>
      </div>

      {/* Network Preview */}
      <div className="bg-zinc-900 text-green-400 rounded-xl p-4 mb-6 font-mono text-xs overflow-x-auto">
        <div className="text-zinc-500 mb-2"># Network requests example:</div>
        <div>GET /api/tiles?image=/IMG_7709.JPG&tileSize=64</div>
        <div>GET /api/tiles/x7k2m9p1?x=192&y=128&w=64&h=64</div>
        <div>GET /api/tiles/a3b8c2d9?x=64&y=256&w=64&h=64</div>
        <div>GET /api/tiles/q8f1n4z2?x=320&y=0&w=64&h=64</div>
        <div className="text-zinc-500">... (50+ random tile requests)</div>
      </div>

      {/* Image Display */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">画像</h2>
        <div className="flex justify-center bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden p-4">
          <ProtectedImage
            src="/IMG_7709.JPG"
            alt="Test image"
            maxWidth={600}
            mode="tiles"
            tileSize={64}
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
