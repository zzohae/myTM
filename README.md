# 뭐해야됨?

> **"시간이 지정된 '일정'과 마감 기한이 있는 '할 일'을 한눈에 관리하고, 나태함을 정직하게 마주하는 개인 맞춤형 스케줄러"**
> 
> 구글 캘린더나 일반 투두(Todo) 앱에서 아쉬웠던 점들을 보완하여, 사용자의 실제 출퇴근·생활 루틴에 맞춘 자동 브리핑과 반복 미완료 경고 시스템을 제공하는 1인 맞춤형 PWA 웹앱입니다.

---

## 주요 기능

- **하이브리드 대시보드** — PC: 주간 타임라인 + 월간 달력 / 모바일: 일간 뷰
- **폴더(그룹)** — 개인·학교·회사 대분류 + 소분류
- **반복 할 일** — 매일 / 요일 / 매월
- **미루기 경고** — 반복 할 일 최근 3회 중 2회 이상 미완료 시 강조
- **과부하 알림** — 3일 연속 일정 밀도 8점 이상이면 휴식 권장
- **메모 보드** — 텍스트·이미지 메모
- **PWA** — 홈 화면 추가, 오프라인 캐시(기본)

> 푸시 알림·브리핑 cron은 아직 집계만 동작합니다. (발송 미구현)

---

## 기술 스택

Next.js (App Router) · Tailwind CSS v4 · Supabase · Vercel

---

## 빠른 시작 (로컬)

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev
```

[http://localhost:3000](http://localhost:3000) — Supabase 설정 전에는 로그인·데이터 기능이 동작하지 않습니다.

---

## Supabase 설정

### 1. 프로젝트 생성

[supabase.com](https://supabase.com)에서 프로젝트를 만들고 `.env.local`에 URL·anon key를 넣습니다.

### 2. Auth 설정

| 항목 | 값 |
|------|-----|
| Providers → Email | 활성화 |
| Minimum password length | **6** (PIN 6자리용) |

### 3. Storage

버킷 **`memo-images`** 생성 (Public)

### 4. SQL 실행 (순서)

Supabase Dashboard → **SQL Editor**

1. **`supabase/schema.sql`** — 필수, 1회
2. **`supabase/seed-mock.sql`** — 선택, 테스트 데이터

### 5. 환경 변수

`.env.example`을 참고해 `.env.local`을 채웁니다.

| 변수 | 필수 | 설명 |
|------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | 가입(이메일 확인 생략)·계정 삭제 |
| `NEXT_PUBLIC_APP_URL` | 배포 시 | `https://your-domain.com` |
| `NEXT_PUBLIC_ALLOW_SIGNUP` | | `true` → 첫 가입 후 `false` 권장 |
| `CRON_SECRET` | 배포 시 | cron 엔드포인트 보호 |
| `NEXT_PUBLIC_AUTH_EMAIL_DOMAIN` | | 기본 `mh.local` (username 로그인용) |

### 6. 앱에서 가입

1. `/signup` — 아이디(3~20자, 영소문자·숫자·_) + PIN 6자리
2. 로그인 후 `+` 버튼으로 할 일·일정 추가

---

## 배포 (Vercel)

```bash
npm run build   # 로컬에서 먼저 확인
```

1. GitHub 연동 후 Vercel에 배포
2. Environment Variables에 `.env.local`과 동일하게 설정 (`NEXT_PUBLIC_APP_URL`은 배포 URL)
3. 가입 완료 후 `NEXT_PUBLIC_ALLOW_SIGNUP=false`로 재배포
4. `CRON_SECRET` 설정 (미설정 시 `/api/cron/briefing` 공개)

`vercel.json`에 브리핑 cron 스케줄이 포함되어 있습니다 (UTC 기준).


---

## 앱 사용법

| 화면 | 설명 |
|------|------|
| **홈** | 달력·오늘 일정/할 일, 과부하 알림 |
| **폴더** | 카테고리별 일정·할 일 목록 |
| **메모** | 자유 메모·이미지 |
| **설정** | 테마, 알림 시간(로컬), 계정 삭제 |


---

## 개발 명령

```bash
npm run dev        # 개발 서버
npm run build      # 프로덕션 빌드
npm run lint       # ESLint
npm run typecheck  # tsc
```

---

## 라이선스

개인 프로젝트 — 현재 라이선스 미정
