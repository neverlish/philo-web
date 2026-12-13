import type { Metadata } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthProvider";
import { PostHogProvider } from "@/lib/posthog/client";
import { ServiceWorkerRegister } from "@/components/notification/service-worker-register"
import { IosInstallBanner } from "@/components/notification/ios-install-banner";

const notoSans = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
});

const notoSerif = Noto_Serif_KR({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://philo-web.vercel.app'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    google: 'BsH4VCFnAV6p-Sza4tvoaUcM4Yeu7QBxqAT-ZfRyTYM',
  },
  title: {
    default: '오늘의철학',
    template: '%s | 오늘의철학',
  },
  description: '로그인도 고민 고백도 없이, 하루 한 질문으로 시작하는 철학. 장면을 따라 생각하고, 남은 한 줄을 가져가보세요.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: '오늘의철학',
  },
  icons: {
    apple: '/apple-touch-icon.png',
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: '오늘의철학',
    title: '오늘의철학',
    description: '로그인도 고민 고백도 없이, 하루 한 질문으로 시작하는 철학. 장면을 따라 생각하고, 남은 한 줄을 가져가보세요.',
  },
  twitter: {
    card: 'summary_large_image',
    title: '오늘의철학',
    description: '로그인도 고민 고백도 없이, 하루 한 질문으로 시작하는 철학. 장면을 따라 생각하고, 남은 한 줄을 가져가보세요.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSans.variable} ${notoSerif.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <PostHogProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </PostHogProvider>
        <ServiceWorkerRegister />
        <IosInstallBanner />
      </body>
    </html>
  );
}
