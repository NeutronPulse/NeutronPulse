import type { Metadata } from "next";
import { Noto_Serif_SC, Noto_Sans_SC, Ma_Shan_Zheng } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/components/AuthGate";
import { SettingsProvider } from "@/lib/settings";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const notoSans = Noto_Sans_SC({
  weight: ["300", "400", "500", "700"],
  variable: "--font-sans",
  display: "swap",
});

const maShanZheng = Ma_Shan_Zheng({
  weight: "400",
  variable: "--font-handwriting",
  display: "swap",
});

export const metadata: Metadata = {
  title: "回忆录",
  description: "我们的时间线回忆",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "回忆录",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${notoSerif.variable} ${notoSans.variable} ${maShanZheng.variable}`}>
      <body>
        <SettingsProvider>
          <AuthProvider>
            <Navbar />
            <main>{children}</main>
          </AuthProvider>
        </SettingsProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('/sw.js');
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
