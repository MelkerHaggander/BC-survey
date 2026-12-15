import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
export const metadata: Metadata = {
  title: "Vilken AI-typ är du? · Boring Context",
  description: "En frivillig undersökning om AI-vanor på julmarknaden 2026.",
  icons: {
    icon: { url: "/brand/boring-context.svg#symbol", type: "image/svg+xml" },
  },
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv" className={GeistSans.className}>
      <body>{children}</body>
    </html>
  );
}
