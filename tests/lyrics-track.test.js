const test = require('node:test');
const assert = require('node:assert');
const { makeWindow } = require('./helpers/dom.js');

test('loadTrack(bài có lời) → panel hiện đúng từng dòng qua textContent', async () => {
  const { win, doc } = await makeWindow();
  win.PHONGNHAC_TRACKS[0].lyrics = 'Câu thứ nhất\nCâu thứ <b>hai</b>\n\nCâu thứ ba';
  win.loadTrack('t0');
  win.loadTrack('t1');              // đổi sang bài KHÔNG lời
  win.loadTrack('t0');              // quay lại, panel phải là lời t0
  const ps = [...doc.querySelectorAll('#lyricsBody p')]
    .filter((p) => !p.classList.contains('lyrics-empty'))
    .map((p) => p.textContent)
    .filter((txt) => txt !== ''); // dòng rỗng giữa lời được giữ để tách khổ, nhưng không phải câu lời
  assert.deepEqual(ps, ['Câu thứ nhất', 'Câu thứ <b>hai</b>', 'Câu thứ ba']); // <b> nguyên văn
  const all = [...doc.querySelectorAll('#lyricsBody p')].map((p) => p.textContent);
  assert.equal(all.filter((t) => t === '').length, 1); // giữ 1 dòng rỗng tách khổ
  assert.ok(doc.getElementById('lyricsTitle').textContent.includes(
    win.PHONGNHAC_TRACKS[0].title));
  assert.equal(doc.getElementById('btnLyrics').disabled, false);
});

test('đang mở panel, loadTrack bài không lời → panel đóng, nút disable', async () => {
  const { win, doc } = await makeWindow();
  win.PHONGNHAC_TRACKS[0].lyrics = 'A\nB';
  win.loadTrack('t0');
  doc.getElementById('btnLyrics').click();
  assert.equal(doc.getElementById('lyricsPanel').classList.contains('open'), true);
  win.PHONGNHAC_TRACKS[1].lyrics = '';  // ép bài t1 thành không lời (bền với dữ liệu thật)
  win.loadTrack('t1');
  assert.equal(doc.getElementById('lyricsPanel').classList.contains('open'), false);
  assert.equal(doc.getElementById('btnLyrics').disabled, true);
});

test('schema: mọi bài trong tracks.js đều có trường lyrics (string)', async () => {
  const { win } = await makeWindow();
  win.PHONGNHAC_TRACKS.forEach((t, i) =>
    assert.equal(typeof t.lyrics, 'string', `track ${i} thiếu lyrics`));
});
