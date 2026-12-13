// components/opening/opening-question.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Leaf, Mic } from "lucide-react";
import { usePostHog } from 'posthog-js/react';
import { getFeaturedQuestion } from '@/lib/featured-question';
import { getTodayKST } from '@/lib/date';

export function OpeningQuestion({ serverDate }: { serverDate?: string }) {
  const router = useRouter();
  const posthog = usePostHog();
  const [featured, setFeatured] = useState(() => getFeaturedQuestion(serverDate ?? getTodayKST()));
  useEffect(() => {
    // The server-rendered date can be stale on a statically generated page or across midnight KST.
    const today = getFeaturedQuestion(getTodayKST())
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFeatured(current => current.episode === today.episode ? current : today)
  }, []);

  const skip = () => {
    posthog?.capture('checkin_skipped', { step: 'opening' });
    router.push("/");
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-between p-6 relative overflow-hidden bg-background">
      {/* Background gradient */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      </div>

      {/* Header */}
      <header className="w-full flex justify-between items-center z-10 opacity-60">
        <button type="button" onClick={skip} className="text-sm underline underline-offset-4">홈으로</button>
        <span className="text-xs">선택하는 만큼만 이야기해요</span>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col justify-center items-center w-full max-w-md px-8 z-10">
        <div className="mb-10 opacity-80">
          <Leaf className="w-16 h-16 text-primary mx-auto" strokeWidth={1} />
        </div>

        <h1 className="text-3xl md:text-4xl font-bold leading-tight text-center text-foreground mb-16 tracking-tight font-serif">
          지금 당신의 마음을<br />
          <span className="text-primary">어지럽히는 것</span>은<br />
          무엇입니까?
        </h1>

        <button
          type="button"
          aria-label="고민 이야기하기"
          className="relative flex items-center justify-center mb-10 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          onClick={() => {
            posthog?.capture('checkin_input_clicked', { step: 'opening' });
            router.push("/opening/input");
          }}
        >
          <div className="relative w-24 h-24 bg-gradient-to-br from-stone-100 to-stone-200 dark:from-stone-800 dark:to-stone-900 rounded-full shadow-lg flex items-center justify-center border border-border">
            <Mic className="w-10 h-10 text-primary" strokeWidth={1.5} />
          </div>
        </button>

        <p className="text-sm font-medium text-primary mb-2">눌러서 이야기하기</p>

        <div className="mt-10 w-full max-w-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-border" />
            <p className="text-xs text-muted">고민을 말하지 않아도 괜찮아요</p>
            <div className="h-px flex-1 bg-border" />
          </div>
          <button
            type="button"
            onClick={() => {
              posthog?.capture('opening_taste_clicked', { episode: featured.episode });
              router.push(featured.path);
            }}
            className="w-full rounded-2xl border border-primary/30 px-5 py-4 text-left transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <p className="font-serif text-base leading-relaxed text-foreground">&ldquo;{featured.question}&rdquo;</p>
            <p className="mt-2 text-xs text-muted">오늘의 질문 맛보기 · 몇 분 · 로그인 없이 <span aria-hidden="true">→</span></p>
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full p-8 z-10 flex flex-col items-center gap-4 pb-12">
        <button
          onClick={skip}
          className="text-xs text-muted hover:text-foreground transition-colors underline underline-offset-4"
        >
          오늘은 넘기기
        </button>
        <div className="flex gap-2 mt-4">
          <div className="w-1.5 h-1.5 rounded-full bg-muted" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
          <div className="w-1.5 h-1.5 rounded-full bg-muted" />
        </div>
      </footer>
    </div>
  );
}
