const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const X = require('../lace.js');
const brute = JSON.parse(fs.readFileSync(path.join(__dirname, 'brute.json'), 'utf8'));
test('모든 차례를 늘어놓은 검산과 같다', () => {
  for (const [n, w, lo, hi] of brute) {
    const a = X.best(n, w, 1, 'short'), b = X.best(n, w, 1, 'strong');
    assert.ok(Math.abs(a.value - lo) < 1e-6 && Math.abs(b.value - hi) < 1e-6, n + ' ' + w);
    assert.ok(Math.abs(X.length(a.path, w, 1) - lo) < 1e-6 && Math.abs(X.pull(b.path, w, 1) - hi) < 1e-6);
  }
  assert.strictEqual(brute.find(r => r[0] === 5)[4], 14976);
});
test('이름 붙인 꿰기는 모두 규칙에 맞고, 가장 짧은 길보다 짧지 않다', () => {
  for (let n = 3; n <= 7; n++) for (let w = 1; w <= 3.5; w += .5) {
    const s = X.best(n, w, 1, 'short');
    for (const k of ['cross', 'shop', 'bars']) { const p = X[k](n); assert.ok(X.valid(p, n), k + n); assert.ok(X.length(p, w, 1) >= s.value - 1e-9); }
  }
});
test('가장 짧은 길은 나비넥타이: 세로 한 칸, 엇갈려 한 칸, 가로만 쓴다', () => {
  for (let n = 3; n <= 7; n++) for (let w = 1; w <= 3.5; w += .5) {
    const p = X.best(n, w, 1, 'short').path;
    for (let i = 1; i < p.length; i++) assert.ok(Math.abs((p[i] >> 1) - (p[i - 1] >> 1)) <= 1);
  }
});
test('가장 센 길은 엇갈려 꿰기나 한 가닥 길게 가운데 하나이고, 뒤의 것은 줄이 많고 너비가 좁을 때 앞선다', () => {
  const win = [];
  for (let n = 3; n <= 8; n++) for (let w = .5; w <= 3.5; w += .5) {
    const b = X.best(n, w, 1, 'strong').value, c = X.pull(X.cross(n), w, 1), s = X.pull(X.shop(n), w, 1);
    assert.ok(Math.abs(b - Math.max(c, s)) < 1e-6, n + ' ' + w);
    if (s > c + 1e-9) win.push([n, w]);
  }
  // 한 번 앞서면 줄이 더 많거나 너비가 더 좁아도 앞선다
  for (const [n, w] of win) for (let m = n; m <= 8; m++) for (let v = .5; v <= w; v += .5) assert.ok(win.some(q => q[0] === m && q[1] === v), m + ' ' + v);
  assert.ok(win.length > 0);
});
test('규칙에 어긋난 길을 가려낸다', () => {
  assert.ok(!X.valid([0, 2, 4, 5, 3, 1], 3));
  assert.ok(!X.valid([0, 3, 2, 1], 3));
});
