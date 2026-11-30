/* ============================================================
   Phòng Nhạc — tiện ích LỜI BÀI HÁT (thuần, không DOM)
   ------------------------------------------------------------
   Dùng cả browser (window.PhongNhacLyrics) lẫn Node (tests).
   Lời trong js/tracks.js là chuỗi nhiều dòng, xuống dòng bằng \n.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PhongNhacLyrics = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  /* Chuỗi lời -> mảng dòng hiển thị:
     - tách theo \n hoặc \r\n
     - KHÔNG đổi nội dung từng dòng (giữ nguyên khoảng trắng người nhập)
     - chỉ cắt các dòng rỗng (trim() === '') ở ĐẦU và CUỐI mảng,
       dòng rỗng ở GIỮA được giữ lại (tách khổ thơ) */
  function normalize(raw) {
    if (!raw) return [];
    const lines = String(raw).split(/\r?\n/);
    while (lines.length && lines[0].trim() === '') lines.shift();
    while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    return lines;
  }

  /* Bài có lời "thật" không? — chuỗi chỉ toàn khoảng trắng coi như không */
  function hasLyrics(track) {
    if (!track) return false;
    const lines = normalize(track.lyrics);
    return lines.some((l) => l.trim() !== '');
  }

  return { normalize, hasLyrics };
});
