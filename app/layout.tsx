import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/bottom-nav";

export const metadata: Metadata = {
  title: "情绪记录",
  description: "一个简约的每日情绪评分和趋势查看应用"
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8faf7"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 pb-28 pt-8 sm:px-8">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}

