import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: '画像保護検証ツール',
  description:
    'Webブラウザ上での画像保護技術を検証・比較するためのデモアプリケーション。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <main className="flex-1">{children}</main>
        <footer className="text-center text-xs text-zinc-400 dark:text-zinc-600 py-4">
          イラスト素材サイト「
          <a
            href="https://hiyokoyarou.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-zinc-600 dark:hover:text-zinc-400"
          >
            ぴよたそ
          </a>
          」のイラストを利用しています。
        </footer>
      </body>
    </html>
  );
}
