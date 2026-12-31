"""모든 차례를 늘어놓아 가장 짧은 길과 가장 센 길을 찾는다. lace.js와 따로 만든 검산이다."""
import json, sys
from itertools import permutations
from math import hypot
out = []
for n in (2, 3, 4, 5):
    for w in (1.0, 2.0, 3.5):
        lo, hi, cnt, nlo = 1e9, -1, 0, 0
        for p in permutations(range(2, 2 * n)):
            q = (0,) + p + (1,)
            if any(q[i - 1] % 2 == q[i] % 2 == q[i + 1] % 2 for i in range(1, 2 * n - 1)): continue
            cnt += 1
            seg = [(a % 2 != b % 2, hypot(w * (a % 2 != b % 2), a // 2 - b // 2)) for a, b in zip(q, q[1:])]
            s = sum(d for _, d in seg); t = sum(w / d for x, d in seg if x)
            nlo = nlo + 1 if abs(s - lo) < 1e-9 else 1 if s < lo else nlo
            lo, hi = min(lo, s), max(hi, t)
        out.append([n, w, round(lo, 9), round(hi, 9), cnt, nlo])
json.dump(out, sys.stdout)
