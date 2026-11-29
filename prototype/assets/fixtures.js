export const categories = [
  ['genui', 'GenUI', '生成UI'],
  ['components', 'Components', 'コンポーネント'],
  ['typography', 'Typography', 'タイポグラフィ'],
  ['color-palettes', 'Color Palettes', 'カラーパレット'],
  ['animation', 'Animation', 'アニメーション'],
];

export const works = [
  {
    id: 'prismatic-surface', category: 'components', title: 'Prismatic Surface', premium: true,
    summary: ['An optical study in light, angle and folded geometry.', '光、角度、折り重なる幾何学の習作。'],
    notes: ['Rotate the object and change its dispersion to see how the same facets read under a different light.', '角度と分光を調整し、同じ面の見え方が光によってどう変わるかを観察できます。'],
  },
  {
    id: 'swiss-scale', category: 'typography', title: 'Swiss Scale',
    summary: ['A type specimen built on the tension between scale and space.', '文字の大きさと余白の関係を観察する書体見本。'],
    notes: ['Change the text and scale to see how optical rhythm shifts as the sample grows.', '文字とサイズを変え、拡大に伴う組版のリズムを観察できます。'],
  },
  {
    id: 'metric-comparison', category: 'genui', title: 'Metric Comparison',
    summary: ['A compact comparison structured around sample data.', 'サンプルデータから構成する比較インターフェース。'],
    notes: ['Switch fixtures to explore how the same visual grammar holds across different values. All values are illustrative.', 'サンプルを切り替え、値が変わったときの見え方を確認できます。数値はすべて例示です。'],
  },
  {
    id: 'editorial-neutral', category: 'color-palettes', title: 'Editorial Neutral',
    summary: ['A restrained palette for reading and annotation.', '読書と注釈のための抑制されたパレット。'],
    notes: ['Select a swatch to inspect its HEX value and apply it to the specimen.', '色を選ぶと HEX 値を確認でき、見本にも反映されます。'],
  },
  {
    id: 'editorial-card', category: 'components', title: 'Editorial Card',
    summary: ['An image and caption composed with variable density.', '画像とキャプションの密度を変えられる編集カード。'],
    notes: ['Switch density to compare the spacing between image, heading and supporting text.', '密度を切り替え、画像、見出し、本文の間隔を比較できます。'],
  },
  {
    id: 'scroll-reveal', category: 'animation', title: 'Scroll Reveal',
    summary: ['A short study in revealing a composition through native scroll.', 'スクロールに合わせて構図が現れる小さな習作。'],
    notes: ['Scroll inside the specimen to reveal the composition. Replay returns the stage to its opening position.', '見本の中をスクロールすると構図が現れます。リプレイで冒頭に戻せます。'],
  },
];

export const variants = [
  ['v1', 'Editorial Index'],
  ['v2', 'Featured Exhibition'],
  ['v3', 'Atelier Journal'],
];

export const palette = ['#F5F4F0', '#D8D7D2', '#AAA9A5', '#62625E', '#37308E', '#171717'];
