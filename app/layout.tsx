import type { Metadata } from "next";
import "./globals.css";
import ParticleBg from "@/components/ui/ParticleBg";

export const metadata: Metadata = {
  title: "AI 塔罗占卜 | 你的情绪分析大师",
  description:
    "上传照片，答题测试，让 AI 用方言犀利锐评或用温柔声优给你暖心鼓励。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col relative">
        <ParticleBg />
        <main className="relative z-10 flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  );
}
