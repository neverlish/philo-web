// app/profile/help/page.tsx
import { Header } from "@/components/navigation/header";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { Lightbulb, MessageCircle, PenLine, BookOpen, User } from "lucide-react";

const sections = [
  {
    icon: Lightbulb,
    title: "오늘의 질문으로 시작하기",
    description: "홈 첫 화면의 질문은 로그인도 고민 고백도 없이 시작할 수 있어요. 장면을 따라가며 처음 든 생각을 살펴보고, 다른 관점을 만나봅니다.",
  },
  {
    icon: MessageCircle,
    title: "마음에 걸리는 일이 있다면",
    description: "내 이야기를 나누고 싶을 때는 대화하며 생각하거나, 정리된 관점을 읽는 쪽을 직접 고를 수 있어요. 로그인하지 않아도 미리 경험할 수 있습니다.",
  },
  {
    icon: PenLine,
    title: "오늘의 한 장 남기기",
    description: "탐구나 읽기가 끝나면 남은 것 하나를 골라 한 줄로 남길 수 있어요. 생각이 바뀌지 않아도, 판단을 미뤄도 괜찮습니다. 고르지 않고 마치는 것도 충분한 끝맺음이에요.",
  },
  {
    icon: BookOpen,
    title: "생각의 흔적에서 다시 만나기",
    description: "남긴 한 줄은 이 브라우저에만 보관돼요. 생각의 흔적 페이지에서 다시 읽고, 다음 방문 때 홈에서 '지금도 비슷한가요?'라는 물음으로 다시 만날 수 있어요.",
  },
  {
    icon: User,
    title: "로그인하면 달라지는 것",
    description: "로그인해서 받은 철학적 처방과 다짐, 회고는 계정에 저장되는 별도 기록입니다. 기기를 바꿔도 이어지지만, 브라우저에 남긴 한 줄과 섞이지 않아요.",
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-background shadow-2xl">
      <Header title="도움말" showBack showSearch={false} />

      <main className="flex-1 px-6 pt-4 pb-32 overflow-y-auto">
        <p className="text-sm text-muted leading-relaxed mb-8">
          오늘의철학은 질문 하나를 직접 경험하고, 작지만 내 말로 설명할 수 있는 발견을 가져가는 앱입니다.
        </p>

        <div className="space-y-6">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.title} className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-foreground mb-1">{section.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{section.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
