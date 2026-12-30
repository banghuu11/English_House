import type { GrammarQuestion } from '@/types/toeic';

// Bộ 140 câu hỏi Part 5 chuẩn format ETS TOEIC (Mục tiêu 450 - 550+)
export const GRAMMAR_DATA: GrammarQuestion[] = [
  // ===== 1. TỪ LOẠI (WORD FORM) - 12 CÂU =====
  {
    id: 'g1',
    category: 'Từ loại (Word Form)',
    question: 'The marketing team must submit the final _____ before 5:00 P.M.',
    options: ['A. propose', 'B. proposal', 'C. proposed', 'D. proposing'],
    answer: 1,
    hack: 'Sau tính từ "final" và mạo từ "the" cần một DANH TỪ (Noun). Đuôi -al của "proposal" là danh từ (bản đề xuất).'
  },
  {
    id: 'g4',
    category: 'Từ loại (Word Form)',
    question: 'The new software allows employees to work more _____.',
    options: ['A. efficient', 'B. efficiently', 'C. efficiency', 'D. efficiencies'],
    answer: 1,
    hack: 'Bổ nghĩa cho động từ thường "work" phải là TRẠNG TỪ (Adverb) đuôi -ly → efficiently.'
  },
  {
    id: 'g7',
    category: 'Từ loại (Word Form)',
    question: 'We are looking for a _____ assistant to join our HR department.',
    options: ['A. rely', 'B. reliably', 'C. reliable', 'D. reliability'],
    answer: 2,
    hack: 'Đứng giữa mạo từ "a" và danh từ "assistant" cần TÍNH TỪ (Adj). Đuôi -able là tính từ → reliable (đáng tin cậy).'
  },
  {
    id: 'g12',
    category: 'Từ loại (Word Form)',
    question: 'Customer _____ is the top priority of our hotel.',
    options: ['A. satisfy', 'B. satisfied', 'C. satisfactory', 'D. satisfaction'],
    answer: 3,
    hack: 'Đứng trước tobe "is" làm chủ ngữ, ghép với "Customer" thành cụm danh từ → Customer satisfaction (Sự hài lòng của khách hàng).'
  },
  {
    id: 'g17',
    category: 'Từ loại (Word Form)',
    question: 'The manager spoke _____ about the upcoming company merger.',
    options: ['A. brief', 'B. briefly', 'C. brevity', 'D. briefness'],
    answer: 1,
    hack: 'Bổ nghĩa cho động từ "spoke" → cần Trạng từ đuôi -ly → briefly (một cách ngắn gọn).'
  },
  {
    id: 'g19',
    category: 'Từ loại (Word Form)',
    question: 'Please review the _____ carefully before signing the lease.',
    options: ['A. agree', 'B. agreeable', 'C. agreement', 'D. agreeably'],
    answer: 2,
    hack: 'Sau mạo từ "the" và trước trạng từ "carefully" cần một DANH TỪ → agreement (bản thỏa thuận).'
  },
  {
    id: 'g20',
    category: 'Từ loại (Word Form)',
    question: 'Sales of electric cars increased _____ during the last quarter.',
    options: ['A. significant', 'B. significantly', 'C. significance', 'D. signify'],
    answer: 1,
    hack: 'Bổ nghĩa cho động từ "increased" (tăng lên) cần TRẠNG TỪ đuôi -ly → significantly (đáng kể).'
  },
  {
    id: 'g21',
    category: 'Từ loại (Word Form)',
    question: 'The keynote speaker gave a very _____ presentation on AI.',
    options: ['A. inform', 'B. information', 'C. informative', 'D. informatively'],
    answer: 2,
    hack: 'Đứng giữa trạng từ "very" và danh từ "presentation" cần TÍNH TỪ → informative (nhiều thông tin bổ ích).'
  },
  {
    id: 'g22',
    category: 'Từ loại (Word Form)',
    question: 'All employees must follow the company’s _____ guidelines.',
    options: ['A. safe', 'B. safely', 'C. safety', 'D. safest'],
    answer: 2,
    hack: 'Cụm danh từ ghép cực quen trong ETS: "safety guidelines" (hướng dẫn an toàn).'
  },
  {
    id: 'g23',
    category: 'Từ loại (Word Form)',
    question: 'The new branch is _____ located near the central subway station.',
    options: ['A. convenient', 'B. conveniently', 'C. convenience', 'D. conveniences'],
    answer: 1,
    hack: 'Đứng giữa "is" và phân từ/tính từ "located" cần TRẠNG TỪ bổ nghĩa → conveniently located (tọa lạc thuận tiện).'
  },
  {
    id: 'g24',
    category: 'Từ loại (Word Form)',
    question: 'Your _____ to the project was greatly appreciated by the board.',
    options: ['A. contribute', 'B. contributed', 'C. contribution', 'D. contributor'],
    answer: 2,
    hack: 'Sau tính từ sở hữu "Your" và trước giới từ "to" cần DANH TỪ chỉ sự việc → contribution (sự đóng góp).'
  },
  {
    id: 'g25',
    category: 'Từ loại (Word Form)',
    question: 'The reception desk is _____ for greeting all visitors.',
    options: ['A. response', 'B. responsibly', 'C. responsible', 'D. responsibility'],
    answer: 2,
    hack: 'Cấu trúc tủ TOEIC: "be responsible for + V-ing/N" (chịu trách nhiệm cho việc gì).'
  },

  // ===== 2. THÌ & BỊ ĐỘNG (TENSES & PASSIVE) - 10 CÂU =====
  {
    id: 'g3',
    category: 'Thì & Bị động',
    question: 'Ms. Lee _____ at this company since 2021.',
    options: ['A. works', 'B. worked', 'C. has worked', 'D. will work'],
    answer: 2,
    hack: 'Thấy dấu hiệu "since + mốc thời gian (2021)" → Chốt ngay Hiện tại hoàn thành (has/have + V3/ed).'
  },
  {
    id: 'g8',
    category: 'Thì & Bị động',
    question: 'Our CEO _____ to Singapore for a business trip next week.',
    options: ['A. traveled', 'B. will travel', 'C. has traveled', 'D. travels'],
    answer: 1,
    hack: 'Dấu hiệu "next week" (tuần tới) → Tương lai đơn (will + V nguyên mẫu).'
  },
  {
    id: 'g13',
    category: 'Thì & Bị động',
    question: 'The technician _____ the broken printer yesterday afternoon.',
    options: ['A. repairs', 'B. repaired', 'C. will repair', 'D. is repairing'],
    answer: 1,
    hack: 'Thấy "yesterday" (hôm qua) → Quá khứ đơn (V2/ed) → repaired.'
  },
  {
    id: 'g26',
    category: 'Thì & Bị động',
    question: 'The monthly newsletter _____ to all subscribers every Monday.',
    options: ['A. sends', 'B. is sent', 'C. sent', 'D. sending'],
    answer: 1,
    hack: 'Chủ ngữ là vật ("newsletter") + không có tân ngữ phía sau + "every Monday" → Bị động Hiện tại đơn (is sent).'
  },
  {
    id: 'g27',
    category: 'Thì & Bị động',
    question: 'Right now, the engineers _____ the new solar panels on the roof.',
    options: ['A. install', 'B. installed', 'C. are installing', 'D. will install'],
    answer: 2,
    hack: 'Dấu hiệu "Right now" (ngay bây giờ) → Hiện tại tiếp diễn (am/is/are + V-ing).'
  },
  {
    id: 'g28',
    category: 'Thì & Bị động',
    question: 'The conference room _____ by the sales team yesterday morning.',
    options: ['A. reserved', 'B. was reserved', 'C. is reserving', 'D. reserves'],
    answer: 1,
    hack: 'Có "by the sales team" (bị động) + "yesterday" (quá khứ) → was reserved.'
  },
  {
    id: 'g29',
    category: 'Thì & Bị động',
    question: 'By next month, the construction crew _____ the new bridge.',
    options: ['A. finishes', 'B. finished', 'C. will have finished', 'D. is finishing'],
    answer: 2,
    hack: 'Thấy "By + mốc thời gian tương lai (next month)" → Tương lai hoàn thành (will have + V3/ed).'
  },
  {
    id: 'g30',
    category: 'Thì & Bị động',
    question: 'Mr. Gomez _____ as a financial advisor for over ten years.',
    options: ['A. has worked', 'B. works', 'C. is working', 'D. will work'],
    answer: 0,
    hack: 'Dấu hiệu "for + khoảng thời gian (over ten years)" → Hiện tại hoàn thành (has worked).'
  },
  {
    id: 'g31',
    category: 'Thì & Bị động',
    question: 'All refund requests must _____ within 14 days of purchase.',
    options: ['A. submit', 'B. be submitted', 'C. submitting', 'D. submitted'],
    answer: 1,
    hack: 'Chủ ngữ vật ("requests") + động từ khiếm khuyết "must" → Bị động: must be + V3/ed → must be submitted.'
  },
  {
    id: 'g32',
    category: 'Thì & Bị động',
    question: 'When the fire alarm rang, everyone _____ the building immediately.',
    options: ['A. leaves', 'B. left', 'C. will leave', 'D. has left'],
    answer: 1,
    hack: 'Mệnh đề "When ... rang" ở quá khứ đơn → hành động nối tiếp ngay sau đó cũng dùng Quá khứ đơn → left.'
  },

  // ===== 3. GIỚI TỪ (PREPOSITIONS) - 10 CÂU =====
  {
    id: 'g5',
    category: 'Giới từ (Prepositions)',
    question: 'The annual conference will be held _____ Monday morning.',
    options: ['A. in', 'B. on', 'C. at', 'D. for'],
    answer: 1,
    hack: 'Có Thứ trong tuần (Monday) dù đi kèm morning/afternoon vẫn luôn dùng giới từ ON.'
  },
  {
    id: 'g10',
    category: 'Giới từ (Prepositions)',
    question: 'Please contact our customer service team _____ more information.',
    options: ['A. for', 'B. to', 'C. at', 'D. with'],
    answer: 0,
    hack: 'Cụm cực hay ra thi TOEIC: "for more information" (để biết thêm thông tin).'
  },
  {
    id: 'g15',
    category: 'Giới từ (Prepositions)',
    question: 'The new store is located _____ the main train station.',
    options: ['A. near', 'B. between', 'C. among', 'D. during'],
    answer: 0,
    hack: 'Chỉ có 1 địa điểm "the main train station" → dùng "near" (gần). Between cần 2 vật (A and B), Among cần ≥3 vật.'
  },
  {
    id: 'g33',
    category: 'Giới từ (Prepositions)',
    question: 'The workshop will start promptly _____ 9:30 A.M.',
    options: ['A. in', 'B. on', 'C. at', 'D. by'],
    answer: 2,
    hack: 'Giờ cụ thể (9:30 A.M.) luôn dùng giới từ AT.'
  },
  {
    id: 'g34',
    category: 'Giới từ (Prepositions)',
    question: 'Our office will be closed for renovations _____ July.',
    options: ['A. in', 'B. on', 'C. at', 'D. to'],
    answer: 0,
    hack: 'Tháng không có ngày cụ thể (July), Năm, Mùa → luôn dùng IN.'
  },
  {
    id: 'g35',
    category: 'Giới từ (Prepositions)',
    question: 'Please turn off your mobile phones _____ the presentation.',
    options: ['A. while', 'B. during', 'C. for', 'D. since'],
    answer: 1,
    hack: 'Sau chỗ trống là DANH TỪ chỉ sự kiện ("the presentation") → dùng DURING (trong suốt). While cần mệnh đề S+V.'
  },
  {
    id: 'g36',
    category: 'Giới từ (Prepositions)',
    question: 'You must return the signed contract _____ Friday at the latest.',
    options: ['A. by', 'B. until', 'C. in', 'D. at'],
    answer: 0,
    hack: 'Chỉ hạn chót (trước hoặc chậm nhất vào thứ Sáu) → dùng BY (khác với UNTIL là hành động kéo dài liên tục).'
  },
  {
    id: 'g37',
    category: 'Giới từ (Prepositions)',
    question: 'The cafe is situated _____ the bank and the post office.',
    options: ['A. among', 'B. between', 'C. across', 'D. through'],
    answer: 1,
    hack: 'Thấy cấu trúc "___ A and B" (the bank and the post office) → chốt ngay BETWEEN.'
  },
  {
    id: 'g38',
    category: 'Giới từ (Prepositions)',
    question: 'Thank you for your interest _____ our summer internship program.',
    options: ['A. on', 'B. at', 'C. in', 'D. of'],
    answer: 2,
    hack: 'Cụm cố định trong email tuyển dụng TOEIC: "interest IN something" (sự quan tâm tới...).'
  },
  {
    id: 'g39',
    category: 'Giới từ (Prepositions)',
    question: 'All orders over $50 qualify _____ free express shipping.',
    options: ['A. to', 'B. for', 'C. with', 'D. at'],
    answer: 1,
    hack: 'Cụm tủ TOEIC: "qualify FOR something" (đủ điều kiện nhận cái gì).'
  },

  // ===== 4. ĐẠI TỪ (PRONOUNS) - 8 CÂU =====
  {
    id: 'g2',
    category: 'Đại từ (Pronouns)',
    question: 'Mr. Tanaka will review the sales report by _____ this afternoon.',
    options: ['A. he', 'B. him', 'C. his', 'D. himself'],
    answer: 3,
    hack: 'Cụm cố định: "by + Đại từ phản thân" = tự mình làm. Chủ ngữ Mr. Tanaka (nam) → by himself.'
  },
  {
    id: 'g9',
    category: 'Đại từ (Pronouns)',
    question: 'All visitors must show _____ identification cards at the front desk.',
    options: ['A. they', 'B. them', 'C. their', 'D. theirs'],
    answer: 2,
    hack: 'Đứng trước cụm danh từ "identification cards" cần TÍNH TỪ SỞ HỮU → their.'
  },
  {
    id: 'g40',
    category: 'Đại từ (Pronouns)',
    question: 'Ms. Rivera designed the entire company logo _____.',
    options: ['A. she', 'B. her', 'C. hers', 'D. herself'],
    answer: 3,
    hack: 'Câu đã đủ S + V + O ("Ms. Rivera designed the logo") → cuối câu dùng đại từ phản thân để nhấn mạnh "tự cô ấy làm" → herself.'
  },
  {
    id: 'g41',
    category: 'Đại từ (Pronouns)',
    question: 'The manager asked _____ to prepare the slides for tomorrow.',
    options: ['A. we', 'B. us', 'C. our', 'D. ours'],
    answer: 1,
    hack: 'Sau động từ "asked" cần TÂN NGỮ (Object): ask + somebody + to V → us.'
  },
  {
    id: 'g42',
    category: 'Đại từ (Pronouns)',
    question: 'My laptop is slower than _____, so I need an upgrade.',
    options: ['A. you', 'B. your', 'C. yours', 'D. yourself'],
    answer: 2,
    hack: 'So sánh "My laptop" với "của bạn" (không lặp lại chữ laptop) → dùng ĐẠI TỪ SỞ HỮU → yours (= your laptop).'
  },
  {
    id: 'g43',
    category: 'Đại từ (Pronouns)',
    question: 'The hotel is famous for _____ rooftop swimming pool.',
    options: ['A. it', 'B. its', 'C. itself', 'D. it’s'],
    answer: 1,
    hack: 'Đứng trước cụm danh từ "rooftop swimming pool" cần tính từ sở hữu "its" (của nó). Lưu ý: "it’s" = it is (bẫy hay gặp!).'
  },
  {
    id: 'g44',
    category: 'Đại từ (Pronouns)',
    question: '_____ who wishes to join the tour should sign up by noon.',
    options: ['A. Anyone', 'B. They', 'C. Those', 'D. Them'],
    answer: 0,
    hack: 'Động từ phía sau chia số ít ("wishes") → chủ ngữ phải là số ít → Anyone (bất kỳ ai). "Those" đi với động từ số nhiều.'
  },
  {
    id: 'g45',
    category: 'Đại từ (Pronouns)',
    question: 'We enjoyed _____ very much at the annual company banquet.',
    options: ['A. us', 'B. our', 'C. ours', 'D. ourselves'],
    answer: 3,
    hack: 'Cụm cố định: "enjoy oneself" (tận hưởng vui vẻ). Chủ ngữ "We" → ourselves.'
  },

  // ===== 5. LIÊN TỪ (CONJUNCTIONS) - 8 CÂU =====
  {
    id: 'g6',
    category: 'Liên từ (Conjunctions)',
    question: '_____ the heavy rain, the outdoor event started on time.',
    options: ['A. Although', 'B. Because', 'C. Despite', 'D. Unless'],
    answer: 2,
    hack: 'Phía sau là CỤM DANH TỪ ("the heavy rain") và nghĩa tương phản → dùng Despite (Mặc dù). Although cần mệnh đề S+V.'
  },
  {
    id: 'g11',
    category: 'Liên từ (Conjunctions)',
    question: 'The flight was delayed _____ the bad weather conditions.',
    options: ['A. because', 'B. because of', 'C. although', 'D. while'],
    answer: 1,
    hack: 'Sau chỗ trống là cụm danh từ "the bad weather conditions" (chỉ nguyên nhân) → dùng "because of".'
  },
  {
    id: 'g18',
    category: 'Liên từ (Conjunctions)',
    question: 'You can pay by credit card _____ in cash at the counter.',
    options: ['A. nor', 'B. or', 'C. but', 'D. yet'],
    answer: 1,
    hack: 'Mang nghĩa lựa chọn "bằng thẻ tín dụng HOẶC tiền mặt" → or.'
  },
  {
    id: 'g46',
    category: 'Liên từ (Conjunctions)',
    question: '_____ he had little experience, he performed brilliantly at the interview.',
    options: ['A. Despite', 'B. Because of', 'C. Although', 'D. During'],
    answer: 2,
    hack: 'Phía sau là MỆNH ĐỀ có chủ ngữ + động từ ("he had...") và mang nghĩa tương phản → Although (Mặc dù).'
  },
  {
    id: 'g47',
    category: 'Liên từ (Conjunctions)',
    question: 'Both the director _____ the assistant will attend the trade show.',
    options: ['A. or', 'B. and', 'C. nor', 'D. but'],
    answer: 1,
    hack: 'Cặp liên từ song song kinh điển: "Both A AND B" (Cả A lẫn B).'
  },
  {
    id: 'g48',
    category: 'Liên từ (Conjunctions)',
    question: 'You cannot enter the restricted zone _____ you have a security pass.',
    options: ['A. unless', 'B. if', 'C. because', 'D. so'],
    answer: 0,
    hack: 'Nghĩa: Bạn không thể vào TRỪ KHI bạn có thẻ an ninh → unless (= if not).'
  },
  {
    id: 'g49',
    category: 'Liên từ (Conjunctions)',
    question: 'Please call the front desk _____ you need extra towels.',
    options: ['A. if', 'B. despite', 'C. during', 'D. due to'],
    answer: 0,
    hack: 'Sau chỗ trống là mệnh đề "you need..." chỉ điều kiện → if (nếu).'
  },
  {
    id: 'g50',
    category: 'Liên từ (Conjunctions)',
    question: 'The store offers not only low prices _____ also excellent service.',
    options: ['A. and', 'B. or', 'C. but', 'D. yet'],
    answer: 2,
    hack: 'Cặp liên từ tủ: "Not only ... BUT also ..." (Không những ... mà còn ...).'
  },

  // ===== 6. ĐỘNG TỪ & TO-V / V-ING (VERBS) - 6 CÂU =====
  {
    id: 'g14',
    category: 'Động từ (Verbs)',
    question: 'All passengers are required _____ their seatbelts during takeoff.',
    options: ['A. fasten', 'B. to fasten', 'C. fastening', 'D. fastened'],
    answer: 1,
    hack: 'Cấu trúc bắt buộc thuộc: "be required + TO V" (được yêu cầu làm gì).'
  },
  {
    id: 'g51',
    category: 'Động từ (Verbs)',
    question: 'We look forward to _____ from you soon.',
    options: ['A. hear', 'B. hears', 'C. hearing', 'D. heard'],
    answer: 2,
    hack: 'Bẫy kinh điển TOEIC: "look forward to + V-ing" (mong đợi điều gì) → hearing (không phải to hear!).'
  },
  {
    id: 'g52',
    category: 'Động từ (Verbs)',
    question: 'The committee decided _____ the product launch until October.',
    options: ['A. postpone', 'B. to postpone', 'C. postponing', 'D. postponed'],
    answer: 1,
    hack: 'Động từ "decide" luôn đi với TO V: decide to do something (quyết định làm gì).'
  },
  {
    id: 'g53',
    category: 'Động từ (Verbs)',
    question: 'Please avoid _____ personal calls during working hours.',
    options: ['A. make', 'B. to make', 'C. making', 'D. made'],
    answer: 2,
    hack: 'Động từ "avoid" (tránh) luôn đi với V-ing → avoid making.'
  },
  {
    id: 'g54',
    category: 'Động từ (Verbs)',
    question: 'The new policy helps employees _____ a better work-life balance.',
    options: ['A. achieve', 'B. achieving', 'C. achieved', 'D. achievement'],
    answer: 0,
    hack: 'Cấu trúc: "help + O + V nguyên mẫu (hoặc to V)" → achieve.'
  },
  {
    id: 'g55',
    category: 'Động từ (Verbs)',
    question: 'Thank you for _____ us with the exhibition setup.',
    options: ['A. assist', 'B. to assist', 'C. assisting', 'D. assisted'],
    answer: 2,
    hack: 'Sau mọi giới từ (for, in, on, at, of, by, without...) động từ luôn chia V-ing → assisting.'
  },

  // ===== 7. SO SÁNH & MỆNH ĐỀ QUAN HỆ - 6 CÂU =====
  {
    id: 'g16',
    category: 'So sánh & MĐQH',
    question: 'This laptop is much _____ than the previous model.',
    options: ['A. light', 'B. lighter', 'C. lightest', 'D. lightly'],
    answer: 1,
    hack: 'Thấy từ "than" phía sau → So sánh hơn (Adj-er hoặc more + Adj) → lighter.'
  },
  {
    id: 'g56',
    category: 'So sánh & MĐQH',
    question: 'This is the _____ hotel we have ever stayed in.',
    options: ['A. comfortable', 'B. more comfortable', 'C. most comfortable', 'D. comfortably'],
    answer: 2,
    hack: 'Thấy "the ___ ... ever" → So sánh nhất với tính từ dài: the most + Adj → most comfortable.'
  },
  {
    id: 'g57',
    category: 'So sánh & MĐQH',
    question: 'The technician _____ fixed our server works for TechCorp.',
    options: ['A. who', 'B. which', 'C. whose', 'D. whom'],
    answer: 0,
    hack: 'Trước chỗ trống là NGƯỜI ("The technician"), sau chỗ trống là ĐỘNG TỪ ("fixed") → dùng WHO.'
  },
  {
    id: 'g58',
    category: 'So sánh & MĐQH',
    question: 'The report _____ you sent yesterday contains two minor errors.',
    options: ['A. who', 'B. which', 'C. where', 'D. whose'],
    answer: 1,
    hack: 'Trước chỗ trống là VẬT ("The report"), thay làm tân ngữ của động từ "sent" → dùng WHICH (hoặc that).'
  },
  {
    id: 'g59',
    category: 'So sánh & MĐQH',
    question: 'This is the conference hall _____ the ceremony will take place.',
    options: ['A. which', 'B. who', 'C. where', 'D. what'],
    answer: 2,
    hack: 'Trước là NƠI CHỐN ("conference hall") + mệnh đề sau đã đầy đủ S+V ("the ceremony will take place") → dùng WHERE.'
  },
  {
    id: 'g60',
    category: 'So sánh & MĐQH',
    question: 'The new printer works as _____ as the older model.',
    options: ['A. quick', 'B. quickly', 'C. quicker', 'D. quickest'],
    answer: 1,
    hack: 'So sánh bằng "as ... as" bổ nghĩa cho động từ thường "works" → dùng trạng từ nguyên mẫu → quickly.'
  },

  // ===== 8. CỤM TỪ CỐ ĐỊNH & TỪ VỰNG PART 5 ETS (15 CÂU) =====
  {
    id: 'g61',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'All staff members must comply _____ the updated security rules.',
    options: ['A. to', 'B. with', 'C. for', 'D. on'],
    answer: 1,
    hack: 'Cụm cố định tủ ETS: "comply WITH" = abide BY = adhere TO (tuân thủ quy định).'
  },
  {
    id: 'g62',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Please arrive at the airport at least two hours _____ to your flight.',
    options: ['A. before', 'B. prior', 'C. earlier', 'D. ahead'],
    answer: 1,
    hack: 'Thấy chữ "to" ngay sau chỗ trống → chốt "prior to" (= before, trước khi).'
  },
  {
    id: 'g63',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Ms. Park is currently in _____ of the international marketing division.',
    options: ['A. charge', 'B. control', 'C. lead', 'D. head'],
    answer: 0,
    hack: 'Cụm tủ ETS: "in charge of" (phụ trách, chịu trách nhiệm về).'
  },
  {
    id: 'g64',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Customers are encouraged to take _____ of our holiday sale.',
    options: ['A. benefit', 'B. profit', 'C. advantage', 'D. chance'],
    answer: 2,
    hack: 'Cụm cố định kinh điển: "take advantage of" (tận dụng cơ hội / khuyến mãi).'
  },
  {
    id: 'g65',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'The outdoor concert will take _____ at the city park this Sunday.',
    options: ['A. part', 'B. place', 'C. time', 'D. care'],
    answer: 1,
    hack: 'Cụm động từ tủ: "take place" = happen (diễn ra). Lưu ý: "take part in" là tham gia.'
  },
  {
    id: 'g66',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'We regret to inform you that the item is currently out of _____.',
    options: ['A. store', 'B. shelf', 'C. stock', 'D. supply'],
    answer: 2,
    hack: 'Cụm cố định ETS: "out of stock" (hết hàng trong kho).'
  },
  {
    id: 'g67',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Ticket prices are subject _____ change without prior notice.',
    options: ['A. to', 'B. for', 'C. with', 'D. by'],
    answer: 0,
    hack: 'Cụm cực hay gặp ở Part 5 & Part 7: "be subject TO change" (có thể thay đổi).'
  },
  {
    id: 'g68',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'I am writing on _____ of the organizing committee to invite you.',
    options: ['A. part', 'B. behalf', 'C. name', 'D. side'],
    answer: 1,
    hack: 'Cụm mở đầu email cực chuẩn ETS: "on behalf of" (thay mặt cho).'
  },
  {
    id: 'g69',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'The new software is fully _____ with both Windows and macOS.',
    options: ['A. compatible', 'B. convenient', 'C. available', 'D. capable'],
    answer: 0,
    hack: 'Cụm cố định: "compatible WITH" (tương thích với).'
  },
  {
    id: 'g70',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Heavy rain resulted _____ severe traffic delays across the city.',
    options: ['A. from', 'B. to', 'C. in', 'D. at'],
    answer: 2,
    hack: 'Phân biệt cực dễ: "result IN + hậu quả" (dẫn đến) vs "result FROM + nguyên nhân" (bắt nguồn từ).'
  },
  {
    id: 'g71',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Please fill _____ the feedback form and drop it in the box.',
    options: ['A. on', 'B. out', 'C. up', 'D. over'],
    answer: 1,
    hack: 'Cụm động từ: "fill out / fill in + a form" (điền vào biểu mẫu).'
  },
  {
    id: 'g72',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'All full-time employees are _____ for three weeks of paid vacation.',
    options: ['A. eligible', 'B. possible', 'C. capable', 'D. available'],
    answer: 0,
    hack: 'Cụm tủ HR trong TOEIC: "be eligible FOR" (đủ điều kiện hưởng phúc lợi).'
  },
  {
    id: 'g73',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'To guarantee a seat, please register at least five days in _____.',
    options: ['A. front', 'B. ahead', 'C. advance', 'D. before'],
    answer: 2,
    hack: 'Cụm cố định: "in advance" (trước, sớm hơn).'
  },
  {
    id: 'g74',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'The accounting team is _____ with the new tax regulations.',
    options: ['A. familiar', 'B. aware', 'C. known', 'D. clear'],
    answer: 0,
    hack: 'Nhìn giới từ "with" phía sau → "be familiar WITH" (quen thuộc với). Lưu ý: "aware OF".'
  },
  {
    id: 'g75',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Our factory will _____ out a full safety inspection next Tuesday.',
    options: ['A. make', 'B. carry', 'C. bring', 'D. hold'],
    answer: 1,
    hack: 'Cụm động từ ETS: "carry out + inspection/survey/research" (tiến hành, thực hiện).'
  },

  // ===== 9. LƯỢNG TỪ, CÂU ĐIỀU KIỆN & HÒA HỢP S-V (15 CÂU) =====
  {
    id: 'g76',
    category: 'Lượng từ & S-V',
    question: 'Every employee _____ required to wear an ID badge in the building.',
    options: ['A. is', 'B. are', 'C. were', 'D. be'],
    answer: 0,
    hack: 'Mẹo vàng: "Every / Each + Danh từ số ít" luôn đi với ĐỘNG TỪ SỐ ÍT → is.'
  },
  {
    id: 'g77',
    category: 'Lượng từ & S-V',
    question: 'Would you like _____ cup of coffee before the meeting starts?',
    options: ['A. other', 'B. another', 'C. others', 'D. the others'],
    answer: 1,
    hack: 'Sau chỗ trống là danh từ đếm được SỐ ÍT ("cup") → dùng "another" (một cái khác). "Other" đi với danh từ số nhiều.'
  },
  {
    id: 'g78',
    category: 'Lượng từ & S-V',
    question: 'We do not have _____ time left to revise the presentation.',
    options: ['A. many', 'B. much', 'C. few', 'D. several'],
    answer: 1,
    hack: '"time" là danh từ KHÔNG ĐẾM ĐƯỢC → dùng "much". Many/few/several chỉ đi với danh từ số nhiều đếm được.'
  },
  {
    id: 'g79',
    category: 'Lượng từ & S-V',
    question: 'If the package _____ before noon, please bring it to my office.',
    options: ['A. arrive', 'B. arrives', 'C. will arrive', 'D. arrived'],
    answer: 1,
    hack: 'Câu điều kiện loại 1 (mệnh đề chính là câu mệnh lệnh) → mệnh đề If chia HIỆN TẠI ĐƠN ("package" số ít → arrives).'
  },
  {
    id: 'g80',
    category: 'Lượng từ & S-V',
    question: 'The number of online orders _____ increased dramatically this year.',
    options: ['A. have', 'B. has', 'C. are', 'D. were'],
    answer: 1,
    hack: 'Bẫy tủ ETS: "The number of + N số nhiều" → ĐỘNG TỪ SỐ ÍT (has). Còn "A number of + N số nhiều" → động từ số nhiều.'
  },
  {
    id: 'g81',
    category: 'Lượng từ & S-V',
    question: 'Neither the manager nor the assistants _____ able to attend today.',
    options: ['A. is', 'B. are', 'C. was', 'D. has'],
    answer: 1,
    hack: 'Cấu trúc "Neither A nor B" → chia động từ theo chủ ngữ gần nhất (B = "the assistants" số nhiều) → are.'
  },
  {
    id: 'g82',
    category: 'Lượng từ & S-V',
    question: 'Several _____ have applied for the senior accountant position.',
    options: ['A. candidate', 'B. candidates', 'C. candidacy', 'D. candid'],
    answer: 1,
    hack: 'Sau lượng từ "Several" (một vài) luôn là DANH TỪ ĐẾM ĐƯỢC SỐ NHIỀU → candidates.'
  },
  {
    id: 'g83',
    category: 'Lượng từ & S-V',
    question: 'The manager, along with two engineers, _____ visiting the factory.',
    options: ['A. is', 'B. are', 'C. were', 'D. have'],
    answer: 0,
    hack: 'Bỏ cụm chen giữa hai dấu phẩy ("along with two engineers") → chủ ngữ chính là "The manager" (số ít) → is.'
  },
  {
    id: 'g84',
    category: 'Lượng từ & S-V',
    question: '_____ of the two proposals meets our current budget requirements.',
    options: ['A. Neither', 'B. Both', 'C. All', 'D. Some'],
    answer: 0,
    hack: 'Động từ phía sau chia SỐ ÍT ("meets") + có "of the two" → chỉ có "Neither" đi với động từ số ít!'
  },
  {
    id: 'g85',
    category: 'Lượng từ & S-V',
    question: 'There is very _____ information available about the upcoming merger.',
    options: ['A. few', 'B. little', 'C. many', 'D. several'],
    answer: 1,
    hack: '"information" là danh từ KHÔNG ĐẾM ĐƯỢC → dùng "little" (rất ít). Không bao giờ dùng few/many với information.'
  },
  {
    id: 'g86',
    category: 'Lượng từ & S-V',
    question: 'If you _____ any questions about the invoice, feel free to call us.',
    options: ['A. have', 'B. had', 'C. will have', 'D. having'],
    answer: 0,
    hack: 'Câu điều kiện loại 1 (điều kiện thực tế + câu mệnh lệnh "feel free") → mệnh đề If chia Hiện tại đơn → have.'
  },
  {
    id: 'g87',
    category: 'Lượng từ & S-V',
    question: 'Each of the conference rooms _____ equipped with a smart screen.',
    options: ['A. is', 'B. are', 'C. were', 'D. have'],
    answer: 0,
    hack: 'Cấu trúc "Each of the + N số nhiều" luôn chia ĐỘNG TỪ SỐ ÍT → is.'
  },
  {
    id: 'g88',
    category: 'Lượng từ & S-V',
    question: 'Some employees prefer remote work, while _____ like coming to the office.',
    options: ['A. other', 'B. another', 'C. others', 'D. the other'],
    answer: 2,
    hack: 'Không có danh từ theo sau + chia động từ số nhiều ("like") → dùng đại từ "others" (= other employees).'
  },
  {
    id: 'g89',
    category: 'Lượng từ & S-V',
    question: 'A large number of tourists _____ visiting the museum this weekend.',
    options: ['A. is', 'B. are', 'C. was', 'D. has'],
    answer: 1,
    hack: '"A (large) number of + N số nhiều" = Nhiều... → luôn chia ĐỘNG TỪ SỐ NHIỀU → are.'
  },
  {
    id: 'g90',
    category: 'Lượng từ & S-V',
    question: 'Please let me know if you need _____ assistance with your luggage.',
    options: ['A. any', 'B. many', 'C. few', 'D. several'],
    answer: 0,
    hack: '"assistance" (sự hỗ trợ) là danh từ không đếm được + dùng trong câu điều kiện "if..." → chọn "any".'
  },

  // ===== BỔ SUNG 50 CÂU PART 5 CHUẨN ETS (TỔNG 140 CÂU) =====
  // --- Từ loại (Word Form) +8 câu ---
  {
    id: 'g91',
    category: 'Từ loại (Word Form)',
    question: 'All budget changes require written _____ from the regional director.',
    options: ['A. approve', 'B. approved', 'C. approval', 'D. approving'],
    answer: 2,
    hack: 'Sau tính từ "written" cần DANH TỪ. Ngoại lệ tủ ETS: "approval" đuôi -al là DANH TỪ (sự phê duyệt).'
  },
  {
    id: 'g92',
    category: 'Từ loại (Word Form)',
    question: 'Thank you for your _____ response to our urgent inquiry.',
    options: ['A. time', 'B. timely', 'C. timing', 'D. timed'],
    answer: 1,
    hack: 'Ngoại lệ tủ ETS: "timely" dù có đuôi -ly nhưng là TÍNH TỪ (= kịp thời), bổ nghĩa cho danh từ "response".'
  },
  {
    id: 'g93',
    category: 'Từ loại (Word Form)',
    question: 'The hotel staff greeted every guest _____ at the main entrance.',
    options: ['A. polite', 'B. politely', 'C. politeness', 'D. politer'],
    answer: 1,
    hack: 'Bổ nghĩa cho động từ thường "greeted" (chào đón) → dùng TRẠNG TỪ đuôi -ly → politely.'
  },
  {
    id: 'g94',
    category: 'Từ loại (Word Form)',
    question: 'Please submit your membership _____ form before December 31.',
    options: ['A. renew', 'B. renewed', 'C. renewal', 'D. renewable'],
    answer: 2,
    hack: 'Cụm danh từ ghép chuẩn ETS: "membership renewal form" (đơn gia hạn thẻ thành viên). "renewal" đuôi -al là DANH TỪ.'
  },
  {
    id: 'g95',
    category: 'Từ loại (Word Form)',
    question: 'This accounting software is _____ easy to learn for beginners.',
    options: ['A. remark', 'B. remarkable', 'C. remarkably', 'D. remarked'],
    answer: 2,
    hack: 'Đứng trước tính từ "easy" để bổ nghĩa cho tính từ → dùng TRẠNG TỪ đuôi -ly → remarkably (đáng kinh ngạc).'
  },
  {
    id: 'g96',
    category: 'Từ loại (Word Form)',
    question: 'The CEO expressed her _____ for the team’s hard work.',
    options: ['A. appreciate', 'B. appreciative', 'C. appreciation', 'D. appreciated'],
    answer: 2,
    hack: 'Sau tính từ sở hữu "her" cần DANH TỪ → appreciation (sự trân trọng, cảm kích).'
  },
  {
    id: 'g97',
    category: 'Từ loại (Word Form)',
    question: 'Repairing the outdated machinery proved to be a very _____ process.',
    options: ['A. cost', 'B. costly', 'C. costing', 'D. costs'],
    answer: 1,
    hack: 'Đứng giữa "very" và danh từ "process" cần TÍNH TỪ. Ngoại lệ tủ ETS: "costly" đuôi -ly là TÍNH TỪ (= đắt đỏ).'
  },
  {
    id: 'g98',
    category: 'Từ loại (Word Form)',
    question: 'The seminar gave attendees _____ insights into digital marketing.',
    options: ['A. value', 'B. valuably', 'C. valuable', 'D. valuation'],
    answer: 2,
    hack: 'Đứng trước danh từ số nhiều "insights" cần TÍNH TỪ đuôi -able → valuable (quý giá).'
  },

  // --- Thì & Bị động +6 câu ---
  {
    id: 'g99',
    category: 'Thì & Bị động',
    question: 'The updated employee handbook _____ next Monday morning.',
    options: ['A. distributes', 'B. will distribute', 'C. will be distributed', 'D. distributed'],
    answer: 2,
    hack: 'Chủ ngữ là VẬT ("handbook") + không có tân ngữ sau chỗ trống + "next Monday" → Bị động Tương lai đơn (will be distributed).'
  },
  {
    id: 'g100',
    category: 'Thì & Bị động',
    question: 'By the time we arrived at the venue, the keynote speech _____ already _____.',
    options: ['A. has / begun', 'B. had / begun', 'C. will / begin', 'D. is / beginning'],
    answer: 1,
    hack: 'Cấu trúc tủ: "By the time + S + V2/ed (quá khứ)" → mệnh đề chính chia QUÁ KHỨ HOÀN THÀNH (had + V3/ed).'
  },
  {
    id: 'g101',
    category: 'Thì & Bị động',
    question: 'Over the past five years, our firm _____ three international awards.',
    options: ['A. wins', 'B. won', 'C. has won', 'D. will win'],
    answer: 2,
    hack: 'Thấy cụm dấu hiệu "Over the past/last + khoảng thời gian" → Chốt ngay HIỆN TẠI HOÀN THÀNH (has won).'
  },
  {
    id: 'g102',
    category: 'Thì & Bị động',
    question: 'Currently, the west wing of the museum _____ for a new gallery.',
    options: ['A. renovates', 'B. is renovating', 'C. is being renovated', 'D. renovated'],
    answer: 2,
    hack: 'Có "Currently" (hiện tại đang) + chủ ngữ VẬT ("west wing") → Bị động Hiện tại tiếp diễn (is being renovated).'
  },
  {
    id: 'g103',
    category: 'Thì & Bị động',
    question: 'The courier _____ the urgent parcel to our reception desk an hour ago.',
    options: ['A. delivers', 'B. delivered', 'C. has delivered', 'D. will deliver'],
    answer: 1,
    hack: 'Dấu hiệu "an hour ago" (1 tiếng trước) → Quá khứ đơn (V2/ed) → delivered.'
  },
  {
    id: 'g104',
    category: 'Thì & Bị động',
    question: 'All hotel rooms _____ thoroughly before new guests check in.',
    options: ['A. clean', 'B. are cleaned', 'C. cleaning', 'D. has cleaned'],
    answer: 1,
    hack: 'Chủ ngữ VẬT số nhiều ("All hotel rooms") + sự thật thường lệ → Bị động Hiện tại đơn (are cleaned).'
  },

  // --- Giới từ (Prepositions) +6 câu ---
  {
    id: 'g105',
    category: 'Giới từ (Prepositions)',
    question: 'Customers must return defective items _____ 30 days of delivery.',
    options: ['A. within', 'B. until', 'C. since', 'D. among'],
    answer: 0,
    hack: 'Chỉ khoảng giới hạn "trong vòng 30 ngày" → dùng WITHIN + khoảng thời gian.'
  },
  {
    id: 'g106',
    category: 'Giới từ (Prepositions)',
    question: 'Free Wi-Fi is available _____ the entire airport terminal.',
    options: ['A. throughout', 'B. between', 'C. until', 'D. during'],
    answer: 0,
    hack: 'Nghĩa "khắp toàn bộ nhà ga" → dùng THROUGHOUT (khắp nơi / xuyên suốt).'
  },
  {
    id: 'g107',
    category: 'Giới từ (Prepositions)',
    question: 'Please email Ms. Cho if you have questions _____ the travel policy.',
    options: ['A. regarding', 'B. besides', 'C. between', 'D. until'],
    answer: 0,
    hack: 'Giới từ cực hay ra trong email TOEIC: "regarding" = about / concerning (về việc / liên quan đến).'
  },
  {
    id: 'g108',
    category: 'Giới từ (Prepositions)',
    question: 'No one may enter the laboratory _____ wearing protective glasses.',
    options: ['A. without', 'B. unless', 'C. except', 'D. during'],
    answer: 0,
    hack: 'Sau chỗ trống là V-ing ("wearing") mang nghĩa "mà không đeo kính bảo hộ" → WITHOUT + V-ing.'
  },
  {
    id: 'g109',
    category: 'Giới từ (Prepositions)',
    question: 'The pharmacy is located right _____ the street from the subway exit.',
    options: ['A. across', 'B. among', 'C. during', 'D. between'],
    answer: 0,
    hack: 'Cụm chỉ vị trí tủ ETS: "across the street from..." (bên kia đường đối diện với...).'
  },
  {
    id: 'g110',
    category: 'Giới từ (Prepositions)',
    question: 'The bakery stays open _____ 9:00 P.M. every evening.',
    options: ['A. by', 'B. until', 'C. within', 'D. since'],
    answer: 1,
    hack: 'Hành động "mở cửa liên tục cho đến 9 giờ tối" → dùng UNTIL (khác với BY là hạn chót nộp/hoàn thành).'
  },

  // --- Đại từ (Pronouns) +5 câu ---
  {
    id: 'g111',
    category: 'Đại từ (Pronouns)',
    question: '_____ finishes the training module early may leave for lunch.',
    options: ['A. Whoever', 'B. Whom', 'C. Whose', 'D. Which'],
    answer: 0,
    hack: 'Đứng đầu câu làm chủ ngữ cho động từ "finishes" mang nghĩa "Bất kỳ ai..." → Whoever.'
  },
  {
    id: 'g112',
    category: 'Đại từ (Pronouns)',
    question: 'The two branches frequently share sales data with _____.',
    options: ['A. each other', 'B. themselves', 'C. another', 'D. either'],
    answer: 0,
    hack: 'Có 2 đối tượng ("The two branches") tương tác qua lại lẫn nhau → dùng "each other".'
  },
  {
    id: 'g113',
    category: 'Đại từ (Pronouns)',
    question: 'The new printer turns _____ off automatically after ten minutes.',
    options: ['A. it', 'B. its', 'C. itself', 'D. it’s'],
    answer: 2,
    hack: 'Chủ ngữ ("The new printer") tự tác động lên chính nó ("tự tắt") → đại từ phản thân → itself.'
  },
  {
    id: 'g114',
    category: 'Đại từ (Pronouns)',
    question: '_____ who plan to attend the banquet must confirm by Wednesday.',
    options: ['A. Anyone', 'B. Those', 'C. He', 'D. That'],
    answer: 1,
    hack: 'Động từ phía sau chia SỐ NHIỀU ("plan") → chủ ngữ phải là số nhiều → "Those who..." (Những người mà...).'
  },
  {
    id: 'g115',
    category: 'Đại từ (Pronouns)',
    question: 'These chairs are too old; we should replace them with newer _____.',
    options: ['A. one', 'B. ones', 'C. it', 'D. its'],
    answer: 1,
    hack: 'Thay thế cho danh từ đếm được SỐ NHIỀU ("chairs") phía trước → dùng "ones".'
  },

  // --- Liên từ (Conjunctions) +6 câu ---
  {
    id: 'g116',
    category: 'Liên từ (Conjunctions)',
    question: '_____ the ticket price increased, attendance at the concert remained high.',
    options: ['A. Even though', 'B. Despite', 'C. Because of', 'D. In spite of'],
    answer: 0,
    hack: 'Phía sau là MỆNH ĐỀ S+V ("the ticket price increased") và nghĩa tương phản → Even though (= Although).'
  },
  {
    id: 'g117',
    category: 'Liên từ (Conjunctions)',
    question: 'You will receive a full refund _____ you keep the original receipt.',
    options: ['A. provided that', 'B. despite', 'C. whereas', 'D. unless'],
    answer: 0,
    hack: 'Nghĩa điều kiện "miễn là / với điều kiện là bạn giữ biên lai gốc" → provided that (= as long as / if).'
  },
  {
    id: 'g118',
    category: 'Liên từ (Conjunctions)',
    question: 'Please let HR know _____ you will need vegetarian meals at the seminar.',
    options: ['A. whether', 'B. that', 'C. despite', 'D. because of'],
    answer: 0,
    hack: 'Mang nghĩa "liệu rằng... hay không" sau "let HR know" → whether.'
  },
  {
    id: 'g119',
    category: 'Liên từ (Conjunctions)',
    question: '_____ the inspection is complete, the factory will resume normal operations.',
    options: ['A. Once', 'B. During', 'C. Despite', 'D. Due to'],
    answer: 0,
    hack: 'Liên từ chỉ thời gian + mệnh đề S+V: "Once" = Ngay khi / Một khi.'
  },
  {
    id: 'g120',
    category: 'Liên từ (Conjunctions)',
    question: 'Bring an extra charger _____ your laptop battery runs low during the flight.',
    options: ['A. in case', 'B. although', 'C. unless', 'D. despite'],
    answer: 0,
    hack: 'Nghĩa phòng hờ "phòng khi pin laptop yếu" → in case + S + V.'
  },
  {
    id: 'g121',
    category: 'Liên từ (Conjunctions)',
    question: 'You may borrow the company van _____ you return it with a full tank.',
    options: ['A. as long as', 'B. because of', 'C. despite', 'D. during'],
    answer: 0,
    hack: 'Liên từ điều kiện cực hay gặp trong ETS: "as long as" (miễn là).'
  },

  // --- Động từ (Verbs) +5 câu ---
  {
    id: 'g122',
    category: 'Động từ (Verbs)',
    question: 'The consultant suggested _____ the launch date to early September.',
    options: ['A. move', 'B. to move', 'C. moving', 'D. moved'],
    answer: 2,
    hack: 'Động từ tủ ETS: "suggest + V-ing" (đề xuất làm gì) → moving.'
  },
  {
    id: 'g123',
    category: 'Động từ (Verbs)',
    question: 'Management encourages all employees _____ in the volunteer program.',
    options: ['A. participate', 'B. to participate', 'C. participating', 'D. participated'],
    answer: 1,
    hack: 'Cấu trúc tủ: "encourage + O + TO V" (khuyến khích ai làm gì) → to participate.'
  },
  {
    id: 'g124',
    category: 'Động từ (Verbs)',
    question: 'Our company is considering _____ a second office in Ho Chi Minh City.',
    options: ['A. open', 'B. to open', 'C. opening', 'D. opened'],
    answer: 2,
    hack: 'Động từ "consider" (cân nhắc) luôn đi với V-ing → consider opening.'
  },
  {
    id: 'g125',
    category: 'Động từ (Verbs)',
    question: 'Applicants who fail _____ all required documents will not be interviewed.',
    options: ['A. submit', 'B. to submit', 'C. submitting', 'D. submitted'],
    answer: 1,
    hack: 'Cấu trúc cố định: "fail + TO V" (không làm được / quên làm gì) → fail to submit.'
  },
  {
    id: 'g126',
    category: 'Động từ (Verbs)',
    question: 'We are committed to _____ top-quality service to every client.',
    options: ['A. deliver', 'B. delivers', 'C. delivering', 'D. delivered'],
    answer: 2,
    hack: 'Bẫy tủ ETS giống "look forward to": "be committed to + V-ing" (cam kết làm gì) → delivering.'
  },

  // --- So sánh & MĐQH +4 câu ---
  {
    id: 'g127',
    category: 'So sánh & MĐQH',
    question: 'The employee _____ proposal was selected will receive a cash bonus.',
    options: ['A. who', 'B. whom', 'C. whose', 'D. which'],
    answer: 2,
    hack: 'Giữa hai danh từ ("The employee" ___ "proposal") chỉ sự sở hữu ("đề xuất CỦA nhân viên") → dùng WHOSE.'
  },
  {
    id: 'g128',
    category: 'So sánh & MĐQH',
    question: 'The new electric bus is far _____ quiet than the older diesel model.',
    options: ['A. more', 'B. most', 'C. very', 'D. too'],
    answer: 0,
    hack: 'Thấy "far ___ ... than" → nhấn mạnh so sánh hơn (far/much + more + Adj) → far more quiet.'
  },
  {
    id: 'g129',
    category: 'So sánh & MĐQH',
    question: 'The _____ you book your flight, the lower the ticket fare will be.',
    options: ['A. early', 'B. earlier', 'C. earliest', 'D. more early'],
    answer: 1,
    hack: 'Cấu trúc so sánh kép tủ ETS: "The + so sánh hơn ..., the + so sánh hơn ..." (Càng sớm... càng rẻ...) → earlier.'
  },
  {
    id: 'g130',
    category: 'So sánh & MĐQH',
    question: 'Ms. Tanaka is the architect _____ designed our new headquarters.',
    options: ['A. who', 'B. which', 'C. whose', 'D. where'],
    answer: 0,
    hack: 'Trước là NGƯỜI ("the architect"), sau là ĐỘNG TỪ ("designed") → chốt ngay WHO.'
  },

  // --- Cụm từ & Từ vựng ETS +5 câu ---
  {
    id: 'g131',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'In _____ to a competitive salary, we offer full dental insurance.',
    options: ['A. addition', 'B. advance', 'C. charge', 'D. case'],
    answer: 0,
    hack: 'Cụm giới từ tủ ETS: "In addition to + N/V-ing" (Ngoài ... ra, bên cạnh ...).'
  },
  {
    id: 'g132',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'The outdoor market opens every Sunday _____ of the weather.',
    options: ['A. regardless', 'B. despite', 'C. instead', 'D. because'],
    answer: 0,
    hack: 'Thấy giới từ "of" phía sau + nghĩa "bất kể thời tiết" → "regardless of".'
  },
  {
    id: 'g133',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'The train was canceled _____ to severe snowstorms in the north.',
    options: ['A. due', 'B. because', 'C. despite', 'D. prior'],
    answer: 0,
    hack: 'Thấy "to" phía sau + nghĩa nguyên nhân ("do bão tuyết") → "due to" (= because of).'
  },
  {
    id: 'g134',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'Please review the contract in _____ with our legal guidelines.',
    options: ['A. accordance', 'B. behalf', 'C. charge', 'D. advance'],
    answer: 0,
    hack: 'Cụm cố định ETS: "in accordance with" (tuân theo, phù hợp với).'
  },
  {
    id: 'g135',
    category: 'Cụm từ & Từ vựng ETS',
    question: 'In _____ of the tight deadline, the design team finished on schedule.',
    options: ['A. spite', 'B. case', 'C. charge', 'D. front'],
    answer: 0,
    hack: 'Cụm cố định: "In spite of" = Despite (Mặc dù + Cụm danh từ).'
  },

  // --- Lượng từ & S-V +5 câu ---
  {
    id: 'g136',
    category: 'Lượng từ & S-V',
    question: 'Either the director or the regional managers _____ hosting the dinner.',
    options: ['A. is', 'B. are', 'C. was', 'D. has'],
    answer: 1,
    hack: 'Cấu trúc "Either A or B" chia động từ theo chủ ngữ gần nhất B ("regional managers" số nhiều) → are.'
  },
  {
    id: 'g137',
    category: 'Lượng từ & S-V',
    question: 'Very _____ applicants met all five technical requirements for the job.',
    options: ['A. few', 'B. little', 'C. much', 'D. less'],
    answer: 0,
    hack: '"applicants" là danh từ đếm được SỐ NHIỀU → dùng "few" (rất ít). Little/much dùng cho danh từ không đếm được.'
  },
  {
    id: 'g138',
    category: 'Lượng từ & S-V',
    question: 'Most of the equipment in the laboratory _____ recently upgraded.',
    options: ['A. was', 'B. were', 'C. are', 'D. have'],
    answer: 0,
    hack: '"Most of + N" chia động từ theo danh từ phía sau. "equipment" là DANH TỪ KHÔNG ĐẾM ĐƯỢC (số ít) → was.'
  },
  {
    id: 'g139',
    category: 'Lượng từ & S-V',
    question: 'Every passenger and crew member _____ required to pass security screening.',
    options: ['A. is', 'B. are', 'C. were', 'D. have'],
    answer: 0,
    hack: 'Bẫy tủ ETS: Dù có "and" nhưng đứng đầu là "Every..." → vẫn luôn chia ĐỘNG TỪ SỐ ÍT → is.'
  },
  {
    id: 'g140',
    category: 'Lượng từ & S-V',
    question: 'We have _____ hotel rooms available for the weekend conference.',
    options: ['A. several', 'B. much', 'C. little', 'D. another'],
    answer: 0,
    hack: '"hotel rooms" là danh từ đếm được SỐ NHIỀU → dùng "several" (một vài). Another chỉ đi với N số ít.'
  }
];
