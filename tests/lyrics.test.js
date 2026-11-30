const test = require('node:test');
const assert = require('node:assert');
const { normalize, hasLyrics } = require('../js/lyrics.js');

test('normalize tách CRLF và bỏ dòng rỗng đầu/cuối, giữ dòng rỗng giữa', () => {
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
