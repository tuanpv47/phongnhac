const test = require('node:test');
const assert = require('node:assert');
const { makeWindow } = require('./helpers/dom.js');

test('app khởi động: thư viện nhạc nạp đủ bài, player bar tồn tại', async () => {
  const { win } = await makeWindow();
  assert.ok(win.PHONGNHAC_TRACKS.length > 0, 'thư viện rỗng');
  assert.equal(win.PHONGNHAC_TRACKS.length, 8);
  assert.ok(win.document.getElementById('playerbar'));
});
