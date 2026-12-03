import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Syncrotech Dental · RRSS",
  description: "Presentación de contenidos para redes sociales · Buenos Aires 2026",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={GeistMono.variable}>
      <body className="bg-ink font-sans text-mist antialiased">{children}</body>
    </html>
  );
}
