/* ============================================================
   Phòng Nhạc — logic trình phát (KHÔNG CẦN SERVER, KHÔNG CẦN API KEY)
   ► End-user chỉ bấm play các bản nhạc có sẵn — không thêm bài từ UI.
   ► File audio CHỈ được tải khi bấm phát (lazy load, tiết kiệm băng thông).
   ► src trong js/tracks.js là LINK TRỰC TIẾP đến file audio (mp3/ogg/wav...)
     từ bất kỳ host nào cho phép nhúng: GitHub, jsDelivr, Internet Archive,
     Cloudflare R2, Cloudinary, Firebase Storage...
     (Google Drive KHÔNG dùng được — nó chặn trình duyệt gởi thẳng.)
   ============================================================ */

/* ---------- 1. DANH SÁCH NHẠC ----------
   Quản lý trong js/tracks.js — chỉ cần sửa file đó khi thêm bài mới.
   (Tên biến LIBRARY để tránh trùng `const TRACKS` trong tracks.js —
    hai file script dùng chung global scope, trùng tên sẽ làm app chết.) */
const LIBRARY = (window.PHONGNHAC_TRACKS || []);

/* ---------- 2. Lấy phần tử ---------- */
const $ = (id) => document.getElementById(id);

const audio      = $("audio");
const pbArt      = $("pbArt");
const pbTitle    = $("pbTitle");
const pbArtist   = $("pbArtist");
const playBtn    = $("btnPlay");
const prevBtn    = $("btnPrev");
const nextBtn    = $("btnNext");
const shuffleBtn = $("btnShuffle");
const repeatBtn  = $("btnRepeat");
const seekEl     = $("seek");
const volEl      = $("vol");
const curTimeEl  = $("curTime");
const durTimeEl  = $("durTime");
const listEl     = $("trackList");
const emptyEl    = $("listEmpty");
const searchEl   = $("searchInput");
const chipsEl    = $("tagChips");
const playerbar  = $("playerbar");
const lyricsBtn    = $("btnLyrics");
const lyricsPanel  = $("lyricsPanel");
const lyricsTitleEl = $("lyricsTitle");
const lyricsBodyEl  = $("lyricsBody");
const lyricsCloseBtn = $("lyricsClose");
const toastEl    = $("toast");
const toggleEl    = $("listToggle");
const toggleLabel = $("listToggleLabel");

/* ---------- 3. Trạng thái ---------- */
let queue = [];          // các bản nhạc đang hiển thị (sau lọc)
let currentId = null;    // id bài đang phát (ổn định khi lọc/sort)
let shuffle = false;
let repeatMode = 0;      // 0: tắt, 1: lặp tất cả, 2: lặp một bài
let toastTimer = null;
let errNotified = false;
let activeTag = "Tất cả";
let lyricsOpen = false;   // panel lời bài hát đang mở? (đóng mặc định, không auto-mở)

/* Thu gọn danh sách: chỉ hiện COLLAPSED_COUNT bài đầu, tránh trang dài
   khi thư viện lớn. Đang tìm kiếm/lọc thì luôn hiện hết kết quả. */
const COLLAPSED_COUNT = 6;
let expanded = false;

/* gán id ổn định cho từng bài */
LIBRARY.forEach((t, i) => { t.id = "t" + i; });

/* ---------- 4. Lời bài hát ----------
   normalize/hasLyrics ở js/lyrics.js (window.PhongNhacLyrics).
   Panel nằm trong .playerbar, trượt lên PHÍA TRÊN thanh điều khiển.
   Nguyên tắc: không auto-mở, đóng khi bài không có lời, nội dung luôn
   là của bài ĐANG phát (refreshLyricsPanel gọi trong loadTrack). */
function currentTrack() {
  return LIBRARY.find((t) => t.id === currentId) || null;
}

function setLyricsPanel(open) {
  lyricsOpen = !!open;
  lyricsPanel.classList.toggle("open", lyricsOpen);
  lyricsBtn.setAttribute("aria-expanded", String(lyricsOpen));
}

function refreshLyricsPanel() {
  const t = currentTrack();
  const has = window.PhongNhacLyrics
    ? window.PhongNhacLyrics.hasLyrics(t)
    : false;
  lyricsBtn.disabled = !has;

  lyricsTitleEl.textContent = t && t.title
    ? "Lời bài hát — " + t.title
    : "Lời bài hát";

  lyricsBodyEl.innerHTML = "";               // chỉ element tạo mới, nội dung chèn bằng textContent
  const lines = window.PhongNhacLyrics
    ? window.PhongNhacLyrics.normalize(t && t.lyrics)
    : [];
  if (!lines.length || !has) {
    const p = document.createElement("p");
    p.className = "lyrics-empty";
    p.textContent = "Bản này chưa có lời.";
    lyricsBodyEl.appendChild(p);
  } else {
    lines.forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;                  // nguyên văn, không bao giờ interpreted như HTML
      lyricsBodyEl.appendChild(p);
    });
  }

  // panel đang mở mà bài mới không có lời -> đóng cho đỡ trống trải
  if (lyricsOpen && !has) setLyricsPanel(false);
}

/* ---------- 5. Link phát ----------
   src là link trực tiếp đến file audio -> dùng nguyên.
   (Để tương thích cũ: nếu ai vẫn dán link Drive thì trả về "" vì không phát được.) */
function toPlayableUrl(input) {
  const s = String(input).trim();
  if (!s) return "";
  if (/drive\.google\.com|docs\.google\.com/.test(s)) return ""; // Drive chặn browser
  return s; // link audio trực tiếp (mp3/ogg/wav/flac...) từ host tự do
}

/* ---------- 5. Toast ---------- */
function toast(msg, type = "info", ms = 3200) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.dataset.type = type;
  toastEl.classList.add("show");
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

/* ---------- 6. Định dạng thời gian ---------- */
function fmt(sec) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* ---------- 7. Danh sách + bộ lọc ---------- */
function allTracks() {
  return LIBRARY.filter((t) => t && t.src);
}

function tagsOf() {
  return ["Tất cả", ...new Set(allTracks().map((t) => t.tag).filter(Boolean))];
}

function visibleTracks() {
  const q = (searchEl.value || "").trim().toLowerCase();
  return allTracks().filter((t) => {
    const okTag = activeTag === "Tất cả" || t.tag === activeTag;
    const okText = !q ||
      (t.title || "").toLowerCase().includes(q) ||
      (t.artist || "").toLowerCase().includes(q);
    return okTag && okText;
  });
}

function isFiltering() {
  return (searchEl.value || "").trim() !== "" || activeTag !== "Tất cả";
}

function renderChips() {
  chipsEl.innerHTML = "";
  tagsOf().forEach((tag) => {
    const b = document.createElement("button");
    b.className = "chip" + (tag === activeTag ? " on" : "");
    b.textContent = tag;
    b.type = "button";
    b.addEventListener("click", () => {
      activeTag = tag;
      renderChips();
      renderList();
    });
    chipsEl.appendChild(b);
  });
}

function renderList() {
  listEl.innerHTML = "";
  const items = visibleTracks();
  queue = items;   // queue luôn chứa TOÀN BỘ kết quả lọc -> next/prev/shuffle chạy hết thư viện

  emptyEl.hidden = items.length > 0;

  const filtering = isFiltering();
  const shown = (filtering || expanded) ? items.length : Math.min(COLLAPSED_COUNT, items.length);

  items.slice(0, shown).forEach((t) => {
    const li = document.createElement("li");
    li.className = "track" + (t.id === currentId ? " active" : "");
    li.dataset.id = t.id;

    const num = document.createElement("span");
    num.className = "t-num";
    num.textContent = allTracks().indexOf(t) + 1;

    const art = document.createElement("div");
    art.className = "t-art";
    if (t.cover) {
      const img = document.createElement("img");
      img.src = t.cover;
      img.alt = "";
      img.loading = "lazy";
      art.appendChild(img);
    } else {
      art.textContent = "♪";
    }

    const meta = document.createElement("div");
    meta.className = "t-meta";
    const strong = document.createElement("strong");
    strong.textContent = t.title;
    const span = document.createElement("span");
    span.textContent = t.artist || "";
    meta.append(strong, span);

    const frag = document.createDocumentFragment();
    frag.append(num, art, meta);

    if (t.tag) {
      const tagEl = document.createElement("span");
      tagEl.className = "t-tag";
      tagEl.textContent = t.tag;
      frag.append(tagEl);
    }

    const eq = document.createElement("div");
    eq.className = "t-eq";
    eq.append(...Array.from({ length: 3 }, () => document.createElement("i")));
    frag.append(eq);

    const btn = document.createElement("button");
    btn.className = "t-play";
    btn.title = "Phát bài này";
    btn.type = "button";
    btn.setAttribute("aria-label", "Phát " + t.title);
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5-13-7.5z"/></svg>';
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      playIndex(t.id);
    });
    frag.append(btn);

    li.addEventListener("click", () => playIndex(t.id));
    li.append(frag);
    listEl.appendChild(li);
  });

  /* nút thu gọn / xem tất cả */
  if (!toggleEl) return;
  const hasMore = shown < items.length;
  const canCollapse = expanded && !filtering && items.length > COLLAPSED_COUNT;
  if (hasMore || canCollapse) {
    toggleEl.hidden = false;
    toggleEl.classList.toggle("open", !hasMore);
    toggleLabel.textContent = hasMore
      ? `Xem tất cả ${items.length} bản nhạc`
      : "Thu gọn danh sách";
  } else {
    toggleEl.hidden = true;
  }
}

/* Đang phát một bài bị ẩn (next/shuffle khi danh sách thu gọn)
   -> tự mở danh sách và cuộn tới bài đang phát */
function revealCurrentRow() {
  if (!currentId) return;
  if (!isFiltering() && !expanded && queue.findIndex((t) => t.id === currentId) >= COLLAPSED_COUNT) {
    expanded = true;
    renderList();
  }
  const row = listEl.querySelector(`.track[data-id="${currentId}"]`);
  if (row) row.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

if (toggleEl) {
  toggleEl.addEventListener("click", () => {
    expanded = !expanded;
    renderList();
    if (expanded) {
      const rows = listEl.querySelectorAll(".track");
      const target =
        (currentId && listEl.querySelector(`.track[data-id="${currentId}"]`)) ||
        rows[COLLAPSED_COUNT] || rows[rows.length - 1];
      if (target) target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

/* cập nhật đúng row active, không render lại toàn bộ (tránh flicker ảnh bìa) */
function highlightRow() {
  listEl.querySelectorAll(".track").forEach((el) => {
    el.classList.toggle("active", el.dataset.id === currentId);
  });
}

/* tiêu đề tab theo bài đang phát */
function syncTabTitle() {
  const t = LIBRARY.find((x) => x.id === currentId);
  document.title = !audio.paused && t
    ? `▶ ${t.title} — Phòng Nhạc`
    : "Phòng Nhạc — Nghe nhạc chậm rãi, như ở nhà";
}
document.addEventListener("visibilitychange", syncTabTitle);

/* ---------- 8. Phát nhạc ----------
   MỘT NGUỒN STATE DUY NHẤT: playState ("idle" | "loading" | "playing" | "paused")
   → icon play/pause/spinner LUÔN đồng bộ theo đúng 1 biến này,
     không còn lệch trạng thái khi bấm nhanh, đổi bài, lỗi mạng... */
let playState = "idle";

function applyState() {
  const playing = playState === "playing";
  const loading = playState === "loading";
  /* icon play/pause/spinner do CSS điều khiển theo 2 class này
     (is-playing → ⏸ | mặc định/is-loading → ▶ / spinner) */
  document.body.classList.toggle("is-playing", playing);
  document.body.classList.toggle("is-loading", loading);
  playBtn.title = playing ? "Tạm dừng" : "Phát";
  syncTabTitle();
}
function ensureBar() {
  playerbar.classList.add("show");
}

function loadTrack(id) {
  const t = LIBRARY.find((x) => x.id === id);
  if (!t) return;
  currentId = id;
  errNotified = false;
  audio.src = toPlayableUrl(t.src);

  pbTitle.textContent = t.title;
  pbArtist.textContent = t.artist || "";
  if (t.cover) {
    pbArt.style.backgroundImage = `url("${t.cover}")`;
    pbArt.textContent = "";
  } else {
    pbArt.style.backgroundImage = "";
    pbArt.textContent = "♪";
  }

  seekEl.value = 0;
  seekEl.style.setProperty("--val", "0%");
  curTimeEl.textContent = "0:00";
  durTimeEl.textContent = "0:00";

  ensureBar();
  highlightRow();
  revealCurrentRow();
  refreshLyricsPanel();
  updateMediaSession(t);
}

function playIndex(id) {
  if (id === currentId && audio.src && !audio.paused) {
    pause();
    return;
  }
  if (id !== currentId) loadTrack(id);
  play();
}

function play() {
  if (!queue.length) return;
  if (!currentId || !audio.src) {
    loadTrack((queue[0] || allTracks()[0]).id);
  }

  // bấm phát -> bắt đầu tải file từ nguồn, spinner tới khi nghe được
  playState = "loading";
  applyState();
  audio.play()
    .then(() => {
      if (playState === "loading") { playState = "playing"; applyState(); }
    })
    .catch((err) => {
      if (playState !== "loading") return;      // user đã đổi bài/hủy giữa chừng
      playState = "paused";
      applyState();
      if (!errNotified && err && err.name !== "AbortError") {
        errNotified = true;
        toast("Không phát được bản nhạc này: " + (err.message || "lỗi không rõ"), "error", 5200);
      }
    });
}

function pause() {
  playState = "paused";   // đặt TRƯỚC audio.pause() để event handler không ghi đè
  applyState();
  audio.pause();
}

/* nút chính + phím Space dùng chung — chống double-play khi đang loading */
function togglePlay() {
  if (playState === "loading" || !audio.paused) pause();
  else play();
}

function next() {
  if (!queue.length) return;
  if (shuffle) {
    let n;
    if (queue.length === 1) n = 0;
    else {
      do { n = Math.floor(Math.random() * queue.length); } while (currentId && queue[n].id === currentId);
    }
    loadTrack(queue[n].id);
    play();
    return;
  }
  const idx = queue.findIndex((t) => t.id === currentId);
  let n = idx + 1;
  if (n >= queue.length) {
    if (repeatMode >= 1) n = 0;                       // lặp tất cả
    else { pause(); return; }                          // hết danh sách
  }
  loadTrack(queue[n].id);
  play();
}

function prev() {
  if (!queue.length) return;
  if (audio.currentTime > 3) {          // đang phát quá 3s -> tua về đầu
    audio.currentTime = 0;
    return;
  }
  const idx = queue.findIndex((t) => t.id === currentId);
  let n = idx - 1;
  if (n < 0) n = queue.length - 1;
  loadTrack(queue[n].id);
  play();
}

/* ---------- 9. Sự kiện điều khiển ---------- */
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);

shuffleBtn.addEventListener("click", () => {
  shuffle = !shuffle;
  shuffleBtn.classList.toggle("on", shuffle);
  shuffleBtn.setAttribute("aria-pressed", String(shuffle));
  toast(shuffle ? "Bật phát ngẫu nhiên 🔀" : "Tắt phát ngẫu nhiên", "info", 1600);
});

repeatBtn.addEventListener("click", () => {
  repeatMode = (repeatMode + 1) % 3;
  repeatBtn.classList.toggle("on", repeatMode !== 0);
  repeatBtn.dataset.mode = String(repeatMode);
  const names = ["Lặp lại: Tắt", "Lặp lại: Tất cả", "Lặp lại: Một bài"];
  repeatBtn.title = names[repeatMode];
  toast(names[repeatMode] + (repeatMode === 2 ? " 🔁" : repeatMode === 1 ? " 🔂" : ""), "info", 1600);
});

lyricsBtn.addEventListener("click", () => setLyricsPanel(!lyricsOpen));
lyricsCloseBtn.addEventListener("click", () => setLyricsPanel(false));

/* Seek */
seekEl.addEventListener("input", () => {
  seekEl.style.setProperty("--val", seekEl.value + "%");
  if (isFinite(audio.duration)) {
    curTimeEl.textContent = fmt((seekEl.value / 100) * audio.duration);
  }
});
seekEl.addEventListener("change", () => {
  if (isFinite(audio.duration)) {
    audio.currentTime = (seekEl.value / 100) * audio.duration;
  }
});

let seekDrag = false;
seekEl.addEventListener("pointerdown", () => (seekDrag = true));
window.addEventListener("pointerup", () => (seekDrag = false));
seekEl.addEventListener("pointercancel", () => (seekDrag = false));

audio.addEventListener("timeupdate", () => {
  if (isFinite(audio.duration) && audio.duration > 0 && !seekDrag) {
    const pct = (audio.currentTime / audio.duration) * 100;
    seekEl.value = pct;
    seekEl.style.setProperty("--val", pct + "%");
    curTimeEl.textContent = fmt(audio.currentTime);
  }
});
audio.addEventListener("loadedmetadata", () => {
  durTimeEl.textContent = fmt(audio.duration);
});
audio.addEventListener("ended", () => {
  if (repeatMode === 2) {              // lặp một bài
    audio.currentTime = 0;
    play();
  } else {
    next();
  }
});

/* audio events chỉ ĐỒNG BỘ state (không tự quyết) — tránh ghi đè lẫn nhau */
audio.addEventListener("play", () => {
  if (playState === "loading" || playState === "paused") { playState = "playing"; applyState(); }
});
audio.addEventListener("pause", () => {
  if (playState === "playing") { playState = "paused"; applyState(); }
});

// vòng đời tải file: loadstart/waiting = đang tải (nếu đang trong phiên phát)
audio.addEventListener("loadstart", () => { if (playState === "playing" || playState === "loading") { playState = "loading"; applyState(); } });
audio.addEventListener("waiting",   () => { if (playState === "playing") { playState = "loading"; applyState(); } });
audio.addEventListener("playing", () => { if (playState !== "idle") { playState = "playing"; applyState(); } });
audio.addEventListener("canplay", () => { if (playState === "loading") { playState = "playing"; applyState(); } });

// Lỗi tải file -> báo nhẹ nhàng thay vì im lặng
audio.addEventListener("error", () => {
  if (playState === "loading") { playState = "paused"; applyState(); }
  if (errNotified || !audio.currentSrc) return;
  errNotified = true;
  toast("Bản nhạc này tạm chưa tải được — bạn thử bản khác trước nhé. 🙏", "error", 5200);
});

/* Volume */
volEl.addEventListener("input", () => {
  audio.volume = volEl.value / 100;
  volEl.style.setProperty("--val", volEl.value + "%");
});
audio.volume = volEl.value / 100;
volEl.style.setProperty("--val", volEl.value + "%");

/* Tìm kiếm + lọc theo tâm trạng */
searchEl.addEventListener("input", renderList);

/* ---------- 10. Tốc phím ---------- */
document.addEventListener("keydown", (e) => {
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "button") return;

  if (e.code === "Space") { e.preventDefault(); togglePlay(); }
  else if (e.code === "ArrowRight") { e.preventDefault(); if (isFinite(audio.duration)) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); }
  else if (e.code === "ArrowLeft")  { e.preventDefault(); if (isFinite(audio.duration)) audio.currentTime = Math.max(0, audio.currentTime - 5); }
  else if (e.code === "ArrowUp")    { e.preventDefault(); volEl.value = Math.min(100, +volEl.value + 5); volEl.dispatchEvent(new Event("input")); }
  else if (e.code === "ArrowDown")  { e.preventDefault(); volEl.value = Math.max(0, +volEl.value - 5); volEl.dispatchEvent(new Event("input")); }
  else if (e.key.toLowerCase() === "n") next();
  else if (e.key.toLowerCase() === "p") prev();
});

/* ---------- 11. Media Session (tai nghe / lock screen) ---------- */
function updateMediaSession(t) {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.title || "Không tên",
    artist: t.artist || "",
    album: "Phòng Nhạc",
    artwork: t.cover ? [{ src: t.cover, sizes: "512x512", type: "image/jpeg" }] : [],
  });
  navigator.mediaSession.setActionHandler("play",  play);
  navigator.mediaSession.setActionHandler("pause", pause);
  navigator.mediaSession.setActionHandler("previoustrack", prev);
  navigator.mediaSession.setActionHandler("nexttrack", next);
  navigator.mediaSession.setActionHandler("stop", pause);
}

/* ---------- 12. Reveal on scroll (có fallback) ---------- */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
}

/* ---------- 16. Khởi động ---------- */
renderChips();
renderList();
refreshLyricsPanel();

if (!queue.length) {
  listEl.innerHTML = "";
  const li = document.createElement("li");
  li.className = "empty";
  li.innerHTML =
    "🎵 Chưa có bản nhạc nào." +
    "<br><small>Mở <code>js/tracks.js</code> và thêm link audio trực tiếp (mp3/ogg...) vào mảng TRACKS.</small>";
  listEl.appendChild(li);
  document.querySelectorAll(".chip").forEach((b) => (b.disabled = true));
  console.warn(
    "%c[Phòng Nhạc] Chưa có bản nhạc:%o",
    "color:#c26a4a;font-weight:bold",
    "Thêm link audio trực tiếp vào mảng TRACKS trong js/tracks.js."
  );
}
