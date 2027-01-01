import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Remotion Movie Maker",
  description: "A site for managing vertical short videos made with Remotion",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
