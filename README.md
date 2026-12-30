# English House — LOCK-IN 450 TOEIC Trainer

Nền tảng luyện thi TOEIC mục tiêu **450+** xây dựng theo kiến trúc phân tầng chuẩn **Next.js 15 (App Router) + React 19 + TypeScript + shadcn/ui (Tailwind CSS v4 + Lucide) + PostgreSQL (Prisma 7)**.

## Kiến trúc thư mục chuẩn
```text
English_House/
├── prisma/
│   └── schema.prisma            # Schema PostgreSQL (UserProfile, VocabMastery, MistakeRecord, DailyLog)
├── prisma.config.ts             # Cấu hình Prisma 7 PostgreSQL
├── docker-compose.yml           # Khởi chạy PostgreSQL 16 cục bộ bằng 1 lệnh
├── components.json              # Cấu hình chuẩn shadcn/ui
├── .env.example                 # Mẫu biến môi trường DATABASE_URL
└── src/
    ├── app/
    │   ├── api/progress/        # REST API Route (GET, PUT, DELETE) đồng bộ PostgreSQL
    │   ├── globals.css          # Tailwind v4 + Design Tokens (4 Themes)
    │   ├── layout.tsx           # Root Layout + Google Fonts
    │   └── page.tsx             # Entry page
    ├── components/
    │   ├── ui/                  # shadcn/ui primitives (Button, Card, Badge, Input, Progress)
    │   ├── layout/              # Topbar, Sidebar
    │   ├── features/            # 7 module chức năng độc lập (Dashboard, Vocab, Part5, Part2, Dictation, Boss, Library)
    │   ├── Icons.tsx            # Wrapper chuẩn Lucide React
    │   └── EnglishHouseApp.tsx  # Orchestrator chính
    ├── hooks/
    │   └── useToeicProgress.ts  # Custom hook đồng bộ Optimistic Local + PostgreSQL
    ├── services/
    │   └── progressService.ts   # Tầng gọi API backend
    ├── lib/
    │   ├── prisma.ts            # Singleton PrismaClient + @prisma/adapter-pg
    │   ├── utils.ts             # cn() chuẩn shadcn/ui
    │   ├── storage.ts           # Fallback localStorage & ước lượng điểm TOEIC
    │   ├── audio.ts             # Web Speech API + Phím cơ + 5 chế độ Ambient
    │   └── matching.ts          # Chấm nghĩa thông minh, POS tagger, diff Chép chính tả
    ├── data/                    # Kho dữ liệu ETS (250 Từ vựng, 140 Part 5, 80 Part 2, 66 Bí kíp)
    └── types/
        └── toeic.ts             # TypeScript domain types
```

## Chạy dự án cục bộ
### 1. Chạy nhanh (không cần DB, tự lưu trình duyệt)
```bash
npm install
npm run dev
```

### 2. Chạy kèm PostgreSQL (khuyên dùng)
```bash
cp .env.example .env
docker compose up -d
npm run db:push
npm run dev
```
*(Hoặc dán chuỗi `DATABASE_URL` từ Neon / Supabase / Railway vào file `.env` rồi chạy `npm run db:push`.)*
