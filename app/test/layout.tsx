import Link from "next/link";
import type { ProtectionMode } from "../components/ProtectedImage";

const MODES: { value: ProtectionMode; label: string; level: string }[] = [
  { value: "img", label: "Basic <img>", level: "Lv.0" },
  { value: "canvas", label: "Canvas", level: "Lv.1" },
  { value: "tiles", label: "Tiles", level: "Lv.2" },
  { value: "watermark", label: "Watermark", level: "Lv.3" },
  { value: "signed", label: "Signed URL", level: "Lv.4" },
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
          </div>
        </div>
      </nav>

      {/* Content */}
      {children}
    </div>
  );
}
