"use client";

export default function ScreenshotTestPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <header>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Type.5: スクリーンショット対策
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          なぜWebでの画像スクショ対策は技術的に不可能なのか、そして現実的な解決策は何か。
        </p>
      </header>

      {/* Solution - Service Design (Highlighted) */}
      <section className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl p-6">
        <h2 className="font-bold text-lg text-emerald-800 dark:text-emerald-200 mb-4">
          現実的な解決策：サービス設計で防ぐ
        </h2>
        <p className="text-zinc-700 dark:text-zinc-300 mb-4">
          技術的にWebでスクショを防ぐことは不可能。しかしサービス設計で解決できる。
        </p>
        <div className="bg-emerald-100 dark:bg-emerald-900/50 rounded-lg p-4 space-y-3">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">
                Web版
              </div>
              <div className="text-emerald-900 dark:text-emerald-100">
                投稿・プロフィール編集・自分のコンテンツ管理
              </div>
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">
                アプリ専用
              </div>
              <div className="text-emerald-900 dark:text-emerald-100">
                他ユーザーのコンテンツ閲覧
              </div>
            </div>
          </div>
          <div className="text-sm text-emerald-700 dark:text-emerald-300 pt-2 border-t border-emerald-200 dark:border-emerald-700">
            アプリではFLAG_SECURE等でスクショ防止可能。
            Web版は投稿者向けなので、自分の画像をスクショされても問題なし。
          </div>
        </div>
      </section>

      {/* Why It's Impossible */}
      <section className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">
          なぜWebでスクショを防げないのか
        </h2>

        <div className="space-y-6">
          {/* Core reason */}
          <div>
            <h3 className="font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              根本的な理由：ハードウェアオーバーレイ
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-3">
              DRM動画がスクショで黒くなるのは、再生が
              <strong>ハードウェアオーバーレイ</strong>
              という、OSのスクショAPIから見えない別レイヤーで行われるから。
              Webブラウザで表示される画像は通常のレンダリングパイプラインを通り、
              OSのスクショAPIから完全に見える。
            </p>
          </div>

          {/* Comparison table */}
          <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800">
                  <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-400"></th>
                  <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-400">
                    動画DRM
                  </th>
                  <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-400">
                    画像
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
                <tr>
                  <td className="px-4 py-2 text-zinc-600 dark:text-zinc-400">
                    描画
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    ハードウェアデコーダー経由
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    ブラウザが直接メモリ展開
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-zinc-600 dark:text-zinc-400">
                    復号鍵
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    JSから見えない
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    該当なし
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-zinc-600 dark:text-zinc-400">
                    スクショ時
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    黒画面（OS組み込み）
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    通常通り撮れる
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-zinc-600 dark:text-zinc-400">
                    DRM規格
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    Widevine/PlayReady/FairPlay
                  </td>
                  <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                    存在しない
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Native App vs Web */}
          <div>
            <h3 className="font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              ネイティブアプリ vs Webブラウザ
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  ネイティブアプリ
                </div>
                <ul className="text-zinc-600 dark:text-zinc-400 space-y-1">
                  <li>・iOS: UIScreen.capturedDidChangeNotification</li>
                  <li>・Android: FLAG_SECURE</li>
                  <li>・OSのスクショイベントを検知・ブロック可能</li>
                </ul>
              </div>
              <div>
                <div className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Webブラウザ
                </div>
                <ul className="text-zinc-600 dark:text-zinc-400 space-y-1">
                  <li>・サンドボックス内で動作</li>
                  <li>・OSレベルのイベントにアクセス不可</li>
                  <li>・スクショを検知する手段がない</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Common Misconception */}
      <section className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">
          よくある誤解：「動画にすれば防げる？」
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-4">
          画像を動画に変換しても、DRM保護がなければスクショは普通に撮れる。
        </p>
        <div className="space-y-3">
          <MisconceptionItem
            approach="黒フレーム + 画像フレームの動画"
            result="効果なし"
            reason="ユーザーは画像が表示されている瞬間にスクショを撮るだけ"
          />
          <MisconceptionItem
            approach="高速点滅"
            result="UX最悪・効果薄い"
            reason="てんかん誘発リスク、連写すれば撮れる"
          />
          <MisconceptionItem
            approach="DRM動画化"
            result="効果あるが現実的でない"
            reason="Widevineライセンス契約必要、表示遅延、インフラコスト"
          />
        </div>
      </section>

      {/* What Works */}
      <section className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm p-6">
        <h2 className="font-bold text-lg mb-4">現実的に効果があるもの</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <EffectiveItem
            type="Type.3"
            name="ウォーターマーク"
            description="流出しても追跡可能。心理的抑止効果"
          />
          <EffectiveItem
            type="Type.4"
            name="署名付きURL"
            description="URL共有・スクレイピング対策。拡散を遅らせる"
          />
          <EffectiveItem
            type="-"
            name="低解像度プレビュー"
            description="高解像度版は購入/認証後にのみ提供"
          />
          <EffectiveItem
            type="-"
            name="法的対策"
            description="利用規約、著作権表示、DMCA対応体制"
          />
        </div>
      </section>

      {/* Conclusion */}
      <section className="bg-zinc-100 dark:bg-zinc-800 rounded-xl p-6">
        <h2 className="font-bold text-lg mb-3">結論</h2>
        <p className="text-zinc-700 dark:text-zinc-300 mb-2">
          Webブラウザ上での画像スクショ完全防止は、現時点では技術的に不可能。
        </p>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          Type.0〜Type.4は「コストを上げる」「追跡可能にする」「拡散を遅らせる」ための手法。
          「完全防御」ではなく「被害軽減」が画像保護の現実的なゴール。
        </p>
      </section>
    </div>
  );
}

function MisconceptionItem({
  approach,
  result,
  reason,
}: {
  approach: string;
  result: string;
  reason: string;
}) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="text-red-500 mt-0.5">✗</span>
      <div>
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          {approach}
        </span>
        <span className="text-zinc-500 dark:text-zinc-400 mx-2">→</span>
        <span className="text-red-600 dark:text-red-400">{result}</span>
        <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">{reason}</p>
      </div>
    </div>
  );
}

function EffectiveItem({
  type,
  name,
  description,
}: {
  type: string;
  name: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
      <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500 w-12">
        {type}
      </span>
      <div>
        <div className="font-medium text-zinc-900 dark:text-zinc-100">
          {name}
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {description}
        </p>
      </div>
    </div>
  );
}
