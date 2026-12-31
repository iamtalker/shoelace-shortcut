// 구멍은 0..2n-1. 짝수는 왼쪽, 홀수는 오른쪽이고, 몫이 줄(0이 맨 위)이다.
// 끈은 맨 위 왼쪽(0)에서 시작해 모든 구멍을 한 번씩 지나 맨 위 오른쪽(1)에서 끝난다.
// 두 끝은 매듭으로 이어지므로 0과 1은 이미 건너편과 이어진 것으로 본다.
// 나머지 구멍은 앞뒤 가운데 적어도 한 번은 건너편과 이어져야 신발을 조인다.
(function (root) {
  function side(i) { return i & 1; }
  function dist(a, b, w, h) {
    return Math.hypot(side(a) === side(b) ? 0 : w, ((a >> 1) - (b >> 1)) * h);
  }
  function length(path, w, h) {
    var s = 0; for (var i = 1; i < path.length; i++) s += dist(path[i - 1], path[i], w, h); return s;
  }
  // 도르래로 보고 양쪽을 당기는 힘: 건너가는 토막마다 (가로 / 길이)
  function pull(path, w, h) {
    var s = 0;
    for (var i = 1; i < path.length; i++) if (side(path[i - 1]) !== side(path[i])) s += w / dist(path[i - 1], path[i], w, h);
    return s;
  }
  function valid(path, n) {
    if (path.length !== 2 * n || new Set(path).size !== 2 * n || path[0] !== 0 || path[2 * n - 1] !== 1) return false;
    for (var i = 1; i < 2 * n - 1; i++) if (side(path[i]) === side(path[i - 1]) && side(path[i]) === side(path[i + 1])) return false;
    return true;
  }
  // 가장 짧은(mode 'short') 또는 가장 세게 당기는('strong') 길을 빠짐없이 견주어 찾는다
  function best(n, w, h, mode) {
    var m = 2 * n - 2, full = (1 << m) - 1, N = (full + 1) * m * 2, sign = mode === 'strong' ? -1 : 1;
    var cost = new Float64Array(N).fill(Infinity), from = new Int32Array(N).fill(-1);
    function gain(a, b) {
      var d = dist(a, b, w, h);
      return mode === 'strong' ? (side(a) !== side(b) ? w / d : 0) : d;
    }
    // 상태: 지난 구멍들, 마지막 구멍 k(+2), 건너편과 이어졌는지 f
    function id(mask, k, f) { return (mask * m + k) * 2 + f; }
    for (var k = 0; k < m; k++) cost[id(1 << k, k, side(k))] = sign * gain(0, k + 2);
    for (var mask = 1; mask <= full; mask++) for (k = 0; k < m; k++) if (mask >> k & 1) for (var f = 0; f < 2; f++) {
      var s = id(mask, k, f), c = cost[s]; if (c === Infinity) continue;
      for (var j = 0; j < m; j++) if (!(mask >> j & 1)) {
        var x = side(j) !== side(k); if (!f && !x) continue;
        var t = id(mask | 1 << j, j, x ? 1 : 0), v = c + sign * gain(k + 2, j + 2);
        if (v < cost[t] - 1e-12) { cost[t] = v; from[t] = s; }
      }
    }
    var b = Infinity, e = -1;
    for (k = 0; k < m; k++) for (f = 0; f < 2; f++) {
      if (!f && side(k) === 1) continue;
      v = cost[id(full, k, f)] + sign * gain(k + 2, 1);
      if (v < b - 1e-12) { b = v; e = id(full, k, f); }
    }
    var path = [1]; for (; e >= 0; e = from[e]) path.push(((e >> 1) % m) + 2);
    path.push(0); return { path: path.reverse(), value: sign * b };
  }
  var L = function (r) { return 2 * r; }, R = function (r) { return 2 * r + 1; };
  function cross(n) {
    var a = [], b = [];
    for (var r = 0; r < n; r++) { a.push(r % 2 ? R(r) : L(r)); b.push(r % 2 ? L(r) : R(r)); }
    return a.concat(b.reverse());
  }
  function shop(n) { var p = [0]; for (var r = n - 1; r > 0; r--) p.push(R(r), L(r)); return p.concat(1); }
  function bars(n) {
    function run(start, first) { var p = [], s = first; for (var r = start; r < n; r += 2) { p.push(2 * r + s, 2 * r + 1 - s); s = 1 - s; } return p; }
    return [0].concat(run(1, 0), run(2, 1).reverse(), 1);
  }
  var api = { dist: dist, length: length, pull: pull, valid: valid, best: best, cross: cross, shop: shop, bars: bars };
  if (typeof module !== 'undefined') module.exports = api; else root.Lace = api;
})(this);
