const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..', '..');

async function makeWindow() {
  const dom = await JSDOM.fromFile(path.join(ROOT, 'index.html'), {
    runScripts: 'outside-only', // window.eval chạy TRONG realm của jsdom window
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = () => {};
  // nạp script theo đúng thứ tự index.html: tracks.js → lyrics.js → app.js
  window.eval(fs.readFileSync(path.join(ROOT, 'js', 'tracks.js'), 'utf8'));
  window.eval(fs.readFileSync(path.join(ROOT, 'js', 'lyrics.js'), 'utf8'));
  window.eval(fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8'));
  const audio = window.document.getElementById('audio');
  audio.play = () => Promise.resolve();
  audio.pause = () => {};
  return { win: window, doc: window.document };
}

module.exports = { makeWindow };
