import type { Metadata } from "next";
import { Noto_Serif_KR } from "next/font/google";
import "./globals.css";

const notoSerifKR = Noto_Serif_KR({
  weight: ["400", "600", "700", "900"],
  subsets: ["latin"],
  variable: "--font-noto-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "김은아의 오답노트",
  description: "중학교 국어·영어·수학·과학·역사 문제 사진을 업로드하면 AI가 유사 문제를 생성해드립니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSerifKR.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
