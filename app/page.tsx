import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";
import { supabase } from "@/lib/supabase";
import type { DbPhilosopher } from "@/types";
import { getTodayKST } from "@/lib/date";

const PAGE_SIZE = 5;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://philo-web.vercel.app";

export const metadata: Metadata = {
  title: { absolute: '오늘의철학 — 내 일상에서 시작하는 철학 연습' },
  description: '사랑, 우정, 일에 대한 일곱 가지 철학 딜레마. 두 선택지 중 하나를 고르고, 조건이 달라졌을 때 내 판단이 어떻게 바뀌는지 알아보세요. 로그인 없이 시작할 수 있어요.',
  openGraph: { title: '일곱 가지 딜레마, 우리 생각은 어디서 갈릴까?', description: '나의 가치관 초상화를 만나고 친구와 선택을 비교해 보세요.', url: '/', images: ['/explorer/aristotle-scene-v2.webp'] },
  twitter: { card: 'summary_large_image', title: '일곱 가지 딜레마, 우리 생각은 어디서 갈릴까?', description: '나의 가치관 초상화를 만나고 친구와 선택을 비교해 보세요.', images: ['/explorer/aristotle-scene-v2.webp'] },
  alternates: {
    canonical: "/",
  },
};

export default async function Page() {
  const { data } = await supabase
    .from("philosophers")
    .select("*")
    .order("created_at", { ascending: false })
    .range(0, PAGE_SIZE - 1);

  const initialPhilosophers = (data ?? []) as DbPhilosopher[];

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "오늘의철학",
    alternateName: "오늘의 철학",
    url: siteUrl,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HomePage
        initialPhilosophers={initialPhilosophers}
        initialHasMore={initialPhilosophers.length === PAGE_SIZE}
        serverDate={getTodayKST()}
      />
    </>
  );
}
