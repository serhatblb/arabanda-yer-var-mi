import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arabanda yer var mı?",
  description: "Mesai bitince arabası olanın boş koltuğunu kap. Kapıya 5 km var, yürüme, bin.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#18213B",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600;700&display=swap"
        />
      </head>
      {/* Tarayıcı eklentileri body'ye öznitelik ekleyebiliyor (ör. ColorZilla); uyarıyı sustur */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
