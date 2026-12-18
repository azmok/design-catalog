/* Recursive Zoom — 連続する入れ子ズームの計算の正本（zoom-kit）
 * クラやん（Claude Code・クラウド）2026-12-19。Gやん（Codex）独立レビュー・修正 2026-12-19。決まり：spec/ai/recursive-zoom.md、人間用：spec/human/recursive-zoom.html
 *
 * 描き方（Canvas・SVG・WebGL）には関わらない。木（親子）とカメラ（中心と倍率）から、
 * 各ノードの「見かけの大きさ ρ」「透明度」「子の出てき具合」「画面上の位置と半径」と、
 * いま潜っている段（active）を毎フレーム出すだけ。同じ式がどの段でも繰り返し効く。
 *
 *   const z = RecursiveZoom.create(tree, options)
 *   const s = z.solve(view)          // view = { cx, cy, scale, w, h }  scale＝世界の1単位が何px
 *   s.get(id) → { node, wx, wy, wr, sx, sy, sr, rho, grow, reveal, opacity }
 *   z.active / z.chain / z.level     // 潜っている段、根からの道筋、連続した段の値（1.37 など）
 *   z.frame(node)                    // そのノードに入った状態のカメラ（クリック・タップの行き先）
 *   z.flight(view, node)             // 今のカメラ → node まで、同じ連続ズームの道筋（t: 0→1 で view を返す）
 *   z.zoomAt(view, k, px, py)        // 指・カーソルの下を動かさずに k 倍
 *
 * 木の形：{ id, children:[…], x, y, r }。x・y・r は親の半径を1とした親の中の位置と大きさ。
 * layout(tree) を通すと、x・y・r が無い子を親の中に輪で並べる。
 */
;(function (root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  else root.RecursiveZoom = api
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict'

  // ρ（ロー）＝ノードの直径 ÷ 画面の短い辺。1 で画面いっぱい。
  const DEFAULTS = {
    emerge: [0.45, 1.1], // 親の ρ がこの幅を進むあいだに、子が親の中から育つ
    recede: [0.6, 1.6], // 子を持つノードが、この幅で背景（backdrop）まで薄くなる
    backdrop: 0.14, // 子が出たあと、親が残す透明度（いまどの中にいるかの手がかり）
    vanish: [3, 7], // この幅で、背景に残った親も消える（さらに深く潜ったとき）
    core: 0.22, // 子が出始める位置：最終の位置までの距離の割合（親の芯から湧く）
    seed: 0.3, // 子が出始める大きさ：最終の大きさの割合
    enter: 1.0, // 子の ρ がこれを超えたら、その子が「いまの段」になる
    exit: 0.8, // いまの段のノードは、ρ がこれを下回るまで段を譲らない（行き来のちらつき止め）
    target: 1.15, // クリック・タップで飛ぶ先の ρ（enter より大きく、着いたら段が上がる）
    rootVisible: false, // 根（全体）を点で描くか。ふつうは見えない枠
    minRho: 1.1, // 根の ρ の下限（1段目が育ち切った状態）
    maxRho: 4, // 葉の ρ の上限（これ以上は寄れない）
    duration: [520, 260], // 飛ぶ時間：基本＋1段ごとの追加（ms）
  }

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
  }
  const mix = (a, b, t) => a + (b - a) * t
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

  // 入力は有限の木。循環・共有ノード・重複 ID は Map とパンくずを壊すので早く失敗させる。
  function validateTree(tree) {
    const seen = new Set(), ids = new Set(), stack = [tree]
    while (stack.length) {
      const n = stack.pop()
      if (!n || typeof n !== 'object' || seen.has(n)) throw new TypeError('RecursiveZoom: expected a finite tree (no cycles or shared nodes)')
      seen.add(n)
      if (typeof n.id !== 'string' || !n.id.trim() || ids.has(n.id)) throw new TypeError('RecursiveZoom: unique non-empty string id required')
      ids.add(n.id)
      if (n.children != null && !Array.isArray(n.children)) throw new TypeError('RecursiveZoom: children must be an array')
      for (const key of ['x', 'y', 'r']) if (n[key] != null && (!Number.isFinite(n[key]) || (key === 'r' && n.r <= 0))) throw new TypeError('RecursiveZoom: invalid geometry ' + key)
      for (const c of n.children || []) stack.push(c)
    }
  }

  // 子を親の中に並べる（x・y・r が無いものだけ）。1つなら中央、2つ以上なら輪。
  function layout(node, ring = 0.52) {
    validateTree(node)
    function place(node) {
      const kids = node.children || []
      const n = kids.length
      kids.forEach((c, i) => {
        if (c.r == null) c.r = n === 1 ? 0.5 : Math.min(0.3, ring * Math.sin(Math.PI / n) * 0.86)
        if (c.x == null || c.y == null) {
          // 2つは左右（横長の画面に収まる）、3つ以上は12時から時計回り
          const a = (n === 2 ? Math.PI : -Math.PI / 2) + (i / Math.max(1, n)) * Math.PI * 2
          if (c.x == null) c.x = n === 1 ? 0 : Math.cos(a) * ring
          if (c.y == null) c.y = n === 1 ? 0 : Math.sin(a) * ring
        }
        place(c)
      })
    }
    place(node)
    return node
  }

  function create(tree, options = {}) {
    validateTree(tree)
    const o = { ...DEFAULTS, ...options }
    for (const key of ['emerge', 'recede', 'vanish']) {
      const range = o[key]
      if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isFinite) || range[0] < 0 || range[1] <= range[0]) throw new RangeError('RecursiveZoom: invalid range ' + key)
    }
    if (!([o.exit, o.enter, o.target, o.maxRho, o.minRho].every(Number.isFinite) && o.exit > 0 && o.enter > o.exit && o.target >= o.enter && o.maxRho >= o.target && o.minRho > 0 && o.minRho <= o.target)) throw new RangeError('RecursiveZoom: inconsistent zoom thresholds')
    for (const key of ['backdrop', 'core', 'seed']) if (!Number.isFinite(o[key]) || o[key] < 0 || o[key] > 1 || (key === 'seed' && o[key] === 0)) throw new RangeError('RecursiveZoom: invalid ' + key)
    const nodes = new Map()
    ;(function walk(n, parent, depth) {
      n.parent = parent
      n.depth = depth
      if (n.x == null) n.x = 0
      if (n.y == null) n.y = 0
      if (n.r == null) n.r = 1
      if (parent && Math.hypot(n.x, n.y) + n.r > 1 + 1e-9) throw new RangeError('RecursiveZoom: child must fit inside parent: ' + n.id)
      nodes.set(n.id, n)
      for (const c of n.children || []) walk(c, n, depth + 1)
    })(tree, null, 0)

    // 幾何は create 時に固定。ズームのたび全葉を再帰走査しない。
    const rested = new Map()
    for (const n of nodes.values()) {
      const p = n.parent && rested.get(n.parent)
      const r = p ? p.r * n.r : n.r
      if (!Number.isFinite(r) || r <= 0) throw new RangeError('RecursiveZoom: hierarchy exceeds numeric precision')
      const x = p ? p.x + n.x * p.r : n.x, y = p ? p.y + n.y * p.r : n.y
      rested.set(n, { x, y, r })
    }
    let deepest = tree.r
    for (const n of nodes.values()) if (!(n.children || []).length) deepest = Math.min(deepest, rested.get(n).r)
    let active = tree
    let last = new Map()

    // 子が育ちきった（ancestor の ρ が十分大きい）ときの世界での位置。クリックの行き先に使う。
    function rest(n) {
      const p = rested.get(n)
      if (!p) throw new TypeError('RecursiveZoom: node belongs to a different tree')
      return { ...p }
    }

    function solve(view) {
      const short = Math.min(view.w, view.h)
      const out = new Map()
      const visit = (n, ps) => {
        let wx, wy, wr, reveal
        if (!ps) {
          wx = n.x
          wy = n.y
          wr = n.r
          reveal = 1
        } else {
          const e = ps.grow
          wx = ps.wx + n.x * ps.wr * mix(o.core, 1, e)
          wy = ps.wy + n.y * ps.wr * mix(o.core, 1, e)
          wr = n.r * ps.wr * mix(o.seed, 1, e)
          reveal = ps.reveal * e
        }
        const sr = wr * view.scale
        const sx = (wx - view.cx) * view.scale + view.w / 2
        const sy = (wy - view.cy) * view.scale + view.h / 2
        const rho = (2 * sr) / short
        const kids = n.children || []
        const grow = kids.length ? smooth(o.emerge[0], o.emerge[1], rho) : 0
        let opacity = reveal
        if (kids.length) opacity *= mix(1, o.backdrop, smooth(o.recede[0], o.recede[1], rho)) * (1 - smooth(o.vanish[0], o.vanish[1], rho))
        if (!n.parent && !o.rootVisible) opacity = 0
        const onScreen = sx + sr > 0 && sx - sr < view.w && sy + sr > 0 && sy - sr < view.h
        const s = { node: n, wx, wy, wr, sx, sy, sr, rho, grow, reveal, opacity, onScreen }
        out.set(n.id, s)
        // 子が見えない（育っていない・画面の外）ときは、その下を計算しない
        if (grow > 0.001 && reveal > 0.001 && onScreen) for (const c of kids) visit(c, s)
      }
      visit(tree, null)
      last = out
      promote(view, out)
      return out
    }

    // 画面の中心を含む子をたどり、ρ が enter（いまの段の上にいるなら exit）を超えたものへ段を上げる。
    function promote(view, states) {
      const chainNow = new Set()
      for (let a = active; a; a = a.parent) chainNow.add(a)
      let n = tree
      for (;;) {
        let best = null,
          bestD = Infinity
        for (const c of n.children || []) {
          const s = states.get(c.id)
          if (!s) continue
          const d = Math.hypot(s.sx - view.w / 2, s.sy - view.h / 2)
          const threshold = chainNow.has(c) ? o.exit : o.enter
          if (d < s.sr && s.rho >= threshold && (!best || (chainNow.has(c) && !chainNow.has(best.node)) || (chainNow.has(c) === chainNow.has(best.node) && d < bestD))) {
            best = s
            bestD = d
          }
        }
        if (!best) break
        n = best.node
      }
      active = n
    }

    // 連続した段の値：根から「画面の中心を含む子」をたどり、各ノードの子の育ち具合を足す。
    // 1.00＝1段目（根の子）が出そろった。1.37＝そのうち1つの中で、2段目が 37% 育った。段の上がり方（promote）と同じたどり方。
    let lastView = null
    function centreChild(n) {
      if (!lastView) return null
      let best = null,
        bestD = Infinity
      for (const c of n.children || []) {
        const s = last.get(c.id)
        if (!s) continue
        const d = Math.hypot(s.sx - lastView.w / 2, s.sy - lastView.h / 2)
        if (d < s.sr && d < bestD) {
          best = c
          bestD = d
        }
      }
      return best
    }
    function level() {
      let v = 0
      for (let n = tree; n; ) {
        const s = last.get(n.id)
        if (!s) break
        v += s.grow
        if (s.grow < 0.999) break
        n = centreChild(n)
      }
      return v
    }

    function frame(n, rho = o.target, view = lastView) {
      const p = rest(n)
      const short = view ? Math.min(view.w, view.h) : 800
      const k = n.children && n.children.length ? rho : Math.min(rho, o.maxRho)
      return { cx: p.x, cy: p.y, scale: (k * short) / (2 * p.r), w: view?.w, h: view?.h }
    }

    function limits(view) {
      const short = Math.min(view.w, view.h)
      const minScale = (o.minRho * short) / (2 * tree.r)
      const maxScale = (o.maxRho * short) / (2 * deepest)
      return [minScale, maxScale]
    }

    function zoomAt(view, k, px, py) {
      if (!Number.isFinite(k) || k <= 0 || !Number.isFinite(px) || !Number.isFinite(py)) return { ...view }
      const [lo, hi] = limits(view)
      const wx = view.cx + (px - view.w / 2) / view.scale
      const wy = view.cy + (py - view.h / 2) / view.scale
      let ceiling = hi
      if (!(active.children || []).length) {
        const p = rested.get(active)
        if (Math.hypot(wx - p.x, wy - p.y) <= p.r) ceiling = o.maxRho * Math.min(view.w, view.h) / (2 * p.r)
      }
      // すでに上限を超える場所から葉へ移動しても、寄る入力が突然引く方向にならない。
      const scale = clamp(view.scale * k, lo, Math.max(view.scale, ceiling))
      let cx = wx - (px - view.w / 2) / scale, cy = wy - (py - view.h / 2) / scale
      // 通常は入力の基準点を保持。最上位への最後の引きだけ全体中心へ連続的に戻す。
      if (k < 1 && scale < lo * 1.25) {
        const start = Math.min(view.scale, lo * 1.25)
        const t = start > lo ? clamp((start - scale) / (start - lo), 0, 1) : 1
        cx = mix(cx, tree.x, t); cy = mix(cy, tree.y, t)
      }
      return { ...view, scale, cx, cy }
    }

    function pathOf(n) {
      const p = []
      for (let a = n; a; a = a.parent) p.unshift(a)
      return p
    }

    // 今のカメラから node まで。共通の祖先まで引いてから潜る（離れた枝へ移るとき）。
    // 潜る区間は、行き先の点が画面の中心へまっすぐ近づくあいだに、倍率を対数で変える。
    function flight(view, n) {
      const from = active
      const a = pathOf(from),
        b = pathOf(n)
      let c = 0
      while (c < a.length && c < b.length && a[c] === b[c]) c++
      const common = b[Math.max(0, c - 1)]
      const legs = []
      const targetView = { ...frame(n, o.target, view), w: view.w, h: view.h }
      const sideways = from !== common && n !== common && !b.includes(from)
      if (sideways) legs.push({ ...frame(common, o.target, view), w: view.w, h: view.h })
      legs.push(targetView)
      const hops = Math.abs(a.length - c) + Math.abs(b.length - c)
      const duration = o.duration[0] + o.duration[1] * Math.max(1, hops)
      const seg = (v0, v1, t) => {
        // 行き先の点の画面位置を、中心へ直線で寄せる（ズームの基準点がぶれない）
        const s = Math.exp(mix(Math.log(v0.scale), Math.log(v1.scale), t))
        const px0 = (v1.cx - v0.cx) * v0.scale,
          py0 = (v1.cy - v0.cy) * v0.scale
        const px = px0 * (1 - t),
          py = py0 * (1 - t)
        return { cx: v1.cx - px / s, cy: v1.cy - py / s, scale: s, w: view.w, h: view.h }
      }
      return {
        duration,
        at(t) {
          const e = ease(clamp(t, 0, 1))
          if (legs.length === 1) return seg(view, legs[0], e)
          const mid = 0.45
          return e < mid ? seg(view, legs[0], e / mid) : seg(legs[0], legs[1], (e - mid) / (1 - mid))
        },
      }
    }

    function pick(px, py) {
      let best = null
      for (const s of last.values()) {
        if (s.opacity <= 0.01 || s.reveal < 0.5 || !s.node.parent || !s.onScreen || s.sr <= 1.2) continue
        const d = Math.hypot(px - s.sx, py - s.sy)
        if (d > s.sr) continue
        if (!best || s.node.depth > best.node.depth || (s.node.depth === best.node.depth && d < Math.hypot(px - best.sx, py - best.sy))) best = s
      }
      return best?.node || null
    }

    return {
      options: o,
      nodes,
      root: tree,
      solve(view) {
        lastView = view
        return solve(view)
      },
      get active() {
        return active
      },
      get chain() {
        return pathOf(active)
      },
      get level() {
        return level()
      },
      setActive(n) {
        active = n
      },
      frame,
      flight,
      zoomAt,
      limits,
      pick,
      rest,
      overview(view) {
        return { ...frame(tree, o.target, view), w: view.w, h: view.h }
      },
    }
  }

  return { create, layout, smooth, DEFAULTS }
})
