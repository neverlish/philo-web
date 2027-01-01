// components/navigation/header.tsx
"use client";

import { Search, User, LogOut, ArrowLeft, Eclipse } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthProvider";
import { LoginModal } from "@/components/auth/LoginModal";

interface HeaderProps {
  title?: string;
  showSearch?: boolean;
  showBack?: boolean;
  cover?: boolean;
}

export function Header({ title, showSearch = true, showBack, cover }: HeaderProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <>
      <header className={cover ? "flex items-center justify-between" : "flex items-center justify-between px-5 py-3 sticky top-0 z-20 bg-background/95 backdrop-blur-sm"}>
        {showBack ? (
          <button
            onClick={() => router.back()}
            aria-label="뒤로 가기"
            className="flex size-9 items-center justify-center rounded-full hover:bg-black/5 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={1.5} />
          </button>
        ) : cover ? (
          <Eclipse aria-hidden size={24} strokeWidth={1.4} />
        ) : (
          <div className="w-9" />
        )}
        {title && (
          <span className={cover ? "ml-2 flex-1 font-serif text-xl font-medium tracking-wide" : "text-base font-serif font-medium tracking-wide text-center flex-1"}>
            {title}
          </span>
        )}
        <div className="flex items-center gap-1">
          {showSearch && (
            <button
              type="button"
              onClick={() => router.push("/search")}
              aria-label="검색"
              className="flex size-9 items-center justify-center rounded-full hover:bg-black/5 transition-colors"
            >
              <Search className="w-5 h-5" strokeWidth={1.5} />
            </button>
          )}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-label="사용자 메뉴"
                aria-expanded={isUserMenuOpen}
                className="flex size-9 items-center justify-center rounded-full hover:bg-black/5 transition-colors"
              >
                {user.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt="Avatar"
                    className="w-7 h-7 rounded-full"
                  />
                ) : (
                  <User className="w-5 h-5" strokeWidth={1.5} />
                )}
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white text-foreground rounded-lg shadow-lg border py-2 z-30">
                  <div className="px-4 py-2 border-b">
                    <p className="font-medium text-sm truncate">
                      {user.user_metadata?.full_name || user.email}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      signOut();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    로그아웃
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setIsLoginModalOpen(true)}
              aria-label="로그인"
              className="flex size-9 items-center justify-center rounded-full hover:bg-black/5 transition-colors"
            >
              <User className="w-5 h-5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </header>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </>
  );
}
