/* ============================================================
   PHÒNG NHẠC — QUẢN LÝ DANH SÁCH NHẠC (host miễn phí, không server)
   ------------------------------------------------------------
   ► File này DÀNH RIÊNG cho việc thêm / sửa / xoá bản nhạc.

   NHẠC LƯU Ở ĐÂU? — các host FREE cho phép nhúng (đã test CORS + tua):
   ─────────────────────────────────────────────────────────────
   1. CLOUDINARY (đang dùng) — free 25GB, link dạng:
        https://res.cloudinary.com/<cloud_name>/video/upload/v<VERSION>/<FILE>.flac
      (Media Library → chọn file → Copy URL)

   2. GITHUB + jsDelivr — repo public, link:
        https://cdn.jsdelivr.net/gh/<user>/<repo>@main/<file>.mp3

   3. INTERNET ARCHIVE — archive.org, hợp lệ với nhạc public domain.

   ⚠ KHÔNG dùng Google Drive/Dropbox — họ chặn trình duyệt gọi thẳng (403).

   CÁCH THÊM BẢN NHẠC MỚI:
   ──────────────────────
   1. Copy một khối { ... } có sẵn, dán xuống cuối danh sách.
   2. Điền: title / artist / tag (chip lọc) / src (link trực tiếp) / cover.
   3. (Tuỳ chọn) Điền lyrics — lời bài hát, xuống dòng bằng Enter;
      để '' nếu bản nhạc không lời (nút "Lời" sẽ tự ẩn/mờ đi).
   4. Lưu file, tải lại trang là xong.
   ============================================================ */

const TRACKS = [
  {
    title: "Chill 1128",
    artist: "",
    tag: "",
    src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1795945493/Chill.wav",
    cover: "",
    lyrics: `[Verse]\nChiều buông nắng nhạt bên hiên nhà\nGió khẽ lay nhẹ cành hoa rơi\nTiếng đàn vang lên trong đêm vắng\nNhớ về những ngày ta bên nhau\n\n[Chorus]\nDẫu cho năm tháng trôi qua mau\nKỷ niệm xưa vẫn còn đây\nMột khúc hát êm như cơn gió\nRu lòng ai thôi đắng cay\n\n[Verse]\nÁnh đèn phố nhỏ lung linh soi\nBước chân chậm rãi qua con đường\nTừng nốt nhạc ngân theo gió mát\nChứa chan bao nỗi niềm thương nhớ\n\n[Chorus]\nDẫu cho năm tháng trôi qua mau\nKỷ niệm xưa vẫn còn đây\nMột khúc hát êm như cơn gió\nRu lòng ai thôi đắng cay`,
  },
  {
    title: "Nhịp Mưa Trên Kính Xe",
    artist: "",
    tag: "",
    src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1795942225/Nhi%CC%A3p_mu%CC%9Ba_tre%CC%82n_ki%CC%81nh_xe.flac",
    cover: "",
    lyrics: `Gạt mưa khẽ lướt qua ô cửa mờ
Đèn đường vàng nhạt soi lên vệt nhớ
Mọi ồn ào ngoài kia bỗng hóa xa xôi
Chỉ còn ta với nhịp thở chậm trôi.

Chẳng cần đi nhanh cho kịp ngày mai
Cứ để bánh xe lăn đều, khoan thai
Những muộn phiền cũ theo làn nước trôi
Rửa sạch những mệt nhoài trên đôi vai.

[Pre-Chorus]
Kính xe ngăn cách cơn gió lạnh bên ngoài
Mà trong lồng ngực sao thấy bình yên dài
Từng nốt nhạc trầm như bàn tay vỗ về
Dẫn ta đi qua những ngày chông chênh.

[Chorus]
Mưa cứ rơi đi, cho lòng nhẹ tênh
Ánh đèn phố đêm dịu dàng soi bước chân
Không cần đúng sai, không cần gồng lên
Chỉ cần nghe tim mình đang yên bình.

Một vòng tay ấm giữa màn đêm mưa
Chữa lành vết xước của những ngày xưa
Lái xe chậm lại, mở hé khung trời
Cảm ơn cơn mưa đã ghé qua đời.

[Verse]
Vệt sáng loang ra trên mặt đường trơn
Giống như kỷ niệm chẳng còn làm ta buồn
Một chút se lạnh, một chút hương đêm
Đủ để thấy mình vẫn đang lớn lên.

[Chorus]
Mưa cứ rơi đi, cho lòng nhẹ tênh
Ánh đèn phố đêm dịu dàng soi bước chân
Không cần đúng sai, không cần gồng lên
Chỉ cần nghe tim mình đang yên bình.

Một vòng tay ấm giữa màn đêm mưa
Chữa lành vết xước của những ngày xưa
Lái xe chậm lại, mở hé khung trời
Cảm ơn cơn mưa đã ghé qua đời.

[Outro]
Gạt mưa vẫn hát... rì rào, rì rào...
Rồi mưa sẽ tạnh... và trời sẽ sao...
Cứ bình yên nhé... trên chuyến xe này...
Một ngày dịu dàng... khép lại nơi đây.`,
  },
  {
    title: "Chiều Đèn Vàng",
    artist: "",
    tag: "",
    src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1795942218/Chie%CC%82%CC%80u_%C4%90e%CC%80n_Va%CC%80ng.flac",
    cover: "",
    lyrics: `[Verse]\nNắng nhạt phai trên ô cửa sổ nhỏ\nGió khẽ lay từng chiếc lá mơ màng\nPhố lên đèn cho lòng ai bỗng nhớ\nMột thoáng qua nghe dịu dàng miên man\n\n[Pre-Chorus]\nChậm lại thôi cho thời gian ngừng trôi\nGiọt cà phê rơi khẽ chạm bờ môi\nTừng phím dương cầm kể chuyện ngày cũ\nNghe bình yên trong từng nhịp thở thôi\n\n[Chorus]\nDù ngày mai có bao điều đổi thay\nDù dòng đời cuốn trôi đi tháng ngày\nChỉ cần ta giữ cho nhau giây phút này\nÁnh đèn vàng sưởi ấm đôi vai gầy\nChill trong từng nốt nhạc êm say\n`,
  },
  // {
  //   title: "Lofi Christmas",
  //   artist: "",
  //   tag: "",
  //   src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1795942579/lofi_christmas2.flac",
  //   cover: "",
  //   lyrics: "",
  // },
  // {
  //   title: "Giáng Sinh",
  //   artist: "",
  //   tag: "",
  //   src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1795942584/Gia%CC%81ng_Sinh_1.flac",
  //   cover: "",
  //   lyrics: "",
  // },
  // {
  //   title: "Vibe Code Rap",
  //   artist: "",
  //   tag: "",
  //   src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1795942626/vibe-code-rap.flac",
  //   cover: "",
  //   lyrics: "",
  // },
  {
    title: "Yêu - Xuân Điệu",
    artist: "",
    tag: "Thơ",
    src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1795945404/yeu-xuan-dieu.flac",
    cover: "",
    lyrics: `[intro]\nmột ít... một ít...\nyêu là chết trong lòng một ít\n\n[verse]\nhai giờ sáng anh vẫn online\nseen không rep em đọc lại từng line\nbạn em bảo mày ơi dại thôi\nnhưng con tim đâu biết nghe lời ai\nem định lùi định giữ khoảng cách\nanh nhắn một câu plan sập trong một nhịp\nyeah em dại thật đấy\nnhưng dại vì anh em thấy cũng đáng\nngười ta nói yêu là chết trong lòng một ít\nem sợ lắm nhưng sợ mất anh hơn\nmỗi lần màn hình sáng lên tên anh\nem tự hỏi đây là đau hay hạnh phúc\n\n[chorus]\nyêu là chết trong lòng một ít\nvậy mà em vẫn cứ bước\nanh yêu em mà em có yêu anh không\nchẳng chắc gì mà em khờ dại quá\nyêu là chết trong lòng một ít\nthì chết cùng anh cũng thích\nkhôn ngoan làm gì khi tim đã chọn\nem chọn dại khờ vì anh là anh\n\n[verse]\nđêm nay em gọi anh bắt máy ngay\ngiọng anh ngái ngủ mà em muốn khóc luôn\nyêu là nửa muốn nắm thật chặt\nnửa muốn buông sợ mai anh tổn thương\nem không hứa ngày mai trọn vẹn\nchỉ hứa hôm nay em thật lòng\n\n[bridge]\nngười khôn chớ yêu nhiều\nyêu nhiều thì khổ nhiều\nnhưng nếu hạnh phúc của anh là em\nthì xin lỗi em không nỡ khôn ngoan\n\n[inst]\n\n[chorus]\nyêu là chết trong lòng một ít\nvậy mà em vẫn cứ bước\nanh yêu em mà em có yêu anh không\nchẳng chắc gì mà em khờ dại quá\nyêu là chết trong lòng một ít\nthì chết cùng anh cũng thích\nkhôn ngoan làm gì khi tim đã chọn\nem chọn dại khờ vì anh là anh\n\n[outro]\nyêu là chết trong lòng một ít\nmà chết vì anh em thấy đáng\n\n`,
  },
  {
    title: "Vội Vàng - Xuân Điệu",
    artist: "",
    tag: "Thơ",
    src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1796033526/voi-vang-xuan-dieu-rock.wav",
    cover: "",
    lyrics: `[Verse 1]
Tháng Giêng tươi ngon như môi kề bên
Ong bướm xoay vần trong tuần trăng mật
Đất trời bừng sáng như thiên đường trước mắt
Nhịp tim reo vang gọi từng bước chân nhanh!

[Pre-Chorus]
Muốn giữ nắng vàng cho màu không phai nhạt
Muốn níu gió ngàn đừng lướt qua mau
Thời gian lao nhanh chẳng chờ ai một nhịp
Tuổi trẻ bùng lên, không thể đứng yên đâu!

[Chorus]
Bật lên đi thôi, khi nắng chưa nghiêng chiều muộn!
Ôm trọn từng hơi thở, từng luồng gió thanh xuân
Cho ngập tràn hương sắc, cho rực rỡ ánh dương
Sống nhanh hơn, sống hết mình trong từng nhịp đập hôm nay
Đừng để ngày trôi qua lặng lẽ trên tay
Tuổi trẻ này rực cháy, yêu đời say mê nhất đây!

[Verse 2]
Trời đất bao la, ta sống từng giây phút
Chẳng chờ ngày mai mới cất tiếng cười
Thế giới rộng mở đón ta vào cuộc chơi
Mỗi bước chân đi là một bản nhạc tươi!

[Pre-Chorus]
Càng đi càng thấy nắng ấm tràn đầy lối
Sợ gì thời gian khi lòng còn thiết tha
Nhịp trống dồn vang giục mùa xuân rực lửa
Chạy tới tương lai, chẳng ngại ngùng chi cả!

[Chorus]
Bật lên đi thôi, khi nắng chưa nghiêng chiều muộn!
Ôm trọn từng hơi thở, từng luồng gió thanh xuân
Cho ngập tràn hương sắc, cho rực rỡ ánh dương
Sống nhanh hơn, sống hết mình trong từng nhịp đập hôm nay
Đừng để ngày trôi qua lặng lẽ trên tay
Tuổi trẻ này rực cháy, yêu đời say mê nhất đây!

[Bridge]
Nhanh lên nào! Nhanh lên nào!
Gió đang hát vang trên đầu
Không chần chừ, không âu lo
Chạm vào thanh xuân ngay lúc này!

[Chorus]
Bật lên đi thôi, khi nắng chưa nghiêng chiều muộn!
Ôm trọn từng hơi thở, từng luồng gió thanh xuân
Cho ngập tràn hương sắc, cho rực rỡ ánh dương
Sống nhanh hơn, sống hết mình trong từng nhịp đập hôm nay
Đừng để ngày trôi qua lặng lẽ trên tay
Tuổi trẻ này rực cháy, yêu đời say mê nhất đây!

[Outro]
Từng giây phút này... bùng nổ trong ta!
Sống trọn vẹn... tuổi trẻ không phai nhòa!
Đi thôi nào... nắng mai đang chờ ta!`,
  },
  {
    title: "Vụt Mất (Wanbi)",
    artist: "",
    tag: "",
    src: "https://res.cloudinary.com/txlzqa4u/video/upload/v1796033167/vut-mat-wanbi-2.wav",
    cover: "",
    lyrics: `[verse]
Nhìn em lạc bước rơi dần trong bóng đêm
Nụ cười khô héo thêm vì em chọn cho em một hướng đi rồi
Níu kéo chỉ thêm sầu thôi ngày dài êm trôi
Vụt mất từng chiều những kỷ niệm của tình yêu

[pre-chorus]
Lặng lẽ nhận ra nhiều điều
Mong thời gian dần trôi qua mau những ký ức buồn
Mưa càng rơi nhiều hơn hạt mưa vẫn cứ tuôn
Còn đây niềm đau khi ta rời xa nhau mà sao ôm lấy bao ngày sau

[chorus]
Sẽ về đâu vì khi giờ đây anh cứ bước hoài
Hình bóng ai ngập trong màn mưa đã nhạt phai
Để rồi mình anh nghe mưa còn rơi mãi bên đời từ khi đã mất em
Còn nơi đây kỷ niệm xưa em đã ra đi một chiều mưa
Bao nỗi cô đơn biết sao đếm cho vừa
Cuộc tình ta chợt vụt mất như mới hôm nao còn ngây ngất
Nay đã xa rồi chỉ là dĩ vãng thôi

[bridge]
Và anh vẫn đợi chờ em anh sẽ mãi yêu một mình em
Cho dẫu đã quên những năm tháng êm đềm
Hình bóng ấy dường như đã theo giấc chiêm bao ngày hôm qua
Sẽ mãi phôi pha cuộc tình đã rời xa

[chorus]
Nhìn em lạc bước rơi dần trong bóng đêm
Nụ cười khô héo thêm vì em chọn cho em một hướng đi rồi
Níu kéo chỉ thêm sầu thôi ngày dài êm trôi
Vụt mất từng chiều những kỷ niệm của tình yêu
Lặng lẽ nhận ra nhiều điều
Mong thời gian dần trôi qua mau những ký ức buồn
Mưa càng rơi nhiều hơn hạt mưa vẫn cứ tuôn
Còn đây niềm đau khi ta rời xa nhau mà sao ôm lấy bao ngày sau
Sẽ về đâu vì khi giờ đây anh cứ bước hoài
Hình bóng ai ngập trong màn mưa đã nhạt phai
Để rồi mình anh nghe mưa còn rơi mãi bên đời từ khi đã mất em

[outro]
Và anh vẫn đợi chờ em anh sẽ mãi yêu một mình em
Cho dẫu đã quên những năm tháng êm đềm
Hình bóng ấy dường như đang theo giấc chiêm bao ngày hôm qua
Đã mãi xa rồi mà nước mắt còn rơi`,
  },
];

/* Cho app.js dùng — KHÔNG sửa dòng này */
window.PHONGNHAC_TRACKS = TRACKS;
