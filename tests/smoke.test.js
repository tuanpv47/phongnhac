const test = require('node:test');
const assert = require('node:assert');
const { makeWindow } = require('./helpers/dom.js');

test('app khởi động: thư viện nhạc nạp đủ bài, player bar tồn tại', async () => {
  const { win, doc } = await makeWindow();
  assert.ok(win.PHONGNHAC_TRACKS.length > 0, 'thư viện rỗng');
  // số dòng danh sách khớp số bài trong tracks.js — bền với việc thêm/bớt bài
  assert.equal(doc.querySelectorAll('#trackList .track').length, win.PHONGNHAC_TRACKS.length);
  assert.ok(win.document.getElementById('playerbar'));
});
