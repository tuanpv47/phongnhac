# Hiện lời bài hát (Lyrics Panel) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm panel "Lời bài hát" trượt lên từ player bar: nút 📝 trên player bar, lời lấy từ trường `lyrics` trong `js/tracks.js`, bài không lời thì nút mờ đi.

**Architecture:** Dữ liệu lời nằm trong `TRACKS` (không server, không API). Logic thuần tách ra `js/lyrics.js` (module lưỡng cư Node + browser) để test được bằng `node:test`. Phần DOM (panel, nút, wiring vào `loadTrack`) nằm trong `app.js`/`index.html`, test bằng jsdom nạp đúng `index.html` thật.

**Tech Stack:** Vanilla JS/CSS/HTML (không build, không framework), `node:test` + `jsdom` (devDependency duy nhất).

**Spec:** Thiết kế ngắn đã duyệt (2025-11-30, hội thoại): (1) `tracks.js` thêm trường `lyrics` chuỗi nhiều dòng; (2) nút "Lời" trong nhóm nút player bar; (3) panel trượt lên phía trên player bar, cao tối đa ~40vh, nền giấy kem mờ + blur, cùng phong cách `.playerbar`; (4) bấm mở/đóng, đổi bài cập nhật lời, bài không lời nút disable, không auto-mở; (5) KHÔNG làm karaoke đồng bộ, KHÔNG tìm kiếm trong lời.

## Global Constraints

- Không framework, không build step, không API ngoài — thuần static như hiện tại.
- UI copy tiếng Việt, giọng "nhẹ nhàng, chỉn chu, không làm phiền".
- `js/lyrics.js` phải chạy được cả browser (global `window.PhongNhacLyrics`) lẫn Node (`module.exports`) — dùng guard `typeof module`.
- Lời chèn vào DOM bằng `textContent`, không dùng `innerHTML` cho nội dung lời.
- Không phá hành vi hiện có: player, filter, thu gọn danh sách, Media Session phải chạy như trước (smoke test bảo vệ).
- Commit đúng author `tuanpv47 <phanvantuan99hth@gmail.com>`.

## Review Focus

- Lời chỉ toàn khoảng trắng (`"  \n\n"`) → coi như không lời, nút phải disable (test: `hasLyrics` whitespace-only → false).
- Đang mở panel rồi đổi sang bài không lời → panel phải đóng, không giữ lời cũ (test: t4b).
- Lời có CRLF (`\r\n`) và dòng trống thừa cuối → render đúng dòng, không dòng rác (test: normalize CRLF).
- Lời chứa ký tự HTML (`<script>`, `<b>`) → phải hiển thị nguyên văn dạng text, không thực thi (test: textContent assertion).
- Đổi bài liên tục khi panel mở → nội dung luôn là của bài đang phát, không lệch (test: gọi loadTrack liên tiếp, assert lần cuối).

---

### Task 1: Hạ tầng test (node:test + jsdom)

**Files:**
- Create: `package.json`, `tests/helpers/dom.js`, `tests/smoke.test.js`
- Modify: `.gitignore` (thêm `node_modules/`)

**Interfaces:**
- Produces: helper `makeWindow()` trong `tests/helpers/dom.js` → `Promise<{ win, doc }>`: nạp `index.html` bằng `JSDOM.fromFile`, eval `js/tracks.js` rồi `js/app.js`, polyfill `scrollIntoView`, stub `audio.play/pause` trả Promise. Mọi test DOM ở task sau consume helper này.

- [ ] **Step 1: Ghi `package.json` + `.gitignore`**

```json
{
  "name": "phongnhac",
  "private": true,
  "scripts": { "test": "node --test tests/" }
}
```

`.gitignore` thêm 2 dòng: `node_modules/`, `.superpowers/`.

- [ ] **Step 2: Viết helper + smoke test (FAILING)**

`tests/helpers/dom.js`:

```js
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..', '..');

async function makeWindow() {
  const dom = await JSDOM.fromFile(path.join(ROOT, 'index.html'));
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.eval(window.readFileSyncSafe(path.join(ROOT, 'js', 'tracks.js')));
  window.eval(window.readFileSyncSafe(path.join(ROOT, 'js', 'app.js')));
  const audio = window.document.getElementById('audio');
  audio.play = () => Promise.resolve();
  audio.pause = () => {};
  return { win: window, doc: window.document };
}
module.exports = { makeWindow };
```

(sửa: `readFileSyncSafe` không tồn tại — helper dùng `fs.readFileSync` trực tiếp trong Node rồi truyền source vào `window.eval(source)`. Viết đúng ngay từ đầu: đọc 2 file bằng `fs.readFileSync`, eval lần lượt tracks.js rồi app.js.)

`tests/smoke.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const { makeWindow } = require('./helpers/dom.js');

test('app khởi động: thư viện nhạc nạp đúng 9 bài', async () => {
  const { win } = await makeWindow();
  assert.equal(win.PHONGNHAC_TRACKS.length, 9);
  assert.ok(win.document.getElementById('playerbar'));
});
```

- [ ] **Step 3: Chạy test xác nhận FAIL vì thiếu jsdom**

Run: `cd phongnhac && npm test`
Expected: FAIL — `Cannot find module 'jsdom'`

- [ ] **Step 4: Cài jsdom**

Run: `npm i -D jsdom`

- [ ] **Step 5: Chạy test xác nhận PASS**

Run: `npm test`
Expected: PASS 1/1 (số bài lấy theo số bài thật trong `tracks.js` tại thời điểm chạy — nếu khác 9 thì sửa assertion theo số THẬT, không sửa dữ liệu)

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json .gitignore tests/
git commit -m "chore: add node:test + jsdom harness"
```

---

### Task 2: Module `js/lyrics.js` (thuần, lưỡng cư)

**Files:**
- Create: `js/lyrics.js`, `tests/lyrics.test.js`

**Interfaces:**
- Produces: `normalize(raw) -> string[]` — tách `\r?\n`, bỏ dòng rỗng/whitespace ở ĐẦU và CUỐI mảng (giữ dòng trống ở giữa); `hasLyrics(track) -> boolean` — `normalize(track?.lyrics).length > 0`. Browser: `window.PhongNhacLyrics = { normalize, hasLyrics }`.

- [ ] **Step 1: Viết test FAILING** — `tests/lyrics.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const { normalize, hasLyrics } = require('../js/lyrics.js');

test('normalize tách CRLF và bỏ dòng rống đầu/cuối, giữ dòng rống giữa', () => {
  assert.deepEqual(normalize('a\r\n\r\nb\n\n'), ['a', '', 'b']);
  assert.deepEqual(normalize('một dòng'), ['một dòng']);
});
test('normalize an toàn với input rỗng/null', () => {
  assert.deepEqual(normalize(''), []);
  assert.deepEqual(normalize(null), []);
  assert.deepEqual(normalize(undefined), []);
});
test('hasLyrics: chỉ toàn whitespace = không có lời', () => {
  assert.equal(hasLyrics({ lyrics: '  \n\n \n' }), false);
  assert.equal(hasLyrics({ lyrics: 'hello\nworld' }), true);
  assert.equal(hasLyrics({}), false);
  assert.equal(hasLyrics(null), false);
});
```

- [ ] **Step 2: Chạy xác nhận FAIL**

Run: `npm test`
Expected: FAIL — `Cannot find module '../js/lyrics.js'`

- [ ] **Step 3: Viết `js/lyrics.js`**

```js
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PhongNhacLyrics = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function normalize(raw) {
    if (!raw) return [];
    return String(raw).split(/\r?\n/).map(l => l.trim()); // trim từng dòng? KHÔNG — chỉ trim đầu/cuối mảng
  }
  // Quyết định: giữ nguyên nội dung dòng (không trim trong dòng), chỉ cắt
  // chuỗi dòng rống (sau trim) ở hai đầu mảng:
  // lines = String(raw).split(/\r?\n/); sau đó while đầu/cuối có dòng trim() === '' thì bỏ.
  function hasLyrics(track) { return normalize(track && track.lyrics).length > 0; }
  return { normalize, hasLyrics };
});
```

(Chú thích trong code block là THIẾT KẾ: normalize phải (a) split `/\r?\n/`, (b) KHÔNG thay đổi nội dung từng dòng, (c) bỏ dòng rỗng (trim() === '') chỉ ở đầu và cuối mảng.)

- [ ] **Step 4: Chạy xác nhận PASS**

Run: `npm test`
Expected: PASS 4/4 (smoke + 3 lyrics)

- [ ] **Step 5: Commit**

```bash
git add js/lyrics.js tests/lyrics.test.js
git commit -m "feat: lyrics normalize/hasLyrics helpers (dual module)"
```

---

### Task 3: Panel + nút "Lời" (index.html, CSS, toggle trong app.js)

**Files:**
- Modify: `index.html` (nút + panel markup), `css/style.css`, `js/app.js`
- Create: `tests/lyrics-panel.test.js`

**Interfaces:**
- Consumes: `window.PhongNhacLyrics.hasLyrics` (Task 2), helper `makeWindow()` (Task 1).
- Produces: DOM ids `#btnLyrics` (button, trong `.pb-controls`, sau `#btnRepeat`), `#lyricsPanel` (trong `.playerbar`, ngoài `.pb-inner`), `#lyricsTitle`, `#lyricsBody`, `#lyricsClose`. Hàm trong app.js: `setLyricsPanel(open: boolean)` — bật/tắt class `open` trên panel + `aria-expanded` trên nút; `refreshLyricsPanel()` — đồng bộ nội dung/nút theo bài đang phát (Task 4 gọi trong `loadTrack`; Task 3 tạo sẵn, dùng cho trạng thái khởi đầu: chưa có bài → nút disable, panel đóng).

- [ ] **Step 1: Viết test FAILING** — `tests/lyrics-panel.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const { makeWindow } = require('./helpers/dom.js');

test('nút Lời tồn tại trong player bar, chưa có bài → disable', async () => {
  const { doc } = await makeWindow();
  const btn = doc.getElementById('btnLyrics');
  assert.ok(btn, 'thiếu #btnLyrics');
  assert.equal(btn.disabled, true);
});

test('bấm nút mở panel, bấm lần nữa (hoặc ✕) đóng panel', async () => {
  const { win, doc } = await makeWindow();
  win.PHONGNHAC_TRACKS[0].lyrics = 'Dòng 1\nDòng 2';
  win.loadTrack('t0');
  const btn = doc.getElementById('btnLyrics');
  const panel = doc.getElementById('lyricsPanel');
  assert.equal(panel.classList.contains('open'), false);
  btn.click();
  assert.equal(panel.classList.contains('open'), true);
  assert.equal(btn.getAttribute('aria-expanded'), 'true');
  btn.click();
  assert.equal(panel.classList.contains('open'), false);
  btn.click();
  doc.getElementById('lyricsClose').click();
  assert.equal(panel.classList.contains('open'), false);
});

test('bài không lời (whitespace) → nút disable, có lời → enable', async () => {
  const { win, doc } = await makeWindow();
  win.PHONGNHAC_TRACKS[0].lyrics = '  \n ';
  win.loadTrack('t0');
  assert.equal(doc.getElementById('btnLyrics').disabled, true);
  win.PHONGNHAC_TRACKS[0].lyrics = 'có lời';
  win.loadTrack('t0');
  assert.equal(doc.getElementById('btnLyrics').disabled, false);
});
```

- [ ] **Step 2: Chạy xác nhận FAIL**

Run: `npm test`
Expected: lyrics-panel FAIL (`thiếu #btnLyrics` / `loadTrack is not a function` không xảy ra — loadTrack là function declaration, có trên window), smoke + lyrics vẫn PASS.

- [ ] **Step 3: Implement**

- `index.html`: trong `.pb-controls` sau `#btnRepeat` thêm
  `<button class="pbtn" id="btnLyrics" title="Lời bài hát" aria-expanded="false" aria-controls="lyricsPanel" disabled>` + SVG icon (3 dòng kẻ, kiểu outline như các nút khác). Trong `.playerbar`, TRƯỚC `.pb-inner` thêm:
  `<div class="lyrics-panel" id="lyricsPanel" role="region" aria-label="Lời bài hát" hidden>` có `.lyrics-head` (`#lyricsTitle` + nút `#lyricsClose` ✕) và `.lyrics-body` (`#lyricsBody`). Dùng `hidden` attribute + class `open` (panel mở → bỏ hidden, thêm open cho animation).
- `js/app.js`: khai báo phần tử (`lyricsBtn`, `lyricsPanel`, `lyricsTitleEl`, `lyricsBodyEl`, `lyricsCloseBtn`), state `lyricsOpen = false`, hàm `currentTrack()`, `setLyricsPanel(open)`, `refreshLyricsPanel()` (đặt nút disabled theo `hasLyrics(currentTrack())`; panel đang mở mà không có lời → `setLyricsPanel(false)`), listener nút + nút ✕, gọi `refreshLyricsPanel()` cuối phần khởi động.
- `css/style.css`: section "LYRICS PANEL" — `.lyrics-panel` absolute bottom:100%, full-width, max-height 40vh, overflow-y auto, nền `rgba(255,253,248,0.97)` + backdrop-blur, border-bottom, transition transform/opacity cùng family `cubic-bezier(0.32,1.2,0.4,1)`; `.lyrics-body p` dòng cách 0.45em, font chữ đọc; `.pbtn:disabled` opacity .35 + pointer-events none. Nhớ `hidden` chiếm ưu thế (display none khi [hidden]).

- [ ] **Step 4: Chạy xác nhận PASS**

Run: `npm test`
Expected: PASS 7/7

- [ ] **Step 5: Commit**

```bash
git add index.html css/style.css js/app.js tests/lyrics-panel.test.js
git commit -m "feat: lyrics panel toggle above player bar"
```

---

### Task 4: Wiring `loadTrack` + trường `lyrics` trong `tracks.js`

**Files:**
- Modify: `js/app.js` (gọi `refreshLyricsPanel()` trong `loadTrack`), `js/tracks.js` (thêm `lyrics: ''` từng bài + cập nhật hướng dẫn ở header file), `README.md` (thêm 1 bullet Tính năng)
- Create: `tests/lyrics-track.test.js`

**Interfaces:**
- Consumes: `refreshLyricsPanel` (Task 3), `normalize` (Task 2).

- [ ] **Step 1: Viết test FAILING** — `tests/lyrics-track.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const { makeWindow } = require('./helpers/dom.js');

test('loadTrack(bài có lời) → panel hiện đúng từng dòng qua textContent', async () => {
  const { win, doc } = await makeWindow();
  win.PHONGNHAC_TRACKS[0].lyrics = 'Câu thứ nhất\nCâu thứ <b>hai</b>\n\nCâu thứ ba';
  win.loadTrack('t0');
  win.loadTrack('t1');              // đổi sang bài KHÔNG lời
  win.loadTrack('t0');              // quay lại, panel phải là lời t0
  const ps = [...doc.querySelectorAll('#lyricsBody p')].map(p => p.textContent);
  assert.deepEqual(ps, ['Câu thứ nhất', 'Câu thứ <b>hai</b>', 'Câu thứ ba']); // <b> nguyên văn
  assert.ok(doc.getElementById('lyricsTitle').textContent.includes(
    win.PHONGNHAC_TRACKS[0].title));
  assert.equal(doc.getElementById('btnLyrics').disabled, false);
});

test('đang mở panel, loadTrack bài không lời → panel đóng, nút disable', async () => {
  const { win, doc } = await makeWindow();
  win.PHONGNHAC_TRACKS[0].lyrics = 'A\nB';
  win.loadTrack('t0');
  doc.getElementById('btnLyrics').click();
  win.loadTrack('t1');              // lyrics: ''
  assert.equal(doc.getElementById('lyricsPanel').classList.contains('open'), false);
  assert.equal(doc.getElementById('btnLyrics').disabled, true);
});

test('schema: mọi bài trong tracks.js đều có trường lyrics (string)', async () => {
  const { win } = await makeWindow();
  win.PHONGNHAC_TRACKS.forEach((t, i) =>
    assert.equal(typeof t.lyrics, 'string', `track ${i} thiếu lyrics`));
});
```

- [ ] **Step 2: Chạy xác nhận FAIL**

Run: `npm test`
Expected: lyrics-track FAIL — `loadTrack` chưa cập nhật panel (test 1: `#lyricsBody p` rỗng) và schema FAIL (tracks chưa có `lyrics`).

- [ ] **Step 3: Implement**

- `app.js`: trong `loadTrack`, sau phần cập nhật `pbArt` gọi `refreshLyricsPanel()`.
- `refreshLyricsPanel()` (hoàn thiện từ Task 3): `const t = currentTrack();` đặt `lyricsTitleEl.textContent = t ? 'Lời bài hát — ' + (t.title || '') : 'Lời bài hát'`; render `lyricsBodyEl` = mỗi dòng 1 `<p>` bằng `document.createElement` + `textContent` (normalize từ Task 2); body rỗng → 1 `<p class="lyrics-empty">Bản này chưa có lời.</p>`; nút disabled = `!hasLyrics(t)`.
- `tracks.js`: thêm `lyrics: ''` vào cả 9 bài (đặt sau `cover`), phần hướng dẫn ở header thêm dòng: "4. (Tuỳ chọn) Điền `lyrics` — lời bài hát, xuống dòng bằng Enter; để '' nếu bản nhạc không lời."
- `README.md`: bullet mới trong Tính năng: `- 📝 **Lời bài hát** — bấm nút Lời trên thanh phát để xem lời, cuộn thoải mái ngay trên trang`.

- [ ] **Step 4: Chạy xác nhận PASS**

Run: `npm test`
Expected: PASS 10/10

- [ ] **Step 5: Commit**

```bash
git add js/app.js js/tracks.js README.md tests/lyrics-track.test.js
git commit -m "feat: show current track lyrics in panel; add lyrics field"
```
