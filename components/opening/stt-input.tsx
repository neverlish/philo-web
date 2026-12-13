// components/opening/stt-input.tsx
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Mic, PenLine } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase/client";
import { usePostHog } from 'posthog-js/react'
import { getTodayKST } from "@/lib/date"
import { trackConcernEntry, type ConcernMode } from "@/lib/posthog/concern-entry-events"

type Status = "idle" | "listening" | "choose" | "generating" | "noInput" | "error";

const PROCESSING_NOTE = '고민은 AI에 보내 처리해요. 대화는 저장하지 않으며, 화면을 떠나면 사라져요.';

export function STTInput() {
  const [status, setStatus] = useState<Status>("idle");
  const [transcript, setTranscript] = useState("");
  const [textMode, setTextMode] = useState(false);
  const [textInput, setTextInput] = useState("");
  const transcriptRef = useRef("");
  const router = useRouter();
  const { user } = useAuth();
  const posthog = usePostHog()

  const saveCheckIn = async (): Promise<null> => {
    if (!user) return null;
    const today = getTodayKST();
    await supabase.from("check_ins").upsert(
      { user_id: user.id, check_in_date: today, checked_in_at: new Date().toISOString() },
      { onConflict: "user_id,check_in_date", ignoreDuplicates: true }
    );
    return null;
  };

  const generatePrescription = async (concern: string, inputMethod: 'voice' | 'text') => {
    posthog?.capture('concern_submitted', {
      concern_length: concern.length,
      input_method: inputMethod,
      is_logged_in: !!user,
    });
    setStatus("generating");
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 30000);
    try {
      if (user) {
        const res = await fetch('/api/prescription/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ concern }),
          signal: request.signal,
        });
        if (!res.ok) throw new Error();
        const { prescriptionId } = await res.json();
        if (typeof prescriptionId !== 'string' || !prescriptionId) throw new Error();
        router.push(`/prescription/ai/${prescriptionId}`);
      } else {
        const res = await fetch('/api/prescription/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ concern }),
          signal: request.signal,
        });
        if (!res.ok) throw new Error();
        const { prescription: p } = await res.json();
        if (![p?.title, p?.subtitle, p?.philosopher?.name, p?.philosopher?.school, p?.philosopher?.era, p?.quote?.text, p?.quote?.meaning, p?.quote?.application].every(value => typeof value === 'string' && value.trim())) throw new Error();
        sessionStorage.setItem('previewPrescription', JSON.stringify({ ...p, concern }));
        router.push('/preview/prescription');
      }
    } catch {
      setStatus('error');
    } finally {
      clearTimeout(timeout);
    }
  };

  const skip = () => {
    posthog?.capture('checkin_skipped', { step: 'input' });
    saveCheckIn().finally(() => {
      router.push("/");
    });
  };

  const startListening = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      setTextMode(true);
      return;
    }

    transcriptRef.current = "";
    setTranscript("");

    type RecognitionInstance = {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onstart: () => void;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onend: () => void;
      start: () => void;
    };
    type RecognitionConstructor = new () => RecognitionInstance;
    const speechWindow = window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
    const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) { setTextMode(true); return; }
    const recognition = new SpeechRecognition();

    recognition.lang = "ko-KR";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setStatus("listening");
      posthog?.capture('stt_started');
    };

    recognition.onresult = (event) => {
      const result = event.results[0][0].transcript;
      transcriptRef.current = result;
      setTranscript(result);
    };

    recognition.onend = () => {
      if (!transcriptRef.current) {
        setStatus("noInput");
        return;
      }
      setStatus("choose");
    };

    recognition.start();
  };

  const chooseMode = (mode: ConcernMode, concern: string, inputMethod: 'voice' | 'text') => {
    trackConcernEntry('concern_entry_submitted', mode, 'opening_input');
    if (mode === 'dialogue') {
      sessionStorage.setItem('dialogueConcern', concern);
      saveCheckIn().finally(() => router.push('/preview/dialogue'));
    } else {
      saveCheckIn().then(() => generatePrescription(concern, inputMethod));
    }
  };

  const resetInput = () => {
    transcriptRef.current = "";
    setTranscript("");
    setStatus("idle");
  };

  const isActive = status === "listening" || status === "choose" || status === "generating";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-10 text-center bg-background">
      {/* Visual Symbol */}
      <div className="mb-12">
        <div className="w-8 h-8 opacity-40 text-primary">
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
      </div>

      {/* Text Display (voice mode) */}
      {!textMode && (
        <div className="relative mb-20 min-h-[80px] flex items-center justify-center">
          {transcript ? (
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-3xl md:text-4xl text-foreground leading-relaxed"
            >
              {transcript}
            </motion.h1>
          ) : status === "noInput" ? (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg text-muted leading-relaxed"
            >
              목소리가 들리지 않았어요.<br />다시 한번 말씀해주세요.
            </motion.p>
          ) : (
            <motion.h1
              initial={{ opacity: 1 }}
              animate={{ opacity: 0.5 }}
              transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse" }}
              className="font-serif text-3xl md:text-4xl text-foreground leading-relaxed"
            >
              인간관계가 너무 힘들어요
            </motion.h1>
          )}
        </div>
      )}

      <AnimatePresence mode="wait">
        {textMode ? (
          /* Text Input Mode */
          <motion.div
            key="text"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="w-full max-w-sm mb-8"
          >
            <textarea
              autoFocus
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="지금 마음에 있는 이야기를 써주세요"
              disabled={isActive}
              rows={4}
              className="w-full resize-none rounded-2xl border border-border bg-card px-5 py-4 text-base text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 font-serif leading-relaxed"
            />
            <div className="mt-3 space-y-2">
              <button
                onClick={() => chooseMode('dialogue', textInput.trim(), 'text')}
                disabled={!textInput.trim() || isActive}
                className="w-full py-3 rounded-2xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40 transition-opacity"
              >
                대화하며 생각하기
              </button>
              <button
                onClick={() => chooseMode('reading', textInput.trim(), 'text')}
                disabled={!textInput.trim() || isActive}
                className="w-full py-3 rounded-2xl border border-primary/30 text-sm font-medium text-foreground disabled:opacity-40 transition-opacity"
              >
                {status === "generating" ? "준비 중..." : "정리된 관점 읽기"}
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-muted">{PROCESSING_NOTE}</p>
            <button
              onClick={() => setTextMode(false)}
              disabled={isActive}
              className="mt-3 text-xs text-muted hover:text-foreground transition-colors"
            >
              음성으로 돌아가기
            </button>
          </motion.div>
        ) : (
          /* Voice Input Mode */
          <motion.div
            key="voice"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center"
          >
            {/* STT Button */}
            <div className="relative flex items-center justify-center mb-10">
              <motion.div
                className={`absolute w-32 h-32 bg-primary/10 rounded-full ${status === "listening" ? "animate-ping" : ""}`}
              />
              <motion.div
                className={`absolute w-28 h-28 bg-primary/20 rounded-full ${status === "listening" ? "animate-pulse" : ""}`}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startListening}
                disabled={isActive}
                className="relative w-24 h-24 bg-gradient-to-br from-stone-100 to-stone-200 rounded-full shadow-lg flex items-center justify-center border border-border disabled:opacity-50"
              >
                <Mic className="w-10 h-10 text-primary" strokeWidth={2} />
              </motion.button>
            </div>

            <p className="text-sm font-medium text-primary mb-6">
              {status === "listening" ? "듣고 있어요..." : status === "generating" ? "잘 들었어요" : "눌러서 이야기하기"}
            </p>

            {/* Text input toggle */}
            {!isActive && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                onClick={() => { setTextMode(true); posthog?.capture('text_mode_selected'); }}
                className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors"
              >
                <PenLine className="w-3.5 h-3.5" />
                글로 써도 돼요
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mode choice after voice input */}
      {status === "choose" && !textMode && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <p className="mb-4 text-sm text-muted">이 이야기를 어떻게 살펴볼까요?</p>
          <div className="space-y-2">
            <button
              onClick={() => chooseMode('dialogue', transcriptRef.current, 'voice')}
              className="w-full py-3 rounded-2xl bg-primary text-primary-foreground text-sm font-medium transition-opacity"
            >
              대화하며 생각하기
            </button>
            <button
              onClick={() => chooseMode('reading', transcriptRef.current, 'voice')}
              className="w-full py-3 rounded-2xl border border-primary/30 text-sm font-medium text-foreground transition-opacity"
            >
              정리된 관점 읽기
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-muted">{PROCESSING_NOTE}</p>
          <button
            onClick={resetInput}
            className="mt-4 text-xs text-muted hover:text-foreground transition-colors underline underline-offset-4"
          >
            다시 입력하기
          </button>
        </motion.div>
      )}

      {/* Generating feedback */}
      {status === "generating" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 flex flex-col items-center gap-4"
        >
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
          <p className="text-sm text-muted">이야기에 맞는 관점을 준비하고 있어요...</p>
        </motion.div>
      )}

      {/* Error feedback */}
      {status === "error" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 flex flex-col items-center gap-4"
        >
          <p className="text-sm text-destructive">관점을 준비하지 못했어요.<br />입력은 그대로 남아 있으니 잠시 후 다시 시도해주세요.</p>
          <button
            onClick={() => setStatus("idle")}
            className="text-xs text-muted hover:text-foreground transition-colors underline underline-offset-4"
          >
            다시 시도하기
          </button>
        </motion.div>
      )}

      {/* Skip button */}
      {!isActive && status !== "error" && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          onClick={skip}
          className="mt-10 text-xs text-muted hover:text-foreground transition-colors underline underline-offset-4"
        >
          오늘은 넘기기
        </motion.button>
      )}

      {/* Page Indicator */}
      <div className="fixed bottom-10 w-full flex justify-center space-x-2">
        <div className="w-1.5 h-1.5 rounded-full bg-muted" />
        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
        <div className="w-1.5 h-1.5 rounded-full bg-muted" />
      </div>
    </div>
  );
}
