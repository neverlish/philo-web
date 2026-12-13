"use client";

import { useEffect, useState } from "react";
import { usePostHog } from "posthog-js/react";
import Link from "next/link";
import { Share2, Link2, ChevronUp } from "lucide-react";
import { type PhilosopherKey, getMbtiMapping, type MbtiMapping } from "@/lib/quiz";
import { episodeForType } from "@/lib/quiz/episode-map";

interface ResultTrackerProps {
  philosopherKey: PhilosopherKey;
  philosopherName: string;
}

export function ResultTracker({ philosopherKey }: ResultTrackerProps) {
  const posthog = usePostHog();

  useEffect(() => {
    const viaShare = new URLSearchParams(window.location.search).get('utm_source') === 'share'
    posthog?.capture("quiz_result_viewed", { philosopher: philosopherKey, via_share: viaShare });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

interface ShareLandingBannerProps {
  philosopherName: string;
}

export function ShareLandingBanner({ philosopherName }: ShareLandingBannerProps) {
  const posthog = usePostHog();
  const [isShareLanding, setIsShareLanding] = useState(false);

  useEffect(() => {
    // Query string must be read after hydration to match server markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsShareLanding(new URLSearchParams(window.location.search).get('utm_source') === 'share')
  }, []);

  if (!isShareLanding) return null;

  return (
    <section
      className="rounded-2xl p-6 mb-8"
      style={{
        background: 'linear-gradient(135deg, #2C2420 0%, #3d2e28 100%)',
        boxShadow: '0 8px 32px rgba(44,36,32,0.18)',
      }}
    >
      <p className="text-white/50 text-[11px] tracking-widest uppercase mb-2 font-sans">
        친구가 공유한 결과예요
      </p>
      <h3 className="font-serif text-white text-xl font-bold leading-snug mb-3">
        당신은 어떤 철학자에<br />가까운 사람인가요?
      </h3>
      <p className="text-white/65 text-sm leading-relaxed mb-5 font-sans">
        아래는 친구의 결과({philosopherName}형)예요. 8개의 질문에 답하면 당신의 유형도 알려드려요.
      </p>
      <Link
        href="/type"
        onClick={() => posthog?.capture("quiz_share_landing_cta_clicked", { philosopher_result: philosopherName })}
        className="flex items-center justify-center w-full py-3.5 rounded-xl font-serif font-medium text-sm tracking-wide text-white transition-all active:scale-[0.98]"
        style={{
          background: "rgba(255,255,255,0.14)",
          border: "1px solid rgba(255,255,255,0.25)",
        }}
      >
        나도 테스트하기
      </Link>
    </section>
  );
}

interface MbtiBannerProps {
  philosopherKey: PhilosopherKey;
  philosopherName: string;
}

export function MbtiBanner({ philosopherKey, philosopherName }: MbtiBannerProps) {
  const [state, setState] = useState<{ mbti: string; mapping: MbtiMapping } | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('philo_quiz_mbti')
    if (!stored) return
    const mapping = getMbtiMapping(stored)
    // Session-only quiz input must be read after hydration to match server markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (mapping) setState({ mbti: stored, mapping })
  }, []);

  if (!state) return null;

  const isMatchedPhilosopher = state.mapping.philosopher === philosopherKey

  return (
    <section className="mb-6">
      {/* MBTI × 철학자 배지 */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: 'linear-gradient(135deg, #2C2420 0%, #3d2e28 100%)',
        }}
      >
        <p className="text-white/40 text-[10px] tracking-widest uppercase mb-3 font-sans">
          MBTI × 철학자 조합
        </p>
        <div className="flex items-baseline gap-2 mb-2">
          <span
            className="font-serif text-2xl font-bold"
            style={{ color: '#ec5b13' }}
          >
            {state.mbti}
          </span>
          <span className="text-white/40 text-lg">×</span>
          <span className="font-serif text-2xl font-bold text-white">
            {philosopherName}
          </span>
        </div>
        <p className="font-serif text-white/90 text-base font-medium mb-3">
          {isMatchedPhilosopher ? state.mapping.combinedTitle : `${state.mbti}의 철학자`}
        </p>
        {isMatchedPhilosopher && (
          <p className="text-white/55 text-xs leading-relaxed font-sans">
            {state.mapping.combinedDesc}
          </p>
        )}
        {!isMatchedPhilosopher && (
          <p className="text-white/55 text-xs leading-relaxed font-sans">
            MBTI를 넘어 당신만의 철학적 성향이 {philosopherName}형으로 드러났습니다.
          </p>
        )}
      </div>
    </section>
  );
}

interface ResultCtaProps {
  philosopherKey: PhilosopherKey;
  philosopherName: string;
}

export function ResultCta({ philosopherKey, philosopherName }: ResultCtaProps) {
  const posthog = usePostHog();
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [mbtiState, setMbtiState] = useState<{ mbti: string; mapping: MbtiMapping } | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('philo_quiz_mbti')
    if (!stored) return
    const mapping = getMbtiMapping(stored)
    if (mapping) setMbtiState({ mbti: stored, mapping })
  }, []);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : ''
  const shareUrl = `${baseUrl}/type/result/${philosopherKey}?utm_source=share&utm_medium=type_quiz`

  const shareText = mbtiState
    ? `나는 ${mbtiState.mbti} × ${philosopherName}형!\n"${mbtiState.mapping.combinedTitle}"\n나의 철학 유형은?`
    : `나는 ${philosopherName}형 철학자예요! 나의 철학자 유형은?`

  const handleNativeShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      await navigator.share({ title: shareText, url: shareUrl });
      posthog?.capture("quiz_result_shared", {
        philosopher: philosopherKey,
        share_method: "native",
        mbti: mbtiState?.mbti ?? null,
      });
    } catch {
      // 사용자가 취소한 경우 무시
    } finally {
      setSharing(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      posthog?.capture("quiz_result_shared", {
        philosopher: philosopherKey,
        share_method: "clipboard",
        mbti: mbtiState?.mbti ?? null,
      });
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const episode = episodeForType(philosopherKey);

  return (
    <div className="flex flex-col gap-3">
      {/* 전환 유인 카드 — 이번 답변과 가까운 질문을 직접 경험하는 쪽으로 */}
      <Link
        href={episode.path}
        onClick={() => posthog?.capture("quiz_result_cta_clicked", { philosopher: philosopherKey, destination: episode.path, personal: episode.personal })}
        className="block rounded-2xl p-6 transition-all active:scale-[0.98]"
        style={{
          background: "linear-gradient(135deg, #29372f 0%, #35463d 60%, #4a5d51 100%)",
          boxShadow: "0 8px 32px rgba(44,36,32,0.18)",
        }}
      >
        <p className="text-white/50 text-[11px] tracking-widest uppercase mb-2 font-sans">
          {episode.personal ? '이번 답변과 가까운 질문' : '읽는 대신 겪어보는 철학'}
        </p>
        <h3 className="font-serif text-white text-xl font-bold leading-snug mb-3">
          {episode.personal ? episode.question : <>고백 없이 시작하는<br />오늘의 질문들</>}
        </h3>
        <p className="text-white/65 text-sm leading-relaxed mb-5 font-sans">
          {episode.personal
            ? `${philosopherName}의 관점이 가까웠던 당신에게 — 정답을 듣는 대신 이 질문을 직접 겪어보는 짧은 체험이에요. 로그인도 고민 고백도 필요 없어요.`
            : '정답을 듣는 대신 질문 하나를 직접 겪어보는 짧은 체험들이에요. 로그인도 고민 고백도 필요 없어요.'}
        </p>
        <div
          className="flex items-center justify-center w-full py-3.5 rounded-xl font-serif font-medium text-sm tracking-wide text-white"
          style={{
            background: "rgba(255,255,255,0.14)",
            border: "1px solid rgba(255,255,255,0.25)",
          }}
        >
          {episode.personal ? '이 질문을 직접 경험해보기' : '질문 둘러보기'}
        </div>
      </Link>
      <div className="text-center">
        <Link
          href="/opening"
          onClick={() => posthog?.capture("quiz_result_concern_clicked", { philosopher: philosopherKey })}
          className="text-xs text-muted underline underline-offset-4"
        >
          마음에 걸리는 일을 직접 이야기하고 싶다면 →
        </Link>
      </div>

      {/* 공유 드롭업 */}
      <div className="relative">
        {showShareMenu && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowShareMenu(false)} />
            <div className="absolute bottom-full mb-2 left-0 right-0 z-20 bg-card border border-border rounded-xl overflow-hidden shadow-lg">
              <button
                onClick={() => { handleNativeShare(); setShowShareMenu(false); }}
                disabled={sharing}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-sm font-medium hover:bg-stone-50 transition-colors disabled:opacity-50"
              >
                <Share2 className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                앱으로 공유
              </button>
              <div className="border-t border-border" />
              <button
                onClick={() => { handleCopyUrl(); setShowShareMenu(false); }}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-sm font-medium hover:bg-stone-50 transition-colors"
              >
                <Link2 className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                {copied ? "복사됨" : "링크 복사"}
              </button>
            </div>
          </>
        )}
        <button
          onClick={() => setShowShareMenu((v) => !v)}
          className="flex w-full items-center justify-center gap-2 py-3.5 rounded-xl font-medium text-sm transition-all active:scale-95 hover:bg-stone-50"
          style={{ background: "#fff" }}
        >
          <Share2 className="w-4 h-4 text-muted" strokeWidth={1.5} />
          <span className="text-muted">결과 공유하기</span>
          <ChevronUp
            className={`w-4 h-4 text-muted transition-transform duration-200 ${showShareMenu ? "" : "rotate-180"}`}
            strokeWidth={1.5}
          />
        </button>
      </div>

      <Link
        href="/type/quiz"
        onClick={() => posthog?.capture("quiz_retaken", { philosopher: philosopherKey })}
        className="flex items-center justify-center w-full py-3 rounded-xl font-sans text-xs text-muted/60 transition-all active:scale-[0.98]"
      >
        다시 테스트하기
      </Link>
    </div>
  );
}
