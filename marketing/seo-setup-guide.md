# 검색엔진 등록 가이드 (5-10분 작업)

IndexNow(네이버·빙 계열)는 이미 자동 제출 완료됨. 아래는 계정이 필요해 직접 해야 하는 두 가지.

## 1. Google Search Console (필수 — 구글 색인의 유일한 방법)

1. https://search.google.com/search-console 접속 → 구글 계정 로그인
2. "속성 추가" → **URL 접두어** 선택 → `https://philo-web.vercel.app` 입력
3. 소유 확인 방법 중 **HTML 태그** 선택 → `<meta name="google-site-verification" ...>` 코드 복사
4. 그 메타 태그를 나에게 전달 → `app/layout.tsx`에 심어드림 (또는 "HTML 파일 업로드" 방식을 선택하고 파일을 전달해도 됨)
5. 확인 완료 후 → 좌측 메뉴 **Sitemaps** → `sitemap.xml` 입력 → 제출
6. 끝. 색인까지 며칠~수주. "URL 검사" 도구로 개별 URL 색인 요청도 가능 (홈, /type, /explore 정도만)

## 2. 네이버 서치어드바이저 (한국 트래픽 절반 — 사실상 필수)

1. https://searchadvisor.naver.com 접속 → 네이버 로그인
2. 사이트 관리 → **사이트 등록** → `https://philo-web.vercel.app`
3. 소유 확인 — HTML 태그 방식 권장 → 메타 태그 전달해주시면 심어드림
4. **요청 메뉴** → 사이트맵 제출 → `https://philo-web.vercel.app/sitemap.xml`
5. 참고: IndexNow는 이미 제출했지만, 네이버는 서치어드바이저 등록이 본체입니다. IndexNow는 보조 수단

## 참고: 현재 SEO 상태

- sitemap.xml: 46개 URL (홈, 탐구 3, 연습 3, 철학자 20, 지혜 토픽, 퀴즈 결과 8 등)
- robots.txt: `/api/`, `/auth/`만 차단, sitemap 명시됨
- OG 이미지: 퀴즈 유형별·철학자별·지혜별 동적 생성됨
