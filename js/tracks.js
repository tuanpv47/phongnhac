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
    title: 'Chill 1128',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795945493/Chill.wav',
    cover: '',
    lyrics: ''
  },
  {
    title: 'Nhịp Mưa Trên Kính Xe',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795942225/Nhi%CC%A3p_mu%CC%9Ba_tre%CC%82n_ki%CC%81nh_xe.flac',
    cover: '',
    lyrics: ''
  },
  {
    title: 'Chiều Đèn Vàng',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795942218/Chie%CC%82%CC%80u_%C4%90e%CC%80n_Va%CC%80ng.flac',
    cover: '',
    lyrics: ''
  },
  {
    title: 'Lofi Christmas',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795942579/lofi_christmas2.flac',
    cover: '',
    lyrics: ''
  },
  {
    title: 'Giáng Sinh',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795942584/Gia%CC%81ng_Sinh_1.flac',
    cover: '',
    lyrics: ''
  },
  {
    title: 'Vibe Code Rap',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795942626/vibe-code-rap.flac',
    cover: '',
    lyrics: ''
  },
  {
    title: 'Yêu - Xuân Điệu',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795945404/yeu-xuan-dieu.flac',
    cover: '',
    lyrics: ''
  },
  {
    title: 'Vụt Mất (Wanbi) - Remake',
    artist: '',
    tag: '',
    src: 'https://res.cloudinary.com/txlzqa4u/video/upload/v1795945398/vut-mat-wanbi-1.flac',
    cover: '',
    lyrics: ''
  }
];

/* Cho app.js dùng — KHÔNG sửa dòng này */
window.PHONGNHAC_TRACKS = TRACKS;
