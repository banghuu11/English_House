# English House — LOCK-IN 450 TOEIC Trainer

Ứng dụng web học TOEIC mục tiêu **450+** theo phong cách tập trung cao độ, được tái cấu trúc chuẩn **Next.js (App Router) + React + TypeScript**.

## Tính năng chính
- **01. Tổng quan & Mục tiêu 450**: Ước lượng điểm TOEIC theo tiến độ thực tế, hệ thống Rank, Streak và Nhiệm vụ hằng ngày (lưu `localStorage`).
- **02. Từ vựng 450 (250 từ & cụm từ chuẩn ETS / 600 Essential Words)**: Flashcard 3D có ô gõ nghĩa tiếng Việt thông minh (chấp nhận không dấu, đồng nghĩa, lỗi gõ nhẹ), nhãn từ loại phân màu và phân tích từ loại từng từ trong câu ví dụ.
- **03. Bắn tỉa Part 5 (140 câu chuẩn ETS)**: 9 chuyên đề trọng tâm, tính Combo, hộp Bí kíp chuyên đề bên dưới mỗi câu, hiển thị câu hoàn chỉnh + nút nghe câu đúng.
- **04. Phản xạ Nghe Part 2 (80 câu chuẩn ETS)**: Chế độ nghe mù ẩn chữ như thi thật, đọc câu hỏi + A/B/C qua Web Speech API, phân tích bẫy lặp từ/đồng âm/trả lời gián tiếp.
- **05. Chép chính tả (330 câu TOEIC)**: Gõ lại câu tiếng Anh nghe được, tô màu xanh/đỏ từng từ đúng/thiếu, phím `Tab` nghe lại tức thì.
- **06. Đấu Boss 450 & Sổ Tay Lỗi Sai**: Bài test hỗn hợp Part 5 + Nghe Part 2 (10 câu / 20 câu bấm giờ) + tự động lưu lỗi sai để ôn lại.
- **07. Bí kíp & Tài liệu 450+ (66 mục chuẩn ETS)**: Tra nhanh cấu trúc 200 câu, bảng đuôi từ loại & ngoại lệ, 14 công thức ngữ pháp, 16 cặp Paraphrasing và 16 Collocations vàng.
- **Công cụ tập trung**: Pomodoro Timer (`25m/15m/5m`), 5 chế độ âm thanh nền (Web Audio API), âm thanh phím cơ, 4 giao diện Theme (`Cyber Lime`, `Blood Samurai`, `Matrix Hacker`, `Synthwave`), Zen Mode & thanh điều hướng thu gọn.

## Cấu trúc thư mục
```
src/
├── app/            # Next.js App Router (layout, page, globals.css)
├── components/     # Các React component tách biệt theo từng module
├── data/           # Kho dữ liệu chuẩn ETS (vocab, grammar, listening, cheatsheet)
├── lib/            # Storage, Web Audio / TTS, Vietnamese & Dictation matching, POS tagger
└── types/          # TypeScript interfaces
```

## Chạy dự án cục bộ
```bash
npm install
npm run dev
```
Mở [http://localhost:3000](http://localhost:3000).
