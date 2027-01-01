import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Remotion Movie Maker",
  description: "Remotionで作った縦型ショート動画の管理サイト",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
