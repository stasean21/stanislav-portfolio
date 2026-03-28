import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stanislav Portfolio",
  description:
    "Портфолио Станислава: инфографика для маркетплейсов, AI-продакшн и продуктовая съёмка для Ozon, Wildberries и Яндекс Маркета.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
