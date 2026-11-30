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
