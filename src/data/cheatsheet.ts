import type { CheatSheetSection } from '@/types/toeic';

// Tài liệu Bí kíp TOEIC 450-550+ đối chiếu chuẩn đề thi chính thức ETS (Format mới 200 câu)
export const CHEATSHEET_SECTIONS: CheatSheetSection[] = [
  {
    id: 'cs-format',
    filter: 'Cấu trúc & 450',
    tag: 'CHUẨN ETS // FORMAT 200 CÂU',
    title: 'Cấu trúc đề thi chính thức ETS & Con số đạt chuẩn 450+',
    items: [
      { k: 'Tổng quan đề thi (120 phút)', v: '200 câu trắc nghiệm, thang điểm 10–990 (Listening 5–495 + Reading 5–495). KHÔNG trừ điểm câu sai → tuyệt đối không để trống phiếu trả lời!' },
      { k: 'Listening: 100 câu (~45 phút)', v: 'Part 1: 6 câu (Q1–6) • Part 2: 25 câu (Q7–31) • Part 3: 39 câu / 13 hội thoại (Q32–70) • Part 4: 30 câu / 10 bài nói (Q71–100).' },
      { k: 'Reading: 100 câu (75 phút)', v: 'Part 5: 30 câu (Q101–130) • Part 6: 16 câu / 4 đoạn (Q131–146) • Part 7: 54 câu / đoạn đơn, đôi, ba (Q147–200).' },
      { k: 'Số câu đúng để đạt 450+ tổng', v: 'Theo bảng quy đổi ETS chuẩn: cần khoảng 42–45 câu đúng Listening (~225–240đ) + 40–44 câu đúng Reading (~210–225đ) = chỉ cần đúng ~85–90 / 200 câu!' },
      { k: 'Phân bổ mục tiêu thông minh', v: 'Part 1 (5/6) + Part 2 (16/25) + Part 3-4 (24/69) = 45 câu Nghe. Part 5 (20/30) + Part 6 (8/16) + Part 7 bài đơn (17/54) = 45 câu Đọc → Chắc chắn vượt 450–500!' },
      { k: 'Quản lý 75 phút Reading', v: 'Part 5: tối đa 10–12 phút (~20 giây/câu) • Part 6: tối đa 8 phút • Part 7: dành 55 phút, ưu tiên làm hết các bài đơn ngắn (Email, Thông báo, Tin nhắn) trước.' }
    ]
  },
  {
    id: 'cs-wordform',
    filter: 'Từ loại 3 giây',
    tag: 'PART 5 // GIẢI 3 GIÂY',
    title: 'Bảng Đuôi Từ Loại, 5 Vị Trí Vàng & Ngoại Lệ Bẫy ETS',
    items: [
      { k: 'Đuôi DANH TỪ (Noun)', v: '-tion / -sion (information, decision), -ment (agreement), -ity (facility), -ance / -ence (maintenance), -ness (awareness), -er / -or / -ist / -ant (applicant, supervisor).' },
      { k: 'Đuôi TÍNH TỪ (Adj)', v: '-able / -ible (reliable, eligible), -ive (informative), -al (annual, financial), -ous (various), -ful / -less (helpful), -ic (economic).' },
      { k: 'Đuôi TRẠNG TỪ (Adv)', v: 'Tính từ + -ly (efficiently, significantly, promptly, conveniently).' },
      { k: 'NGOẠI LỆ BẪY #1: Đuôi -al là DANH TỪ', v: 'proposal (đề xuất), arrival (sự đến), approval (sự duyệt), renewal (gia hạn), manual (sách hướng dẫn), terminal (nhà ga), individual (cá nhân) → Đều là DANH TỪ!' },
      { k: 'NGOẠI LỆ BẪY #2: Đuôi -ly là TÍNH TỪ', v: 'friendly (thân thiện), timely (kịp thời), costly (đắt đỏ), likely (có khả năng), daily / weekly / monthly / quarterly → Là TÍNH TỪ (không phải trạng từ)!' },
      { k: 'Vị trí 1: a / an / the / my / your / their + ___', v: 'Điền DANH TỪ (nếu sau chỗ trống đã có sẵn Danh từ thì điền TÍNH TỪ để bổ nghĩa).' },
      { k: 'Vị trí 2: Động từ thường + ___', v: 'Điền TRẠNG TỪ (-ly). VD: work efficiently, increase significantly, speak briefly.' },
      { k: 'Vị trí 3: be / become / remain / seem + ___', v: 'Điền TÍNH TỪ (hoặc Trạng từ nếu sau đó đã có sẵn Tính từ/V3, VD: is conveniently located).' }
    ]
  },
  {
    id: 'cs-grammar',
    filter: 'Ngữ pháp tủ',
    tag: 'PART 5 & 6 // TỦ ETS',
    title: '14 Công thức Ngữ pháp & Giới từ ra thi gần như mọi đề ETS',
    items: [
      { k: 'IN / ON / AT (Thời gian)', v: 'AT + giờ cụ thể (at 9:30) • ON + Thứ/Ngày (on Monday morning, on May 5) • IN + Tháng/Năm/Mùa (in July, in 2026).' },
      { k: 'BY vs UNTIL', v: 'BY + hạn chót (submit by Friday = chậm nhất thứ Sáu) • UNTIL + hành động kéo dài liên tục (open until 8 PM).' },
      { k: 'DURING vs WHILE', v: 'DURING + Cụm Danh từ (during the presentation) • WHILE + Mệnh đề S+V hoặc V-ing (while waiting).' },
      { k: 'DESPITE vs ALTHOUGH', v: 'DESPITE / IN SPITE OF + Cụm Danh từ (Despite the rain) • ALTHOUGH / EVEN THOUGH + Mệnh đề S+V.' },
      { k: 'BECAUSE OF vs BECAUSE', v: 'BECAUSE OF / DUE TO / OWING TO + Cụm Danh từ • BECAUSE / SINCE / AS + Mệnh đề S+V.' },
      { k: 'Sau Giới từ + V-ing', v: 'for assisting, without notifying, by calling. Bẫy tủ: look forward to + V-ing, prior to + V-ing/N, be committed to + V-ing.' },
      { k: 'The number of vs A number of', v: 'The number of + N số nhiều → V SỐ ÍT (has/is) • A number of + N số nhiều → V SỐ NHIỀU (have/are).' },
      { k: 'Each / Every + N ít', v: 'Every employee IS... / Each of the conference rooms IS... → Luôn chia ĐỘNG TỪ SỐ ÍT!' },
      { k: 'Another vs Other vs Others', v: 'Another + N đếm được số ít (another cup) • Other + N số nhiều (other options) • Others = đứng độc lập không có N sau.' },
      { k: 'Cặp liên từ song song', v: 'Both A AND B • Either A OR B • Neither A NOR B (chia V theo B) • Not only A BUT ALSO B.' },
      { k: 'Thì Hiện tại hoàn thành', v: 'Thấy "since + mốc thời gian", "for + khoảng thời gian", "over the past/last + ..." → Chốt have/has + V3/ed.' },
      { k: 'Bị động với Modal Verb', v: 'Chủ ngữ là VẬT + không có tân ngữ sau chỗ trống + must/should/will/can → chọn "be + V3/ed" (must be submitted).' },
      { k: 'So sánh hơn / So sánh nhất', v: 'Có "than" → Adj-er / more + Adj • Có "the ___ ... ever / in the region" → the Adj-est / the most + Adj.' },
      { k: 'Đại từ phản thân (by + -self)', v: 'Chủ ngữ tự làm một mình: by himself / by herself / by themselves, hoặc nhấn mạnh cuối câu khi đã đủ S + V + O.' }
    ]
  },
  {
    id: 'cs-listening',
    filter: 'Bẫy Listening',
    tag: 'PART 1, 2, 3, 4 // NGHE',
    title: 'Chiến thuật né 6 cái bẫy kinh điển của ETS Listening',
    items: [
      { k: 'Part 1: Bẫy "is being + V3"', v: 'Tranh KHÔNG CÓ NGƯỜI mà băng đọc "is being cleaned / is being parked" → SAI 100%! Tranh không người chỉ dùng trạng thái tĩnh "is parked / has been stacked".' },
      { k: 'Part 2: Bẫy Lặp từ & Đồng âm', v: 'Nghe "copy machine" → đáp án "ten copies"; "book a flight" → "great book"; "contract" → "contact"; "projector" → "project" ⇒ 90% là BẪY!' },
      { k: 'Part 2: Yes/No trên câu Wh- & OR', v: 'Câu hỏi bắt đầu bằng Who/Where/When/Why/How hoặc có chữ OR (A or B) KHÔNG BAO GIỜ trả lời Yes/No.' },
      { k: 'Part 2: "Why don’t we..."', v: 'Đây là LỜI ĐỀ NGHỊ (không hỏi lý do) → Loại đáp án có "Because", chọn "That sounds great / Good idea".' },
      { k: 'Part 2: Tuyệt chiêu Đáp án Gián tiếp', v: 'Nghe thấy "I’m not sure", "Let me check", "Ask Ms. ...", "It hasn’t been decided yet", "Check the website" → Tỉ lệ ĐÚNG cực cao trong đề ETS mới!' },
      { k: 'Part 3 & 4: Quy tắc 3 bước', v: 'Đọc trước 3 câu hỏi (gạch chân từ khóa Who/Where/What) trước khi băng đọc → Bắt thứ tự thông tin từ trên xuống dưới (câu 1 ở đầu, câu 2 ở giữa, câu 3 ở cuối bài).' }
    ]
  },
  {
    id: 'cs-paraphrase',
    filter: 'Paraphrasing ETS',
    tag: 'PART 3, 4 & 7 // BẮT ĐỒNG NGHĨA',
    title: '16 Cặp Paraphrasing (Biến tấu từ) ETS dùng nhiều nhất',
    items: [
      { k: 'Postpone / Delay', v: '→ Put off / Push back / Move back / Reschedule to a later date (Hoãn, dời lịch).' },
      { k: 'Cancel', v: '→ Call off / Drop / Discontinue (Hủy bỏ, ngừng cung cấp).' },
      { k: 'Immediately / Soon', v: '→ Right away / Promptly / Shortly / As soon as possible (Ngay lập tức).' },
      { k: 'Free of charge', v: '→ Complimentary / At no extra cost / No fee (Miễn phí).' },
      { k: 'Discount', v: '→ Price reduction / Markdown / Special offer / On sale (Giảm giá).' },
      { k: 'Stopped working / Broken', v: '→ Out of order / Malfunctioning / Needs repair (Thiết bị hỏng, trục trặc).' },
      { k: 'Factory / Plant', v: '→ Production facility / Industrial site (Nhà máy, cơ sở sản xuất).' },
      { k: 'Hire / Recruit', v: '→ Bring on new staff / Fill a position / Expand the team (Tuyển dụng).' },
      { k: 'Resign / Quit', v: '→ Step down / Leave the company (Từ chức, nghỉ việc).' },
      { k: 'Mandatory / Required', v: '→ Obligatory / Compulsory / Must attend (Bắt buộc).' },
      { k: 'Book a table / hotel', v: '→ Make a reservation / Reserve a spot (Đặt chỗ trước).' },
      { k: 'Fill out a form', v: '→ Complete a form / Submit details online (Điền biểu mẫu).' },
      { k: 'Read the manual', v: '→ Consult an instruction book / Review the guide (Xem sách hướng dẫn).' },
      { k: 'Receipt / Invoice', v: '→ Proof of purchase / Bill / Statement (Biên lai, hóa đơn).' },
      { k: 'Take place / Be held', v: '→ Occur / Be hosted / Scheduled at (Diễn ra, được tổ chức).' },
      { k: 'Customer questionnaire', v: '→ Customer survey / Feedback form (Khảo sát khách hàng).' }
    ]
  },
  {
    id: 'cs-collocations',
    filter: 'Collocations vàng',
    tag: 'PART 5 & 6 // NHÌN LÀ CHỌN',
    title: '16 Cụm từ cố định (Collocations) vàng trong đề ETS',
    items: [
      { k: 'comply WITH = abide BY = adhere TO', v: 'Tuân thủ (luật lệ, quy định, tiêu chuẩn an toàn).' },
      { k: 'be responsible FOR / be in charge OF', v: 'Chịu trách nhiệm / phụ trách việc gì.' },
      { k: 'be eligible FOR (+ N) / TO (+ V)', v: 'Đủ điều kiện hưởng (phúc lợi, giảm giá, nghỉ phép).' },
      { k: 'be familiar WITH / be aware OF', v: 'Quen thuộc với / nhận thức được về.' },
      { k: 'result IN (+ hậu quả) / result FROM (+ nguyên nhân)', v: 'Dẫn đến kết quả / bắt nguồn từ nguyên nhân.' },
      { k: 'prior TO = before', v: 'Trước khi (VD: prior to departure).' },
      { k: 'on behalf OF', v: 'Thay mặt cho (rất hay gặp ở câu mở đầu email).' },
      { k: 'in accordance WITH', v: 'Tuân theo, phù hợp với (luật, chính sách).' },
      { k: 'subject TO change', v: 'Có thể thay đổi (lịch trình, giá vé, điều khoản).' },
      { k: 'take advantage OF', v: 'Tận dụng (khuyến mãi, cơ hội).' },
      { k: 'carry OUT / conduct', v: 'Tiến hành (khảo sát, kiểm tra, nghiên cứu).' },
      { k: 'meet a deadline / requirement / demand', v: 'Đáp ứng hạn chót / yêu cầu / nhu cầu.' },
      { k: 'out OF stock / in stock', v: 'Hết hàng / còn hàng trong kho.' },
      { k: 'in advance / at no extra cost', v: 'Đặt trước / không tốn thêm phụ phí.' },
      { k: 'pending approval / under construction', v: 'Đang chờ phê duyệt / đang được xây dựng.' },
      { k: 'qualify FOR / apply FOR', v: 'Đủ điều kiện nhận / nộp đơn ứng tuyển vào.' }
    ]
  }
];
