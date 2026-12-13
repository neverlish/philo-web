// app/profile/page.tsx
import type { Metadata } from 'next'
import { BottomNav } from "@/components/navigation/bottom-nav";

export const metadata: Metadata = { robots: { index: false, follow: false } }
import { Header } from "@/components/navigation/header";
import { LoginInviteButton } from "@/components/auth/login-invite-button";
import { createClient } from "@/lib/supabase/server-auth";
import { Settings, HelpCircle, Shield, ChevronRight, User, Feather, Compass } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { StreakCard } from "@/components/profile/streak-card";
import { getRecentDaysKST, toKSTDateString, getFirstDayOfMonthKST, getKSTMonthName } from "@/lib/date";
import { calculateStreak } from "@/lib/streak";

function MenuList({ items }: { items: { icon: LucideIcon; label: string; description: string; href: string }[] }) {
  return (
    <div className="w-full space-y-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="w-full flex items-center gap-4 p-4 bg-card border border-border rounded-xl hover:border-primary/30 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
              <Icon className="w-5 h-5 text-foreground" strokeWidth={1.5} />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-foreground mb-0.5">{item.label}</p>
              <p className="text-xs text-muted">{item.description}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted" />
          </Link>
        );
      })}
    </div>
  );
}

const baseMenuItems = [
  { icon: Feather, label: "생각의 흔적", description: "이 브라우저에 남긴 한 줄들", href: "/thoughts" },
  { icon: HelpCircle, label: "도움말", description: "앱 사용 가이드", href: "/profile/help" },
  { icon: Shield, label: "개인정보 처리방침", description: "데이터 처리 정책", href: "/profile/privacy" },
  { icon: Settings, label: "설정", description: "앱 설정", href: "/profile/settings" },
]

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col max-w-md mx-auto bg-background shadow-2xl">
        <Header title="프로필" />
        <main className="flex-1 px-6 pt-2 pb-32 overflow-y-auto">
          <div className="w-full py-6 mb-4">
            <div className="bg-card border border-border rounded-xl p-5">
              <h2 className="font-serif text-lg text-foreground mb-2">로그인하지 않아도 괜찮아요</h2>
              <p className="text-sm text-muted leading-relaxed mb-4">
                질문 탐구와 생각의 흔적은 그대로 사용할 수 있어요. 로그인하면 고민에 대한 처방과 다짐, 성찰이 계정에 저장되어 기기를 바꿔도 이어집니다.
              </p>
              <LoginInviteButton />
            </div>
          </div>
          <MenuList items={baseMenuItems} />
          <div className="w-full mt-8 text-center">
            <p className="text-xs text-muted">오늘의철학 v1.0.0</p>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  const user = session.user;

  const firstDayOfMonth = getFirstDayOfMonthKST();
  // Server Component — Date.now runs once per request, not per client render.
  // eslint-disable-next-line react-hooks/purity
  const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();

  const [
    { count: intentionCount },
    { count: prescriptionCount },
    { data: checkIns },
    { data: monthlyPrescriptions },
    { data: weeklyReflections },
    { count: monthlyIntentionCount },
    { count: monthlyReflectionCount },
  ] = await Promise.all([
    supabase
      .from("ai_prescriptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .not("user_intention", "is", null),
    supabase
      .from("ai_prescriptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("check_ins")
      .select("check_in_date")
      .eq("user_id", user.id),
    supabase
      .from("ai_prescriptions")
      .select("id, philosopher_name, title, created_at")
      .eq("user_id", user.id)
      .gte("created_at", firstDayOfMonth)
      .order("created_at", { ascending: true }),
    supabase
      .from("prescription_reflections")
      .select("created_at")
      .eq("user_id", user.id)
      .gte("created_at", eightDaysAgo),
    supabase
      .from("ai_prescriptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .not("user_intention", "is", null)
      .gte("created_at", firstDayOfMonth),
    supabase
      .from("prescription_reflections")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", firstDayOfMonth),
  ]);

  const streak = calculateStreak((checkIns ?? []).map((c) => c.check_in_date));

  const last7DaysSet = new Set(getRecentDaysKST(7));
  const weeklyReflectionDays = new Set(
    (weeklyReflections ?? [])
      .filter((r) => r.created_at != null)
      .map((r) => {
        return toKSTDateString(r.created_at!);
      })
      .filter((d) => last7DaysSet.has(d))
  ).size;

  const last7Days = getRecentDaysKST(7);

  const monthName = getKSTMonthName();
  const monthlyCount = monthlyPrescriptions?.length ?? 0;

  const philosopherCounts: Record<string, number> = {};
  for (const p of (monthlyPrescriptions ?? [])) {
    philosopherCounts[p.philosopher_name] = (philosopherCounts[p.philosopher_name] ?? 0) + 1;
  }
  const topPhilosopher = Object.entries(philosopherCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const { data: featuredIntention } = await supabase
    .from("ai_prescriptions")
    .select("id")
    .eq("user_id", user.id)
    .not("user_intention", "is", null)
    .gte("created_at", firstDayOfMonth)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  type MenuItem = {
    icon: LucideIcon;
    label: string;
    description: string;
    href: string;
  };

  const menuItems: MenuItem[] = [
    baseMenuItems[0],
    { icon: Compass, label: "탐색", description: "받은 처방과 성찰의 흐름", href: "/journey" },
    ...baseMenuItems.slice(1),
  ];

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-background shadow-2xl">
      <Header title="프로필" />

      <main className="flex-1 px-6 pt-2 pb-32 overflow-y-auto">
        {/* Profile Section */}
        <div className="w-full py-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center overflow-hidden">
              {user.user_metadata?.avatar_url ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-primary" strokeWidth={1.5} />
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-medium text-foreground mb-1">
                {user.user_metadata?.full_name || user.user_metadata?.name || "철학하는 사람"}
              </h2>
              <p className="text-sm text-muted">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="w-full mb-8">
          <div className="grid grid-cols-3 gap-4">
            <Link href="/saved" className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 transition-colors">
              <p className="text-2xl font-serif font-normal text-primary mb-1">{intentionCount ?? 0}</p>
              <p className="text-xs text-muted">다짐한 처방</p>
            </Link>
            <Link href="/saved" className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 transition-colors">
              <p className="text-2xl font-serif font-normal text-primary mb-1">{prescriptionCount ?? 0}</p>
              <p className="text-xs text-muted">받은 처방</p>
            </Link>
            <StreakCard
              streak={streak}
              checkInDates={(checkIns ?? []).map((c) => c.check_in_date)}
              last7Days={last7Days}
            />
          </div>
          <div className="mt-3 bg-card border border-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">이번 주 실천</p>
              <p className="text-xs text-muted">7일 중 성찰 완료한 날</p>
            </div>
            <p className="text-2xl font-serif font-normal text-primary">
              {weeklyReflectionDays}<span className="text-sm text-muted font-sans">/7</span>
            </p>
          </div>
        </div>

        {/* Monthly Report */}
        {monthlyCount > 0 && (
          <div className="w-full mb-8">
            <div className="bg-card border border-border rounded-xl p-5">
              <p className="text-xs font-medium tracking-widest text-muted mb-4">{monthName}의 나</p>
              <div className="flex items-center gap-4 mb-4 text-sm text-foreground">
                <span>고민 <strong>{monthlyCount}회</strong></span>
                <span className="text-muted">·</span>
                <span>다짐 <strong>{monthlyIntentionCount ?? 0}개</strong></span>
                <span className="text-muted">·</span>
                <span>연속 <strong>{streak}일</strong></span>
              </div>
              {(monthlyIntentionCount ?? 0) > 0 && (
                <p className="text-sm text-foreground mb-3">
                  다짐 <strong>{monthlyIntentionCount}개</strong> 중 성찰 완료 <strong>{monthlyReflectionCount ?? 0}개</strong>
                </p>
              )}
              {topPhilosopher && (
                <p className="text-sm text-foreground mb-2">
                  가장 많이 만난 철학자: <strong>{topPhilosopher}</strong>
                </p>
              )}
              {featuredIntention?.id && (
                <Link
                  href={`/prescription/ai/${featuredIntention.id}`}
                  className="inline-flex items-center gap-1 text-sm text-primary mt-2 hover:underline"
                >
                  대표 처방 보기 →
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Menu Items */}
        <MenuList items={menuItems} />

        {/* Version Info */}
        <div className="w-full mt-8 text-center">
          <p className="text-xs text-muted">오늘의철학 v1.0.0</p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
