import type { ListeningQuestion } from '@/types/toeic';

// Bộ 80 câu hỏi Nghe phản xạ Part 2 chuẩn ETS TOEIC (Mục tiêu 450 - 550+)
export const LISTENING_DATA: ListeningQuestion[] = [
  // ===== WHERE (5 câu) =====
  {
    id: 'l1',
    type: 'WHERE',
    question: 'Where is the new copy machine located?',
    options: ['A. Next to the break room.', 'B. At three o’clock.', 'C. Yes, I made ten copies.'],
    answer: 0,
    viQuestion: 'Máy photocopy mới được đặt ở đâu?',
    viOptions: ['A. Cạnh phòng nghỉ.', 'B. Lúc 3 giờ.', 'C. Vâng, tôi đã photo 10 bản.'],
    tip: 'Nghe "Where" → Bắt ngay địa điểm (Next to / In / On / Across from). Loại C vì Yes/No + bẫy lặp từ "copy".'
  },
  {
    id: 'l9',
    type: 'WHERE',
    question: 'Where did you leave the quarterly budget folder?',
    options: ['A. On Ms. Kim’s desk.', 'B. Next Tuesday morning.', 'C. It was very expensive.'],
    answer: 0,
    viQuestion: 'Bạn đã để tập hồ sơ ngân sách quý ở đâu?',
    viOptions: ['A. Trên bàn của cô Kim.', 'B. Sáng thứ Ba tới.', 'C. Nó rất đắt tiền.'],
    tip: 'Nghe "Where" → Chọn ngay cụm giới từ chỉ vị trí "On Ms. Kim’s desk".'
  },
  {
    id: 'l10',
    type: 'WHERE',
    question: 'Where can I buy a ticket for the express train?',
    options: ['A. At the booth near the entrance.', 'B. It leaves every hour.', 'C. Yes, it is very fast.'],
    answer: 0,
    viQuestion: 'Tôi có thể mua vé tàu tốc hành ở đâu?',
    viOptions: ['A. Tại quầy gần lối vào.', 'B. Nó khởi hành mỗi giờ.', 'C. Vâng, nó rất nhanh.'],
    tip: 'Nghe "Where" → Bắt địa điểm "At the booth near the entrance". Câu B trả lời cho "How often".'
  },
  {
    id: 'l11',
    type: 'WHERE',
    question: 'Where is the client luncheon being held today?',
    options: ['A. At the Italian bistro across the street.', 'B. Around twelve thirty.', 'C. Twelve clients are coming.'],
    answer: 0,
    viQuestion: 'Bữa trưa với khách hàng hôm nay tổ chức ở đâu?',
    viOptions: ['A. Tại quán ăn Ý bên kia đường.', 'B. Khoảng 12 giờ 30.', 'C. 12 khách hàng sẽ đến.'],
    tip: 'Đừng bị lừa bởi từ "today" hay "client". Từ khóa quyết định ở đầu câu là "Where" → chọn địa điểm (bistro).'
  },
  {
    id: 'l12',
    type: 'WHERE',
    question: 'Where should I park my rental car?',
    options: ['A. In the underground garage.', 'B. For three days.', 'C. No, I took a taxi.'],
    answer: 0,
    viQuestion: 'Tôi nên đỗ xe thuê ở đâu?',
    viOptions: ['A. Trong hầm để xe ngầm.', 'B. Trong 3 ngày.', 'C. Không, tôi đi taxi.'],
    tip: 'Nghe "Where" → Chọn "In the underground garage" (tầng hầm). Loại B (How long) và C (No).'
  },

  // ===== WHO (5 câu) =====
  {
    id: 'l2',
    type: 'WHO',
    question: 'Who is in charge of ordering office supplies?',
    options: ['A. Every Monday morning.', 'B. Ms. Chen handles that.', 'C. In the supply closet.'],
    answer: 1,
    viQuestion: 'Ai phụ trách việc đặt đồ dùng văn phòng?',
    viOptions: ['A. Mỗi sáng thứ Hai.', 'B. Cô Chen xử lý việc đó.', 'C. Trong tủ đồ dùng.'],
    tip: 'Nghe "Who" → Bắt ngay Tên riêng (Ms. Chen), Chức vụ, hoặc Phòng ban. Câu C dính bẫy lặp từ "supply".'
  },
  {
    id: 'l13',
    type: 'WHO',
    question: 'Who will be leading the orientation session tomorrow?',
    options: ['A. The human resources director.', 'B. In conference room four.', 'C. At ten in the morning.'],
    answer: 0,
    viQuestion: 'Ai sẽ dẫn dắt buổi định hướng ngày mai?',
    viOptions: ['A. Giám đốc nhân sự.', 'B. Ở phòng họp số 4.', 'C. Lúc 10 giờ sáng.'],
    tip: 'Câu hỏi "Who" rất hay trả lời bằng CHỨC VỤ (The human resources director) thay vì tên riêng.'
  },
  {
    id: 'l14',
    type: 'WHO',
    question: 'Who designed the cover for our new brochure?',
    options: ['A. A freelance graphic artist.', 'B. We printed five hundred copies.', 'C. Yes, it looks colorful.'],
    answer: 0,
    viQuestion: 'Ai đã thiết kế bìa cho tờ rơi mới của chúng ta?',
    viOptions: ['A. Một họa sĩ thiết kế tự do.', 'B. Chúng tôi đã in 500 bản.', 'C. Vâng, trông nó nhiều màu sắc.'],
    tip: 'Nghe "Who" → Bắt nghề nghiệp/con người "A freelance graphic artist".'
  },
  {
    id: 'l15',
    type: 'WHO',
    question: 'Who should I contact about a billing error?',
    options: ['A. Call the accounting department.', 'B. By credit card.', 'C. Last Friday afternoon.'],
    answer: 0,
    viQuestion: 'Tôi nên liên hệ ai về lỗi hóa đơn?',
    viOptions: ['A. Gọi cho phòng kế toán.', 'B. Bằng thẻ tín dụng.', 'C. Chiều thứ Sáu tuần trước.'],
    tip: 'Đáp án cho "Who" có thể là một PHÒNG BAN (the accounting department).'
  },
  {
    id: 'l16',
    type: 'WHO',
    question: 'Who left these keys at the reception desk?',
    options: ['A. I think they belong to David.', 'B. The door is locked.', 'C. Right next to the phone.'],
    answer: 0,
    viQuestion: 'Ai để quên chùm chìa khóa này ở quầy lễ tân?',
    viOptions: ['A. Tôi nghĩ chúng là của David.', 'B. Cửa đang khóa.', 'C. Ngay cạnh điện thoại.'],
    tip: 'Nghe "Who" → Bắt tên riêng "David". Câu B là bẫy liên tưởng "keys → door locked".'
  },

  // ===== WHEN (5 câu) =====
  {
    id: 'l3',
    type: 'WHEN',
    question: 'When will the quarterly sales report be ready?',
    options: ['A. By Friday afternoon.', 'B. It is on your desk.', 'C. About fifty dollars.'],
    answer: 0,
    viQuestion: 'Khi nào báo cáo doanh số quý sẽ sẵn sàng?',
    viOptions: ['A. Trước chiều thứ Sáu.', 'B. Nó ở trên bàn bạn.', 'C. Khoảng 50 đô la.'],
    tip: 'Nghe "When" → Bắt mốc thời gian (By Friday / Next week / Tomorrow / At 2 PM).'
  },
  {
    id: 'l17',
    type: 'WHEN',
    question: 'When does the museum exhibition open to the public?',
    options: ['A. Starting next Saturday.', 'B. Tickets are ten dollars.', 'C. On the second floor.'],
    answer: 0,
    viQuestion: 'Khi nào triển lãm bảo tàng mở cửa cho công chúng?',
    viOptions: ['A. Bắt đầu từ thứ Bảy tới.', 'B. Vé là 10 đô la.', 'C. Ở tầng hai.'],
    tip: 'Nghe "When" → Chốt ngay mốc thời gian "Starting next Saturday".'
  },
  {
    id: 'l18',
    type: 'WHEN',
    question: 'When is your flight to Tokyo departing?',
    options: ['A. At six forty-five this evening.', 'B. From terminal two.', 'C. For a business conference.'],
    answer: 0,
    viQuestion: 'Chuyến bay đi Tokyo của bạn khởi hành khi nào?',
    viOptions: ['A. Lúc 6 giờ 45 tối nay.', 'B. Từ nhà ga số 2.', 'C. Để dự hội nghị kinh doanh.'],
    tip: 'Nghe "When" → Bắt giờ cụ thể "At six forty-five". Câu B là Where, câu C là Why.'
  },
  {
    id: 'l19',
    type: 'WHEN',
    question: 'When did the maintenance team finish repairing the elevator?',
    options: ['A. Just about an hour ago.', 'B. Take the stairs instead.', 'C. Yes, it is working now.'],
    answer: 0,
    viQuestion: 'Đội bảo trì sửa xong thang máy khi nào?',
    viOptions: ['A. Mới khoảng một tiếng trước.', 'B. Đi cầu thang bộ thay vào đó.', 'C. Vâng, giờ nó chạy rồi.'],
    tip: 'Câu hỏi "When did..." (quá khứ) → Đáp án rất hay có "... ago" hoặc "yesterday / last week".'
  },
  {
    id: 'l20',
    type: 'WHEN',
    question: 'When is the deadline to apply for the scholarship?',
    options: ['A. The end of this month.', 'B. Fill out the online form.', 'C. Over two hundred applicants.'],
    answer: 0,
    viQuestion: 'Hạn chót nộp đơn học bổng là khi nào?',
    viOptions: ['A. Cuối tháng này.', 'B. Điền vào mẫu trực tuyến.', 'C. Hơn 200 ứng viên.'],
    tip: 'Nghe "When" → Chọn "The end of this month" (mốc thời gian).'
  },

  // ===== WHY (4 câu) =====
  {
    id: 'l4',
    type: 'WHY',
    question: 'Why was the client meeting postponed?',
    options: ['A. Because the director is out of town.', 'B. In conference room B.', 'C. Yes, we met yesterday.'],
    answer: 0,
    viQuestion: 'Tại sao cuộc họp với khách hàng bị hoãn?',
    viOptions: ['A. Vì giám đốc đang đi công tác xa.', 'B. Ở phòng họp B.', 'C. Vâng, chúng tôi đã gặp hôm qua.'],
    tip: 'Nghe "Why" → Ưu tiên đáp án có "Because", "To + V", hoặc nêu lý do trực tiếp. Loại ngay câu C có "Yes".'
  },
  {
    id: 'l21',
    type: 'WHY',
    question: 'Why is the main parking lot closed today?',
    options: ['A. They are repainting the lines.', 'B. Near the front gate.', 'C. Until five o’clock.'],
    answer: 0,
    viQuestion: 'Tại sao bãi đỗ xe chính hôm nay đóng cửa?',
    viOptions: ['A. Họ đang sơn lại các vạch kẻ.', 'B. Gần cổng trước.', 'C. Cho đến 5 giờ.'],
    tip: 'ETS rất hay ẩn chữ "Because" đi và đưa thẳng nguyên nhân ("They are repainting the lines").'
  },
  {
    id: 'l22',
    type: 'WHY',
    question: 'Why did Mr. Sato go to the warehouse early?',
    options: ['A. To inspect the new shipment.', 'B. By company van.', 'C. He arrived at eight.'],
    answer: 0,
    viQuestion: 'Tại sao ông Sato đến nhà kho sớm?',
    viOptions: ['A. Để kiểm tra lô hàng mới.', 'B. Bằng xe tải công ty.', 'C. Ông ấy đến lúc 8 giờ.'],
    tip: 'Đáp án bắt đầu bằng "To + V" (Để làm gì...) là dấu hiệu kinh điển trả lời cho câu hỏi "Why".'
  },
  {
    id: 'l23',
    type: 'WHY',
    question: 'Why are we hiring three extra customer support agents?',
    options: ['A. Our call volume has doubled recently.', 'B. In the downtown branch.', 'C. Yes, they start Monday.'],
    answer: 0,
    viQuestion: 'Tại sao chúng ta lại tuyển thêm 3 nhân viên hỗ trợ khách hàng?',
    viOptions: ['A. Lượng cuộc gọi gần đây đã tăng gấp đôi.', 'B. Ở chi nhánh trung tâm.', 'C. Vâng, họ bắt đầu thứ Hai.'],
    tip: 'Nghe "Why" → Loại B (nơi chốn) và C (Yes) → Còn lại A nêu nguyên nhân cực hợp lý.'
  },

  // ===== HOW / HOW MANY / HOW LONG / HOW MUCH (5 câu) =====
  {
    id: 'l5',
    type: 'HOW',
    question: 'How many people are attending the workshop?',
    options: ['A. At the downtown hotel.', 'B. Around twenty-five.', 'C. It was very helpful.'],
    answer: 1,
    viQuestion: 'Có bao nhiêu người tham dự buổi hội thảo?',
    viOptions: ['A. Tại khách sạn trung tâm.', 'B. Khoảng 25 người.', 'C. Nó rất hữu ích.'],
    tip: 'Nghe "How many" → Chắc chắn đáp án chứa CON SỐ (Around 25 / About 10 / At least 5).'
  },
  {
    id: 'l8',
    type: 'HOW',
    question: 'How long does it take to drive to the airport?',
    options: ['A. About forty minutes.', 'B. Usually by taxi.', 'C. Terminal two.'],
    answer: 0,
    viQuestion: 'Lái xe ra sân bay mất bao lâu?',
    viOptions: ['A. Khoảng 40 phút.', 'B. Thường bằng taxi.', 'C. Nhà ga số 2.'],
    tip: 'Nghe "How long" → Bắt KHOẢNG THỜI GIAN (40 minutes / Two hours / Three days).'
  },
  {
    id: 'l24',
    type: 'HOW',
    question: 'How much does it cost to ship this box overnight?',
    options: ['A. Thirty-five dollars.', 'B. Tomorrow morning.', 'C. It weighs five pounds.'],
    answer: 0,
    viQuestion: 'Gửi hộp này qua đêm tốn bao nhiêu tiền?',
    viOptions: ['A. 35 đô la.', 'B. Sáng ngày mai.', 'C. Nó nặng 5 pound.'],
    tip: 'Nghe "How much" → Bắt ngay SỐ TIỀN (dollars / euros / free).'
  },
  {
    id: 'l25',
    type: 'HOW',
    question: 'How do you usually commute to the office?',
    options: ['A. I take the subway.', 'B. About twenty minutes.', 'C. At nine o’clock sharp.'],
    answer: 0,
    viQuestion: 'Bạn thường đi làm bằng phương tiện gì?',
    viOptions: ['A. Tôi đi tàu điện ngầm.', 'B. Khoảng 20 phút.', 'C. Đúng 9 giờ.'],
    tip: 'Nghe "How" đi với "commute / get to" → Bắt PHƯƠNG TIỆN (by bus / subway / walk / drive).'
  },
  {
    id: 'l26',
    type: 'HOW',
    question: 'How often do we back up the company database?',
    options: ['A. Once every evening.', 'B. On the main server.', 'C. Yes, I saved the file.'],
    answer: 0,
    viQuestion: 'Bao lâu thì chúng ta sao lưu dữ liệu công ty một lần?',
    viOptions: ['A. Mỗi tối một lần.', 'B. Trên máy chủ chính.', 'C. Vâng, tôi đã lưu tệp.'],
    tip: 'Nghe "How often" → Bắt TẦN SUẤT (Once a week / Every day / Twice a month).'
  },

  // ===== YES/NO (5 câu) =====
  {
    id: 'l6',
    type: 'YES/NO',
    question: 'Did you book the flight to London yet?',
    options: ['A. No, I will do it this afternoon.', 'B. It is a great book.', 'C. From gate twelve.'],
    answer: 0,
    viQuestion: 'Bạn đã đặt chuyến bay đi London chưa?',
    viOptions: ['A. Chưa, tôi sẽ đặt vào chiều nay.', 'B. Đó là một cuốn sách hay.', 'C. Từ cổng số 12.'],
    tip: 'Câu hỏi "Did you..." có thể trả lời Yes/No. Câu B là bẫy đồng âm kinh điển: "book" (đặt vé) vs "book" (quyển sách)!'
  },
  {
    id: 'l27',
    type: 'YES/NO',
    question: 'Have you reviewed the updated contract?',
    options: ['A. Yes, everything looks accurate.', 'B. Contact me by email.', 'C. In the blue binder.'],
    answer: 0,
    viQuestion: 'Bạn đã xem qua bản hợp đồng cập nhật chưa?',
    viOptions: ['A. Rồi, mọi thứ trông đều chính xác.', 'B. Liên hệ tôi qua email.', 'C. Trong bìa hồ sơ màu xanh.'],
    tip: 'Câu B dùng bẫy phát âm gần giống "contract" vs "contact". Câu A trả lời thẳng Yes + xác nhận.'
  },
  {
    id: 'l28',
    type: 'YES/NO',
    question: 'Is the pharmacy on Main Street still open?',
    options: ['A. No, it closes at eight.', 'B. Take one pill daily.', 'C. Across from the bank.'],
    answer: 0,
    viQuestion: 'Hiệu thuốc trên đường Main vẫn còn mở chứ?',
    viOptions: ['A. Không, nó đóng cửa lúc 8 giờ.', 'B. Uống một viên mỗi ngày.', 'C. Đối diện ngân hàng.'],
    tip: 'Câu hỏi "Is... still open?" → Trả lời No + giờ đóng cửa là mẫu chuẩn 100% của ETS.'
  },
  {
    id: 'l29',
    type: 'YES/NO',
    question: 'Can you help me carry these boxes to the van?',
    options: ['A. Sure, I would be happy to.', 'B. The box is empty.', 'C. Yesterday afternoon.'],
    answer: 0,
    viQuestion: 'Bạn có thể giúp tôi khiêng mấy cái hộp này ra xe tải không?',
    viOptions: ['A. Chắc chắn rồi, tôi rất sẵn lòng.', 'B. Cái hộp đang rỗng.', 'C. Chiều hôm qua.'],
    tip: 'Câu nhờ vả "Can you / Could you..." → Đáp án đồng ý thường dùng "Sure / Of course / No problem".'
  },
  {
    id: 'l30',
    type: 'YES/NO',
    question: 'Does this hotel offer a complimentary breakfast?',
    options: ['A. Yes, it is served until ten.', 'B. A single room for two nights.', 'C. Near the lobby elevator.'],
    answer: 0,
    viQuestion: 'Khách sạn này có phục vụ bữa sáng miễn phí không?',
    viOptions: ['A. Có, bữa sáng phục vụ đến 10 giờ.', 'B. Phòng đơn cho hai đêm.', 'C. Gần thang máy ở sảnh.'],
    tip: 'Nghe "Does... offer..." → Chọn A trả lời Yes + thông tin giờ phục vụ liên quan trực tiếp.'
  },

  // ===== CHOICE (OR) - 3 câu =====
  {
    id: 'l7',
    type: 'CHOICE (OR)',
    question: 'Would you like to sit indoors or on the patio?',
    options: ['A. Yes, please.', 'B. The patio sounds nice.', 'C. Two cups of coffee.'],
    answer: 1,
    viQuestion: 'Bạn muốn ngồi trong nhà hay ngoài hiên?',
    viOptions: ['A. Vâng, làm ơn.', 'B. Ngoài hiên nghe tuyệt đấy.', 'C. Hai tách cà phê.'],
    tip: 'Câu hỏi có "OR" (A or B) KHÔNG BAO GIỜ trả lời Yes/No! Chọn 1 trong 2 phương án hoặc "Either is fine".'
  },
  {
    id: 'l31',
    type: 'CHOICE (OR)',
    question: 'Should we schedule the interview for Tuesday or Wednesday?',
    options: ['A. Wednesday works better for me.', 'B. Yes, I interviewed him.', 'C. In room three hundred.'],
    answer: 0,
    viQuestion: 'Chúng ta nên xếp lịch phỏng vấn vào thứ Ba hay thứ Tư?',
    viOptions: ['A. Thứ Tư tiện cho tôi hơn.', 'B. Vâng, tôi đã phỏng vấn anh ấy.', 'C. Ở phòng 300.'],
    tip: 'Thấy "Tuesday OR Wednesday" → Loại ngay B (Yes) → Chọn A nhắc lại 1 trong 2 lựa chọn (Wednesday).'
  },
  {
    id: 'l32',
    type: 'CHOICE (OR)',
    question: 'Would you prefer to receive the invoice by mail or by email?',
    options: ['A. Either one is fine.', 'B. No, I already paid.', 'C. About ninety dollars.'],
    answer: 0,
    viQuestion: 'Bạn muốn nhận hóa đơn qua thư bưu điện hay qua email?',
    viOptions: ['A. Cách nào cũng được.', 'B. Không, tôi trả rồi.', 'C. Khoảng 90 đô la.'],
    tip: 'Mẹo tủ ETS: Câu hỏi "OR" rất hay có đáp án "Either is fine" / "Whichever is easier" (Cái nào cũng được)!'
  },

  // ===== STATEMENT & SUGGESTION (3 câu) =====
  {
    id: 'l33',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'Why don’t we order pizza for the team tonight?',
    options: ['A. That sounds like a great idea.', 'B. Because we worked late.', 'C. At the corner bakery.'],
    answer: 0,
    viQuestion: 'Hay là tối nay chúng ta gọi pizza cho cả nhóm nhé?',
    viOptions: ['A. Nghe như một ý tưởng tuyệt vời đấy.', 'B. Vì chúng ta làm muộn.', 'C. Ở tiệm bánh góc phố.'],
    tip: 'Cẩn thận bẫy! "Why don’t we..." KHÔNG phải hỏi lý do mà là LỜI ĐỀ NGHỊ → Loại B (Because), chọn A đồng ý!'
  },
  {
    id: 'l34',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'The projector in meeting room A isn’t working.',
    options: ['A. I will call the IT technician right away.', 'B. At two thirty this afternoon.', 'C. Yes, the project is finished.'],
    answer: 0,
    viQuestion: 'Máy chiếu ở phòng họp A không hoạt động.',
    viOptions: ['A. Tôi sẽ gọi kỹ thuật viên IT ngay lập tức.', 'B. Lúc 2 giờ 30 chiều nay.', 'C. Vâng, dự án đã xong.'],
    tip: 'Câu trần thuật nêu sự cố → Đáp án đúng thường đưa ra GIẢI PHÁP (gọi IT). Câu C là bẫy đồng âm "projector" vs "project".'
  },
  {
    id: 'l35',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'You’ve already sent the invitations, haven’t you?',
    options: ['A. Yes, I mailed them this morning.', 'B. To all our regular clients.', 'C. The party starts at seven.'],
    answer: 0,
    viQuestion: 'Bạn đã gửi thiệp mời rồi, phải không?',
    viOptions: ['A. Vâng, tôi đã gửi chúng sáng nay.', 'B. Tới tất cả khách hàng quen.', 'C. Bữa tiệc bắt đầu lúc 7 giờ.'],
    tip: 'Câu hỏi đuôi ("... haven’t you?") → Trả lời giống câu hỏi Yes/No bình thường.'
  },

  // ===== BỔ SUNG 20 CÂU ETS THỰC CHIẾN (GIÁN TIẾP, PHỦ ĐỊNH, WH- NÂNG CAO) =====
  {
    id: 'l36',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'When will the new intern start working?',
    options: ['A. Ask Ms. Lin in Human Resources.', 'B. On the fourth floor.', 'C. Yes, she is very smart.'],
    answer: 0,
    viQuestion: 'Khi nào thực tập sinh mới sẽ bắt đầu làm việc?',
    viOptions: ['A. Hãy hỏi cô Lin ở phòng Nhân sự.', 'B. Ở tầng bốn.', 'C. Vâng, cô ấy rất thông minh.'],
    tip: 'Chiêu tủ ETS: Khi người trả lời không biết thông tin, đáp án đúng thường là "Ask + tên người" hoặc "I’m not sure / Let me check"!'
  },
  {
    id: 'l37',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'Where did we store the extra brochures?',
    options: ['A. I’m not sure; let me check with David.', 'B. About five hundred pages.', 'C. Yes, we printed them yesterday.'],
    answer: 0,
    viQuestion: 'Chúng ta đã cất mấy tờ rơi dự phòng ở đâu?',
    viOptions: ['A. Tôi không chắc; để tôi hỏi lại David.', 'B. Khoảng 500 trang.', 'C. Vâng, chúng tôi đã in hôm qua.'],
    tip: 'Gặp câu "I’m not sure / I haven’t heard / Let me check" trong Part 2 → Tỉ lệ đúng lên tới 90%!'
  },
  {
    id: 'l38',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'Who is going to pick up the client from the airport?',
    options: ['A. The schedule hasn’t been decided yet.', 'B. At terminal three.', 'C. By company sedan.'],
    answer: 0,
    viQuestion: 'Ai sẽ ra sân bay đón khách hàng?',
    viOptions: ['A. Lịch trình vẫn chưa được quyết định.', 'B. Tại nhà ga số 3.', 'C. Bằng xe công ty.'],
    tip: 'Đáp án gián tiếp chuẩn ETS: "It hasn’t been decided yet" (Chưa quyết định) trả lời được cho hầu hết câu hỏi Who/When/Where!'
  },
  {
    id: 'l39',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'How much will the office renovation cost?',
    options: ['A. We are still waiting for the estimate.', 'B. It took two months.', 'C. On the third floor.'],
    answer: 0,
    viQuestion: 'Việc cải tạo văn phòng sẽ tốn bao nhiêu tiền?',
    viOptions: ['A. Chúng tôi vẫn đang chờ bảng báo giá.', 'B. Nó mất 2 tháng.', 'C. Ở tầng 3.'],
    tip: 'Không có con số tiền nào → Chọn ngay đáp án gián tiếp "waiting for the estimate" (đang chờ báo giá).'
  },
  {
    id: 'l40',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'Do you know if the restaurant takes credit cards?',
    options: ['A. Let’s check their website.', 'B. I ordered the seafood pasta.', 'C. Next to the subway exit.'],
    answer: 0,
    viQuestion: 'Bạn có biết nhà hàng đó có nhận thẻ tín dụng không?',
    viOptions: ['A. Hãy xem thử trang web của họ đi.', 'B. Tôi gọi mì Ý hải sản.', 'C. Cạnh lối ra tàu điện ngầm.'],
    tip: 'Đáp án gợi ý nơi tra cứu ("check their website / check the manual") là kiểu trả lời gián tiếp cực phổ biến của ETS.'
  },
  {
    id: 'l41',
    type: 'YES/NO',
    question: 'Didn’t you receive my email about the budget?',
    options: ['A. No, I haven’t checked my inbox today.', 'B. About two thousand dollars.', 'C. Yes, I sent it yesterday.'],
    answer: 0,
    viQuestion: 'Bạn chưa nhận được email của tôi về ngân sách à?',
    viOptions: ['A. Chưa, hôm nay tôi chưa kiểm tra hộp thư.', 'B. Khoảng 2.000 đô la.', 'C. Vâng, tôi đã gửi nó hôm qua.'],
    tip: 'Câu hỏi phủ định ("Didn’t you...?") cứ dịch như câu hỏi thường "Did you...?". Loại C vì câu hỏi là "nhận" chứ không phải "gửi".'
  },
  {
    id: 'l42',
    type: 'YES/NO',
    question: 'Isn’t the marketing seminar scheduled for Tuesday?',
    options: ['A. Actually, it was moved to Thursday.', 'B. In the main auditorium.', 'C. Mr. Park is the speaker.'],
    answer: 0,
    viQuestion: 'Chẳng phải hội thảo tiếp thị được lên lịch vào thứ Ba sao?',
    viOptions: ['A. Thực ra nó đã được dời sang thứ Năm rồi.', 'B. Ở khán phòng chính.', 'C. Ông Park là diễn giả.'],
    tip: 'Từ "Actually, ..." (Thực ra là...) dùng để đính chính thông tin cực hay xuất hiện làm đáp án đúng trong Part 2.'
  },
  {
    id: 'l43',
    type: 'YES/NO',
    question: 'Would you mind turning down the air conditioning?',
    options: ['A. Not at all, I’ll adjust it now.', 'B. It is a brand-new unit.', 'C. On the left wall.'],
    answer: 0,
    viQuestion: 'Bạn có phiền vặn nhỏ điều hòa xuống không?',
    viOptions: ['A. Không hề, tôi sẽ chỉnh ngay.', 'B. Đó là máy mới tinh.', 'C. Ở bức tường bên trái.'],
    tip: 'Cấu trúc "Would you mind + V-ing?" → Đồng ý giúp thì trả lời "Not at all / Of course not" (Không phiền đâu)!'
  },
  {
    id: 'l44',
    type: 'WHO',
    question: 'Whose notebook is this on the conference table?',
    options: ['A. It might be Sarah’s.', 'B. The conference starts at nine.', 'C. Yes, I took good notes.'],
    answer: 0,
    viQuestion: 'Quyển sổ này trên bàn họp là của ai?',
    viOptions: ['A. Có thể là của Sarah.', 'B. Hội nghị bắt đầu lúc 9 giờ.', 'C. Vâng, tôi ghi chép rất kỹ.'],
    tip: 'Nghe "Whose" (Của ai) → Bắt ngay sở hữu cách ("Sarah’s") hoặc đại từ sở hữu ("mine / hers / his").'
  },
  {
    id: 'l45',
    type: 'WHERE',
    question: 'Where are we meeting the overseas investors?',
    options: ['A. In the executive boardroom.', 'B. At half past two.', 'C. They arrived from Berlin.'],
    answer: 0,
    viQuestion: 'Chúng ta sẽ gặp các nhà đầu tư nước ngoài ở đâu?',
    viOptions: ['A. Trong phòng họp ban giám đốc.', 'B. Lúc 2 giờ 30.', 'C. Họ đến từ Berlin.'],
    tip: 'Nghe "Where" → Chọn ngay địa điểm "In the executive boardroom". Đừng bị phân tâm bởi chữ "Berlin" ở câu C (sai thì).'
  },
  {
    id: 'l46',
    type: 'WHEN',
    question: 'When does the warranty on this scanner expire?',
    options: ['A. At the end of next year.', 'B. Scan it as a PDF file.', 'C. It cost three hundred dollars.'],
    answer: 0,
    viQuestion: 'Khi nào bảo hành của máy quét này hết hạn?',
    viOptions: ['A. Vào cuối năm sau.', 'B. Quét nó thành file PDF.', 'C. Nó có giá 300 đô la.'],
    tip: 'Nghe "When" → Chọn mốc thời gian "At the end of next year". Câu B dính bẫy lặp từ "scanner / scan".'
  },
  {
    id: 'l47',
    type: 'WHY',
    question: 'Why wasn’t the order delivered on time?',
    options: ['A. There was a mix-up at the warehouse.', 'B. Yes, it arrived yesterday.', 'C. Twenty boxes of paper.'],
    answer: 0,
    viQuestion: 'Tại sao đơn hàng không được giao đúng hạn?',
    viOptions: ['A. Đã có sự nhầm lẫn ở nhà kho.', 'B. Vâng, nó đã đến hôm qua.', 'C. 20 thùng giấy.'],
    tip: 'Nghe "Why" → Loại B (Yes) và C (số lượng) → Chọn A nêu lý do.'
  },
  {
    id: 'l48',
    type: 'HOW',
    question: 'How soon can the IT team fix my laptop?',
    options: ['A. They said it will be ready by noon.', 'B. It is a lightweight model.', 'C. Near the help desk.'],
    answer: 0,
    viQuestion: 'Bao lâu nữa đội IT có thể sửa xong laptop cho tôi?',
    viOptions: ['A. Họ nói nó sẽ xong trước trưa.', 'B. Đó là mẫu máy nhẹ.', 'C. Gần bàn hỗ trợ.'],
    tip: 'Nghe "How soon" (Bao lâu nữa / Khi nào xong) → Bắt mốc thời gian tương lai ("by noon / within an hour").'
  },
  {
    id: 'l49',
    type: 'HOW',
    question: 'How did the product presentation go?',
    options: ['A. The clients seemed very impressed.', 'B. By shuttle bus.', 'C. In room two hundred.'],
    answer: 0,
    viQuestion: 'Buổi thuyết trình sản phẩm diễn ra thế nào?',
    viOptions: ['A. Khách hàng có vẻ rất ấn tượng.', 'B. Bằng xe buýt đưa đón.', 'C. Ở phòng 200.'],
    tip: 'Câu hỏi "How did ... go?" hỏi về KẾT QUẢ / CẢM NHẬN → Chọn A (rất ấn tượng). Câu B là bẫy hiểu nhầm "go" = đi lại!'
  },
  {
    id: 'l50',
    type: 'CHOICE (OR)',
    question: 'Should we hire a catering company or prepare the food ourselves?',
    options: ['A. Let’s hire a caterer to save time.', 'B. Yes, the food was delicious.', 'C. At the downtown market.'],
    answer: 0,
    viQuestion: 'Chúng ta nên thuê công ty tiệc hay tự chuẩn bị đồ ăn?',
    viOptions: ['A. Hãy thuê dịch vụ tiệc để tiết kiệm thời gian.', 'B. Vâng, đồ ăn rất ngon.', 'C. Ở khu chợ trung tâm.'],
    tip: 'Câu hỏi lựa chọn "OR" → Loại B (Yes) → Chọn A chọn 1 trong 2 phương án.'
  },
  {
    id: 'l51',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'I can’t find the key to the supply cabinet.',
    options: ['A. I have a spare one in my drawer.', 'B. We need more printer paper.', 'C. Yes, it is on the top shelf.'],
    answer: 0,
    viQuestion: 'Tôi không tìm thấy chìa khóa tủ văn phòng phẩm.',
    viOptions: ['A. Tôi có một chiếc dự phòng trong ngăn kéo.', 'B. Chúng ta cần thêm giấy in.', 'C. Vâng, nó ở trên kệ cao nhất.'],
    tip: 'Câu trần thuật nêu khó khăn → Chọn A đưa ra giải pháp ngay ("spare one" = chìa khóa dự phòng).'
  },
  {
    id: 'l52',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'How about grabbing lunch at the new cafe downstairs?',
    options: ['A. Sounds great, give me five minutes.', 'B. It opens at seven A.M.', 'C. Two iced coffees, please.'],
    answer: 0,
    viQuestion: 'Hay là xuống quán cà phê mới ở tầng dưới ăn trưa nhé?',
    viOptions: ['A. Nghe tuyệt đấy, cho tôi 5 phút nhé.', 'B. Nó mở cửa lúc 7 giờ sáng.', 'C. Cho hai ly cà phê đá.'],
    tip: '"How about + V-ing?" là lời rủ rê/đề nghị → Chọn A ("Sounds great...").'
  },
  {
    id: 'l53',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'This suitcase is too heavy to lift by myself.',
    options: ['A. Let me give you a hand with that.', 'B. My flight leaves at six.', 'C. It is a brown leather bag.'],
    answer: 0,
    viQuestion: 'Cái vali này nặng quá, tôi không tự nhấc nổi.',
    viOptions: ['A. Để tôi giúp bạn một tay nhé.', 'B. Chuyến bay của tôi cất cánh lúc 6 giờ.', 'C. Đó là chiếc túi da màu nâu.'],
    tip: 'Cụm "give someone a hand" = giúp đỡ ai đó — cực hay ra khi đáp lại lời than phiền trong Part 2!'
  },
  {
    id: 'l54',
    type: 'WHO',
    question: 'Who authorized this equipment purchase?',
    options: ['A. The regional director signed off on it.', 'B. It was bought online.', 'C. Next Wednesday afternoon.'],
    answer: 0,
    viQuestion: 'Ai đã phê duyệt việc mua thiết bị này?',
    viOptions: ['A. Giám đốc khu vực đã ký duyệt nó.', 'B. Nó được mua trực tuyến.', 'C. Chiều thứ Tư tới.'],
    tip: 'Nghe "Who" → Bắt chức vụ "The regional director". Cụm "sign off on" = ký duyệt (= authorize).'
  },
  {
    id: 'l55',
    type: 'WHEN',
    question: 'When should we submit our travel expense receipts?',
    options: ['A. Within five business days of your return.', 'B. To the finance office.', 'C. Around four hundred dollars.'],
    answer: 0,
    viQuestion: 'Khi nào chúng ta nên nộp biên lai công tác phí?',
    viOptions: ['A. Trong vòng 5 ngày làm việc sau khi trở về.', 'B. Cho phòng tài chính.', 'C. Khoảng 400 đô la.'],
    tip: 'Nghe "When" → Chọn mốc thời hạn "Within five business days...". Câu B là Where, C là How much.'
  },

  // ===== BỔ SUNG 25 CÂU PART 2 CHUẨN ETS (TỔNG 80 CÂU) =====
  {
    id: 'l56',
    type: 'WHO',
    question: 'Who is responsible for updating the company website?',
    options: ['A. The IT specialist handles that.', 'B. Every Friday afternoon.', 'C. Yes, it looks much faster.'],
    answer: 0,
    viQuestion: 'Ai chịu trách nhiệm cập nhật trang web công ty?',
    viOptions: ['A. Chuyên viên IT phụ trách việc đó.', 'B. Mỗi chiều thứ Sáu.', 'C. Vâng, nó trông nhanh hơn nhiều.'],
    tip: 'Nghe "Who" → Bắt chức danh "The IT specialist". Loại B (When/How often) và C (Yes).'
  },
  {
    id: 'l57',
    type: 'WHO',
    question: 'Who approved the budget for the trade show?',
    options: ['A. Our vice president of finance.', 'B. At the convention center.', 'C. Next month in Osaka.'],
    answer: 0,
    viQuestion: 'Ai đã phê duyệt ngân sách cho triển lãm thương mại?',
    viOptions: ['A. Phó chủ tịch tài chính của chúng ta.', 'B. Tại trung tâm hội nghị.', 'C. Tháng tới ở Osaka.'],
    tip: 'Nghe "Who" → Chọn chức vụ "vice president of finance". B là Where, C là When.'
  },
  {
    id: 'l58',
    type: 'WHERE',
    question: 'Where can I get my security badge replaced?',
    options: ['A. At the front desk in the main lobby.', 'B. It expired last week.', 'C. Yes, please wear it daily.'],
    answer: 0,
    viQuestion: 'Tôi có thể đổi thẻ an ninh ở đâu?',
    viOptions: ['A. Tại quầy lễ tân ở sảnh chính.', 'B. Nó đã hết hạn tuần trước.', 'C. Vâng, vui lòng đeo nó hằng ngày.'],
    tip: 'Nghe "Where" → Chọn ngay địa điểm "At the front desk in the main lobby".'
  },
  {
    id: 'l59',
    type: 'WHERE',
    question: 'Where will the new regional warehouse be built?',
    options: ['A. Just outside the city near the highway.', 'B. By the end of December.', 'C. To store extra inventory.'],
    answer: 0,
    viQuestion: 'Nhà kho khu vực mới sẽ được xây ở đâu?',
    viOptions: ['A. Ngay ngoại ô thành phố gần đường cao tốc.', 'B. Trước cuối tháng Mười Hai.', 'C. Để lưu trữ hàng tồn dự phòng.'],
    tip: 'Nghe "Where" → Chọn vị trí địa lý "near the highway". B là When, C là Why.'
  },
  {
    id: 'l60',
    type: 'WHEN',
    question: 'When is the final payment due for the catering service?',
    options: ['A. Three days before the banquet.', 'B. By bank transfer only.', 'C. For eighty guests.'],
    answer: 0,
    viQuestion: 'Khi nào đến hạn thanh toán cuối cùng cho dịch vụ tiệc?',
    viOptions: ['A. Ba ngày trước bữa tiệc.', 'B. Chỉ qua chuyển khoản ngân hàng.', 'C. Cho 80 khách.'],
    tip: 'Nghe "When ... due" (hạn chót khi nào) → Bắt mốc thời gian "Three days before...".'
  },
  {
    id: 'l61',
    type: 'WHEN',
    question: 'When did the courier pick up the signed contracts?',
    options: ['A. About twenty minutes ago.', 'B. To our Tokyo branch.', 'C. Yes, both parties signed.'],
    answer: 0,
    viQuestion: 'Nhân viên giao hàng đã lấy các bản hợp đồng đã ký khi nào?',
    viOptions: ['A. Khoảng 20 phút trước.', 'B. Tới chi nhánh Tokyo của chúng ta.', 'C. Vâng, cả hai bên đã ký.'],
    tip: 'Nghe "When did..." (quá khứ) → Bắt cụm "... ago". Câu C dính bẫy lặp từ "signed".'
  },
  {
    id: 'l62',
    type: 'WHY',
    question: 'Why are the lights off in the training room?',
    options: ['A. The afternoon session was canceled.', 'B. On the second floor.', 'C. Turn left at the corner.'],
    answer: 0,
    viQuestion: 'Tại sao đèn trong phòng đào tạo lại tắt?',
    viOptions: ['A. Buổi học chiều nay đã bị hủy.', 'B. Ở tầng hai.', 'C. Rẽ trái ở góc đường.'],
    tip: 'ETS rất hay trả lời "Why" bằng một câu trần thuật nêu thẳng nguyên nhân (không cần chữ Because).'
  },
  {
    id: 'l63',
    type: 'WHY',
    question: 'Why did you switch to a different internet provider?',
    options: ['A. Their service was much more reliable.', 'B. For thirty dollars a month.', 'C. Yes, the Wi-Fi is connected.'],
    answer: 0,
    viQuestion: 'Tại sao bạn lại đổi sang nhà cung cấp mạng khác?',
    viOptions: ['A. Dịch vụ của họ ổn định hơn nhiều.', 'B. Với giá 30 đô một tháng.', 'C. Vâng, Wi-Fi đã kết nối.'],
    tip: 'Nghe "Why" → Chọn A nêu lý do (dịch vụ đáng tin cậy hơn). Loại C (Yes).'
  },
  {
    id: 'l64',
    type: 'HOW',
    question: 'How far is the hotel from the convention center?',
    options: ['A. Only a ten-minute walk.', 'B. Three nights in total.', 'C. About two hundred rooms.'],
    answer: 0,
    viQuestion: 'Khách sạn cách trung tâm hội nghị bao xa?',
    viOptions: ['A. Chỉ cách 10 phút đi bộ.', 'B. Tổng cộng 3 đêm.', 'C. Khoảng 200 phòng.'],
    tip: 'Nghe "How far" (Bao xa) → Đáp án chuẩn ETS rất hay quy đổi khoảng cách bằng thời gian đi bộ/lái xe ("a ten-minute walk").'
  },
  {
    id: 'l65',
    type: 'HOW',
    question: 'How many copies of the agenda should I print?',
    options: ['A. Fifteen should be enough.', 'B. In black and white.', 'C. On the top shelf.'],
    answer: 0,
    viQuestion: 'Tôi nên in bao nhiêu bản chương trình cuộc họp?',
    viOptions: ['A. 15 bản chắc là đủ rồi.', 'B. In đen trắng thôi.', 'C. Ở kệ trên cùng.'],
    tip: 'Nghe "How many" → Chốt ngay đáp án có con số "Fifteen".'
  },
  {
    id: 'l66',
    type: 'HOW',
    question: 'How would you like to pay for your purchase?',
    options: ['A. I’ll use my company credit card.', 'B. It was twenty percent off.', 'C. At the customer service desk.'],
    answer: 0,
    viQuestion: 'Bạn muốn thanh toán giao dịch mua hàng bằng cách nào?',
    viOptions: ['A. Tôi sẽ dùng thẻ tín dụng công ty.', 'B. Nó được giảm giá 20%.', 'C. Tại quầy dịch vụ khách hàng.'],
    tip: 'Nghe "How ... pay" → Bắt phương thức thanh toán (credit card / cash / check / bank transfer).'
  },
  {
    id: 'l67',
    type: 'YES/NO',
    question: 'Has the maintenance crew inspected the heating system yet?',
    options: ['A. They are checking it right now.', 'B. In the basement.', 'C. It’s a very warm coat.'],
    answer: 0,
    viQuestion: 'Đội bảo trì đã kiểm tra hệ thống sưởi chưa?',
    viOptions: ['A. Họ đang kiểm tra ngay lúc này.', 'B. Ở tầng hầm.', 'C. Đó là một chiếc áo khoác rất ấm.'],
    tip: 'Câu hỏi "Has... yet?" có thể trả lời không cần Yes/No mà báo tiến độ hiện tại ("checking it right now").'
  },
  {
    id: 'l68',
    type: 'YES/NO',
    question: 'Are you planning to attend the product launch on Friday?',
    options: ['A. Unfortunately, I have a client meeting then.', 'B. At the downtown showroom.', 'C. Yes, the product is affordable.'],
    answer: 0,
    viQuestion: 'Bạn có định tham dự buổi ra mắt sản phẩm vào thứ Sáu không?',
    viOptions: ['A. Tiếc quá, lúc đó tôi có cuộc họp với khách hàng.', 'B. Tại phòng trưng bày trung tâm.', 'C. Vâng, sản phẩm giá phải chăng.'],
    tip: 'Từ "Unfortunately, ..." (Tiếc quá...) là cách từ chối lịch sự chuẩn ETS thay cho "No".'
  },
  {
    id: 'l69',
    type: 'YES/NO',
    question: 'Could you forward me the flight itinerary?',
    options: ['A. I’ll email it to you right away.', 'B. The flight was on time.', 'C. From gate twenty-two.'],
    answer: 0,
    viQuestion: 'Bạn có thể chuyển tiếp cho tôi lịch trình bay không?',
    viOptions: ['A. Tôi sẽ gửi email cho bạn ngay lập tức.', 'B. Chuyến bay đúng giờ.', 'C. Từ cổng số 22.'],
    tip: 'Câu nhờ vả "Could you..." → Đáp án đồng ý thường hứa hành động ngay ("I’ll ... right away").'
  },
  {
    id: 'l70',
    type: 'YES/NO',
    question: 'Didn’t Ms. Morales work at the Boston branch before?',
    options: ['A. Yes, she transferred here last spring.', 'B. The bank closes at four.', 'C. Next to the train station.'],
    answer: 0,
    viQuestion: 'Chẳng phải cô Morales từng làm ở chi nhánh Boston trước đây sao?',
    viOptions: ['A. Đúng rồi, cô ấy chuyển về đây mùa xuân năm ngoái.', 'B. Ngân hàng đóng cửa lúc 4 giờ.', 'C. Cạnh nhà ga tàu.'],
    tip: 'Câu hỏi phủ định "Didn’t..." cứ trả lời Yes/No theo sự thật. "transferred here" khớp hoàn toàn với từng làm ở chi nhánh cũ.'
  },
  {
    id: 'l71',
    type: 'CHOICE (OR)',
    question: 'Did you drive to the conference or take the express train?',
    options: ['A. I took the train to avoid traffic.', 'B. Yes, it was very informative.', 'C. At nine o’clock sharp.'],
    answer: 0,
    viQuestion: 'Bạn lái xe tới hội nghị hay đi tàu tốc hành?',
    viOptions: ['A. Tôi đi tàu để tránh tắc đường.', 'B. Vâng, nó rất bổ ích.', 'C. Đúng 9 giờ.'],
    tip: 'Câu hỏi "OR" → Loại B (Yes) → Chọn A nêu rõ lựa chọn "took the train".'
  },
  {
    id: 'l72',
    type: 'CHOICE (OR)',
    question: 'Should we order the office chairs in black or gray?',
    options: ['A. Gray would match the carpet better.', 'B. Twelve chairs in total.', 'C. No, I already sat down.'],
    answer: 0,
    viQuestion: 'Chúng ta nên đặt ghế văn phòng màu đen hay màu xám?',
    viOptions: ['A. Màu xám sẽ hợp với thảm hơn.', 'B. Tổng cộng 12 chiếc ghế.', 'C. Không, tôi đã ngồi rồi.'],
    tip: 'Câu hỏi "black OR gray" → Chọn A có nhắc lại "Gray" kèm lý do.'
  },
  {
    id: 'l73',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'What time does the airport shuttle leave?',
    options: ['A. There’s a schedule posted by the front door.', 'B. To terminal one.', 'C. Yes, it is complimentary.'],
    answer: 0,
    viQuestion: 'Mấy giờ xe đưa đón sân bay khởi hành?',
    viOptions: ['A. Có bảng lịch trình dán ngay cửa trước đấy.', 'B. Tới nhà ga số 1.', 'C. Vâng, nó miễn phí.'],
    tip: 'Đáp án gián tiếp chuẩn ETS: chỉ chỗ xem thông tin ("There’s a schedule posted...") thay vì đọc giờ trực tiếp!'
  },
  {
    id: 'l74',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'Where should we hold the quarterly staff meeting?',
    options: ['A. Why don’t we ask Sarah which rooms are free?', 'B. Every three months.', 'C. All department heads attended.'],
    answer: 0,
    viQuestion: 'Chúng ta nên tổ chức cuộc họp nhân viên quý ở đâu?',
    viOptions: ['A. Hay là hỏi Sarah xem phòng nào đang trống nhé?', 'B. Cứ 3 tháng một lần.', 'C. Tất cả trưởng phòng đã tham dự.'],
    tip: 'Câu hỏi đáp lại bằng 1 câu hỏi gợi ý ("Why don’t we ask...?") là kiểu trả lời gián tiếp cực tủ của ETS!'
  },
  {
    id: 'l75',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'Has the printer ink we ordered arrived yet?',
    options: ['A. Check with the mailroom downstairs.', 'B. We need black ink.', 'C. About forty dollars.'],
    answer: 0,
    viQuestion: 'Mực máy in chúng ta đặt đã tới chưa?',
    viOptions: ['A. Kiểm tra với phòng văn thư ở tầng dưới xem.', 'B. Chúng ta cần mực đen.', 'C. Khoảng 40 đô la.'],
    tip: 'Không biết hàng tới chưa → Chỉ sang bộ phận phụ trách ("Check with the mailroom"). Câu B dính bẫy lặp từ "ink".'
  },
  {
    id: 'l76',
    type: 'TRẢ LỜI GIÁN TIẾP',
    question: 'Do we have enough seating for fifty guests?',
    options: ['A. I’ll bring in some extra chairs from storage.', 'B. The event starts at seven.', 'C. No, the food wasn’t ready.'],
    answer: 0,
    viQuestion: 'Chúng ta có đủ chỗ ngồi cho 50 khách không?',
    viOptions: ['A. Để tôi mang thêm vài chiếc ghế từ kho vào.', 'B. Sự kiện bắt đầu lúc 7 giờ.', 'C. Không, đồ ăn chưa sẵn sàng.'],
    tip: 'Trả lời gián tiếp bằng hành động xử lý vấn đề ("bring in extra chairs") khớp hoàn toàn ngữ cảnh.'
  },
  {
    id: 'l77',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'We’re running low on copy paper.',
    options: ['A. I’ll place an order with our supplier today.', 'B. Yes, I ran three miles.', 'C. On the third shelf.'],
    answer: 0,
    viQuestion: 'Chúng ta sắp hết giấy photo rồi.',
    viOptions: ['A. Hôm nay tôi sẽ đặt hàng với nhà cung cấp.', 'B. Vâng, tôi đã chạy 3 dặm.', 'C. Ở kệ thứ ba.'],
    tip: 'Câu trần thuật báo sắp hết đồ → Chọn giải pháp "place an order". Câu B là bẫy đồng âm "running low" vs "ran"!'
  },
  {
    id: 'l78',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'The traffic on the highway is really heavy this morning.',
    options: ['A. Let’s take the local side roads instead.', 'B. It weighs about ten kilos.', 'C. Yes, my car is parked outside.'],
    answer: 0,
    viQuestion: 'Giao thông trên cao tốc sáng nay đông kinh khủng.',
    viOptions: ['A. Hãy đi đường nhánh nội đô thay vào đó đi.', 'B. Nó nặng khoảng 10 cân.', 'C. Vâng, xe tôi đỗ ngoài kia.'],
    tip: 'Câu B là bẫy đồng âm "heavy traffic" (kẹt xe) vs "weighs" (cân nặng). Chọn A đề xuất hướng đi khác.'
  },
  {
    id: 'l79',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'Our flight to Chicago has been delayed by two hours.',
    options: ['A. Let’s notify the client so they don’t wait.', 'B. From gate fourteen.', 'C. I packed two suitcases.'],
    answer: 0,
    viQuestion: 'Chuyến bay đi Chicago của chúng ta bị hoãn 2 tiếng rồi.',
    viOptions: ['A. Hãy báo cho khách hàng biết để họ khỏi chờ.', 'B. Từ cổng số 14.', 'C. Tôi đã xếp 2 chiếc vali.'],
    tip: 'Câu trần thuật báo sự cố trễ chuyến → Đáp án đúng đưa ra hành động ứng phó hợp lý (báo cho khách).'
  },
  {
    id: 'l80',
    type: 'ĐỀ NGHỊ / TRẦN THUẬT',
    question: 'You remembered to lock the warehouse door, didn’t you?',
    options: ['A. Yes, I double-checked it before leaving.', 'B. The warehouse is downtown.', 'C. No, I don’t remember his name.'],
    answer: 0,
    viQuestion: 'Bạn đã nhớ khóa cửa nhà kho rồi, phải không?',
    viOptions: ['A. Vâng, tôi đã kiểm tra kỹ hai lần trước khi về.', 'B. Nhà kho ở trung tâm thành phố.', 'C. Không, tôi không nhớ tên anh ấy.'],
    tip: 'Câu hỏi đuôi ("... didn’t you?") → Trả lời Yes + xác nhận đã kiểm tra kỹ ("double-checked").'
  }
];
