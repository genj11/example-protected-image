import Link from "next/link";
import type { ProtectionMode } from "../components/ProtectedImage";

const MODES: { value: ProtectionMode; label: string; type: string }[] = [
  { value: "img", label: "Basic <img>", type: "Type.0" },
  { value: "canvas", label: "Canvas", type: "Type.1" },
  { value: "tiles", label: "Tiles", type: "Type.2" },
  { value: "watermark", label: "Watermark", type: "Type.3" },
  { value: "signed", label: "Signed URL", type: "Type.4" },
];

export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Navigation */}
      <nav className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              &larr; Back to Overview
            </Link>
            <div className="flex items-center gap-4">
              {/* Protection Modes */}
              <div className="flex gap-2">
                {MODES.map((m) => (
                  <Link
                    key={m.value}
                    href={`/test/${m.value}`}
                    className="px-3 py-1.5 text-sm rounded-md border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {m.label}
                  </Link>
                ))}
              </div>

              {/* Separator */}
              <div className="h-6 w-px bg-zinc-300 dark:bg-zinc-600" />

              {/* Documentation Link - Most Prominent */}
              <Link
                href="/test/screenshot"
                className="px-3 py-1.5 text-sm font-medium rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-200 dark:hover:bg-amber-800/50 transition-colors"
              >
                なぜスクショは防げない？
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      {children}
    </div>
  );
}
