// zoom-kit の計算の試験（クラやん 2026-12-19）。実行：node --test plugins/zoom-kit/recursive-zoom.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
const RZ = require('./recursive-zoom.js')

const mk = (id, kids = []) => ({ id, children: kids })
function sample() {
  return RZ.layout(mk('root', ['A', 'B', 'C', 'D'].map((p) => mk(p, [1, 2, 3, 4, 5].map((m) => mk(p + m, [1, 2, 3].map((t) => mk(`${p}${m}.${t}`, [1, 2].map((s) => mk(`${p}${m}.${t}.${s}`))))))))))
}
const W = 1280, H = 800
const pathIds = (z) => z.chain.map((n) => n.id).join('>')

test('全体：1段目が出そろい、根は見えない', () => {
  const z = RZ.create(sample()), s = z.solve(z.overview({ w: W, h: H }))
  assert.equal(z.active.id, 'root')
  assert.equal(s.get('root').opacity, 0)
  assert.ok(s.get('A').opacity > 0.99)
  assert.ok(Math.abs(z.level - 1) < 1e-6)
  assert.equal(s.get('A1'), undefined) // 育っていない子は計算しない
})

test('同じ ρ なら同じ絵（時間に依存しない）', () => {
  const z = RZ.create(sample()), v = z.frame(z.nodes.get('B'), 0.8, { w: W, h: H })
  const a = z.solve({ ...v, w: W, h: H }), b = z.solve({ ...v, w: W, h: H })
  for (const [id, s] of a) assert.equal(s.opacity, b.get(id).opacity)
})

test('寄ると親が連続で薄くなり、子が連続で育つ（行きも帰りも同じ値）', () => {
  const z = RZ.create(sample()), B = z.nodes.get('B')
  // ρ 0.4 から：それより小さいと B 自身がまだ全体（根）の中から育っている途中
  const seq = [0.4, 0.5, 0.7, 0.9, 1.1, 1.4, 2, 3, 5, 8].map((rho) => { const s = z.solve({ ...z.frame(B, rho, { w: W, h: H }), w: W, h: H }); return [s.get('B').opacity, s.get('B').grow] })
  for (let i = 1; i < seq.length; i++) { assert.ok(seq[i][0] <= seq[i - 1][0] + 1e-9, '親は薄くなるだけ'); assert.ok(seq[i][1] >= seq[i - 1][1] - 1e-9, '子は育つだけ') }
  assert.equal(seq.at(-1)[0], 0) // 深く潜ると親は 0 まで消える
  const back = [8, 5, 3, 2, 1.4, 1.1, 0.9, 0.7, 0.5, 0.4].map((rho) => z.solve({ ...z.frame(B, rho, { w: W, h: H }), w: W, h: H }).get('B').opacity)
  assert.deepEqual(back, seq.map((x) => x[0]).reverse())
})

test('子は親の芯から、小さく生まれて最終の位置まで育つ', () => {
  const z = RZ.create(sample()), B = z.nodes.get('B'), B1 = z.nodes.get('B1')
  const at = (rho) => { const s = z.solve({ ...z.frame(B, rho, { w: W, h: H }), w: W, h: H }); const b = s.get('B'), c = s.get('B1'); return c && { d: Math.hypot(c.sx - b.sx, c.sy - b.sy) / b.sr, r: c.sr / b.sr } }
  const early = at(0.5), late = at(1.2)
  assert.ok(early.d < late.d && early.r < late.r)
  assert.ok(Math.abs(late.d - Math.hypot(B1.x, B1.y)) < 1e-6 && Math.abs(late.r - B1.r) < 1e-6)
})

test('しきい値の上で揺れても段が切り替わらない（ちらつき止め）', () => {
  const z = RZ.create(sample())
  let v = { ...z.frame(z.nodes.get('C'), 1.0, { w: W, h: H }), w: W, h: H }
  z.solve(v); const first = z.active.id; let flips = 0
  for (let i = 0; i < 60; i++) { v = { ...v, scale: v.scale * (i % 2 ? 1.08 : 1 / 1.08) }; z.solve(v); if (z.active.id !== first) flips++ }
  assert.equal(flips, 0)
})

test('ピンチだけで一番下まで入り、全体まで戻れる', () => {
  const z = RZ.create(sample()); let v = z.overview({ w: W, h: H }), s = z.solve(v)
  const want = ['A', 'A2', 'A2.3', 'A2.3.1']; const seen = []
  for (let i = 0; i < 400; i++) {
    const next = want.find((id) => !z.chain.some((n) => n.id === id)); const t = next && s.get(next)
    if (t) v = { ...v, cx: v.cx + ((t.sx - W / 2) / v.scale) * 0.08, cy: v.cy + ((t.sy - H / 2) / v.scale) * 0.08 }
    v = z.zoomAt(v, 1.04, t ? t.sx : W / 2, t ? t.sy : H / 2); s = z.solve(v)
    if (seen.at(-1) !== z.active.id) seen.push(z.active.id)
  }
  assert.equal(pathIds(z), 'root>A>A2>A2.3>A2.3.1')
  for (let i = 0; i < 400; i++) { v = z.zoomAt(v, 1 / 1.04, W / 2, H / 2); s = z.solve(v) }
  assert.equal(z.active.id, 'root')
})

test('タップの飛び方：行き先に着き、別の枝へは共通の親を通る。途中で止めても値は有限', () => {
  const z = RZ.create(sample()); let v = z.overview({ w: W, h: H }); z.solve(v)
  let f = z.flight(v, z.nodes.get('C3.2'))
  for (let t = 0; t <= 1.0001; t += 0.05) { const x = f.at(t); assert.ok(Number.isFinite(x.scale) && Number.isFinite(x.cx)); z.solve(x) }
  assert.equal(z.active.id, 'C3.2')
  v = f.at(1); f = z.flight(v, z.nodes.get('A2.1.1'))
  const mid = f.at(0.45); z.solve(mid) // 共通の親（根）まで引いた所
  assert.ok(z.chain.length <= 2, `途中は上の段：${pathIds(z)}`)
  z.solve(f.at(0.3)) // 途中で止める（キャンセル）→ そこから逆向きに飛べる
  const back = z.flight(f.at(0.3), z.nodes.get('C3.2')); z.solve(back.at(1)); assert.equal(z.active.id, 'C3.2')
})

test('空の木・葉だけ・深い階層でも壊れない', () => {
  const empty = RZ.create(RZ.layout(mk('root'))); const v = empty.overview({ w: 390, h: 844 })
  empty.solve(v); assert.equal(empty.active.id, 'root'); assert.equal(empty.level, 0); assert.equal(empty.pick(195, 422), null)
  let deep = mk('L10'); for (let i = 9; i >= 0; i--) deep = mk('L' + i, [deep])
  const z = RZ.create(RZ.layout(deep)); let w = z.overview({ w: 390, h: 844 }); z.solve(w)
  for (let i = 0; i < 2000 && z.active.id !== 'L10'; i++) { w = z.zoomAt(w, 1.05, 195, 422); z.solve(w) }
  assert.equal(z.active.id, 'L10')
  assert.ok(z.level >= 9.99)
})

test('ズームの基準点：指の下の世界の点が動かない', () => {
  const z = RZ.create(sample()), v = z.overview({ w: W, h: H })
  const px = 300, py = 200, wx = v.cx + (px - W / 2) / v.scale, wy = v.cy + (py - H / 2) / v.scale
  const v2 = z.zoomAt(v, 1.7, px, py)
  assert.ok(Math.abs(v2.cx + (px - W / 2) / v2.scale - wx) < 1e-9 && Math.abs(v2.cy + (py - H / 2) / v2.scale - wy) < 1e-9)
})

// Gやん (Codex independent review, 2026-12-19): uneven hierarchies and boundary cases.
test('uneven tree: active shallow leaf stops at its own limit', () => {
  const z = RZ.create(RZ.layout(mk('root', [mk('shallow'), mk('deep', [mk('b', [mk('c', [mk('d')])])])])))
  let v = z.frame(z.nodes.get('shallow'), 1.5, { w: W, h: H }); z.solve(v)
  assert.equal(z.active.id, 'shallow')
  for (let i = 0; i < 30; i++) { v = z.zoomAt(v, 1.4, W/2, H/2); z.solve(v) }
  assert.ok(Math.abs(z.solve(v).get('shallow').rho - z.options.maxRho) < 1e-9)
  const out = z.zoomAt(v, 0.9, W/2, H/2)
  assert.ok(out.scale < v.scale)
})

test('root recovery: off-centre zoom-out restores a fully revealed centred overview', () => {
  const z = RZ.create(sample())
  let v = z.frame(z.nodes.get('A2'), 1.5, { w: W, h: H }); z.solve(v)
  for (let i = 0; i < 100; i++) { v = z.zoomAt(v, 0.83, 20, 20); z.solve(v) }
  assert.equal(z.active.id, 'root')
  assert.equal(v.cx, z.root.x); assert.equal(v.cy, z.root.y)
  assert.equal(z.solve(v).get('root').grow, 1)
  assert.ok(z.solve(v).get('A').opacity > 0.99)
})

test('hit testing skips invisible and clipped nodes', () => {
  const z = RZ.create(RZ.layout(mk('root', [mk('parent', [{id:'child',x:.75,y:0,r:.1}])])))
  const p = z.nodes.get('parent')
  const v = z.frame(p, 8, { w: W, h: H })
  const s = z.solve(v)
  assert.equal(s.get('parent').opacity, 0)
  // A ring-parent with a small child leaves a blank area in the viewport.
  assert.equal(z.pick(1, 1), null)
})

test('overlap prefers eligible child and keeps the existing eligible path', () => {
  const tree = {id:'root',children:[
    {id:'small',x:0,y:0,r:.1}, {id:'large',x:.1,y:0,r:.4}
  ]}
  const z = RZ.create(tree)
  const v = {cx:0,cy:0,scale: H*1.5/(2*.4),w:W,h:H}
  z.solve(v)
  assert.equal(z.active.id, 'large')
})

test('invalid trees and invalid options fail predictably before navigation', () => {
  const loop = mk('loop'); loop.children=[loop]
  assert.throws(()=>RZ.layout(loop), /finite tree/)
  assert.throws(()=>RZ.create(mk('root',[mk('same'),mk('same')])), /unique/)
  assert.throws(()=>RZ.create({id:'root',children:[{id:'a',x:1,r:.5}]}), /inside parent/)
  assert.throws(()=>RZ.create(mk('root'), {emerge:[1,1]}), /invalid range/)
  assert.throws(()=>RZ.create(mk('root'), {exit:2}), /inconsistent/)
})

test('invalid gesture deltas do not corrupt the camera; fast pointer changes preserve finite values', () => {
  const z=RZ.create(sample()), v=z.overview({w:W,h:H}); z.solve(v)
  for(const k of [0,-1,Infinity,NaN]) assert.deepEqual(z.zoomAt(v,k,200,200),v)
})

test('real catalog taxonomy: every actual leaf can be entered and returned from', () => {
  const tax = require('../../spec/ai/taxonomy.json')
  const root = {id:'catalog',name:'Design Catalog',children:tax.pillars.map(p=>({
    id:p.id,name:p.name,children:p.branches.map((b,i)=>({
      id:p.id+'/'+i,name:b.name,children:(b.children||[]).map((g,j)=>({
        id:p.id+'/'+i+'/'+j,name:g.name,children:(g.entries||[]).map((id,k)=>({id:p.id+'/'+i+'/'+j+'/'+k,name:id}))
      }))
    }))
  }))}
  const z=RZ.create(RZ.layout(root)), overview=z.overview({w:390,h:844})
  const leaves=[...z.nodes.values()].filter(n=>!(n.children||[]).length)
  assert.ok(leaves.length>20)
  for(const n of leaves){
    z.solve(overview)
    const target=z.flight(overview,n).at(1)
    z.solve(target)
    assert.equal(z.active.id,n.id, 'enter '+n.id)
    z.solve(z.flight(target,root).at(1))
    assert.equal(z.active.id,root.id)
  }
  console.log('Taxonomy nodes:', z.nodes.size, 'leaves:', leaves.length)
})
