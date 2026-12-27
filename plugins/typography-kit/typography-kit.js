/* Typography Kit v1 — reusable, UI-free typography contract, registry, resolver, CSS emitter, and optional font loader.
 * Author: gemini (Antigravity) · 2026-12-20
 * Spec: ai-brains/projects/design-catalog/handoff/specs/2026-12-20-gpt-studio-architecture.md
 * Note: This file is embedded inline by scripts/build_apps.py (keep free of closing script tags).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TypographyKit = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  const SCHEMA_VERSION = 1;
  const KIT_VERSION = '1.0.0';
  const ROLES = Object.freeze(['title', 'heading', 'body', 'caption', 'meta']);
  const MODES = Object.freeze(['full-pair', 'current-latin-locked']);
  const LIMITS = Object.freeze({
    sizePx: Object.freeze({ min: 8, max: 200 }),
    lineHeight: Object.freeze({ min: 0.8, max: 4 }),
    trackingEm: Object.freeze({ min: -0.2, max: 0.5 })
  });

  const DEFAULT_JA_FALLBACK = Object.freeze([
    '"Hiragino Sans"',
    '"Hiragino Kaku Gothic ProN"',
    '"Yu Gothic"',
    'Meiryo',
    'system-ui',
    'sans-serif'
  ]);
  const DEFAULT_LATIN_MONO_FALLBACK = Object.freeze([
    'ui-monospace',
    'SFMono-Regular',
    'Menlo',
    'Consolas',
    'monospace'
  ]);
  const DEFAULT_LATIN_SANS_FALLBACK = Object.freeze([
    'Arial',
    'system-ui',
    'sans-serif'
  ]);

  const FONT_REGISTRY_RAW = [
    {
      family: 'Inter Tight',
      script: 'latin',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/Inter+Tight',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: true,
      variableAxes: { wght: [100, 900] },
      weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
      fallbacks: DEFAULT_LATIN_SANS_FALLBACK
    },
    {
      family: 'IBM Plex Mono',
      script: 'latin',
      category: 'monospace',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/IBM+Plex+Mono',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: false,
      variableAxes: null,
      weights: [100, 200, 300, 400, 500, 600, 700],
      fallbacks: DEFAULT_LATIN_MONO_FALLBACK
    },
    {
      family: 'Roboto Mono',
      script: 'latin',
      category: 'monospace',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/Roboto+Mono',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: true,
      variableAxes: { wght: [100, 700] },
      weights: [100, 200, 300, 400, 500, 600, 700],
      fallbacks: DEFAULT_LATIN_MONO_FALLBACK
    },
    {
      family: 'Geist Mono',
      script: 'latin',
      category: 'monospace',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/Geist+Mono',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: true,
      variableAxes: { wght: [100, 900] },
      weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
      fallbacks: DEFAULT_LATIN_MONO_FALLBACK
    },
    {
      family: 'JetBrains Mono',
      script: 'latin',
      category: 'monospace',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/JetBrains+Mono',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: true,
      variableAxes: { wght: [100, 800] },
      weights: [100, 200, 300, 400, 500, 600, 700, 800],
      fallbacks: DEFAULT_LATIN_MONO_FALLBACK
    },
    {
      family: 'Space Mono',
      script: 'latin',
      category: 'monospace',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/Space+Mono',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: false,
      variableAxes: null,
      weights: [400, 700],
      fallbacks: DEFAULT_LATIN_MONO_FALLBACK
    },
    {
      family: 'Noto Sans JP',
      script: 'ja',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/Noto+Sans+JP',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: true,
      variableAxes: { wght: [100, 900] },
      weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'IBM Plex Sans JP',
      script: 'ja',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/IBM+Plex+Sans+JP',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: false,
      variableAxes: null,
      weights: [100, 200, 300, 400, 500, 600, 700],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'Zen Kaku Gothic New',
      script: 'ja',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/Zen+Kaku+Gothic+New',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: false,
      variableAxes: null,
      weights: [300, 400, 500, 700, 900],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'M PLUS 1',
      script: 'ja',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/M+PLUS+1',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: true,
      variableAxes: { wght: [100, 900] },
      weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'LINE Seed JP',
      script: 'ja',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/LINE+Seed+JP',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: false,
      variableAxes: null,
      weights: [100, 400, 700, 800],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'BIZ UDGothic',
      script: 'ja',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/BIZ+UDGothic',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: false,
      variableAxes: null,
      weights: [400, 700],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'BIZ UDPGothic',
      script: 'ja',
      category: 'sans-serif',
      source: 'google-fonts',
      url: 'https://fonts.google.com/specimen/BIZ+UDPGothic',
      license: 'SIL Open Font License 1.1',
      availability: 'google-fonts',
      selectable: true,
      variable: false,
      variableAxes: null,
      weights: [400, 700],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    // Reference-only paid commercial candidates (never loaded or substituted)
    {
      family: 'Aoto Gothic',
      script: 'ja',
      category: 'sans-serif',
      source: 'commercial',
      url: null,
      license: 'Commercial Web License Required',
      availability: 'paid-candidate-only',
      selectable: false,
      variable: false,
      variableAxes: null,
      weights: [],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'AXIS Font',
      script: 'ja',
      category: 'sans-serif',
      source: 'commercial',
      url: 'https://www.axisfont.com/',
      license: 'Commercial Web License Required',
      availability: 'paid-candidate-only',
      selectable: false,
      variable: false,
      variableAxes: null,
      weights: [],
      fallbacks: DEFAULT_JA_FALLBACK
    },
    {
      family: 'Gothic MB101',
      script: 'ja',
      category: 'sans-serif',
      source: 'commercial',
      url: null,
      license: 'Commercial Web License Required',
      availability: 'paid-candidate-only',
      selectable: false,
      variable: false,
      variableAxes: null,
      weights: [],
      fallbacks: DEFAULT_JA_FALLBACK
    }
  ];

  const FONT_MAP = new Map(FONT_REGISTRY_RAW.map(f => [f.family, f]));

  const ORIGINAL_SNAPSHOT_RAW = {
    id: 'original-editorial-v1',
    version: '1.0.0',
    immutable: true,
    capturedAt: '2026-12-20T22:47:00+09:00',
    source: {
      repository: 'azmok/design-catalog',
      path: 'apps/article-editor/index.html',
      commit: '06f571c320ac2e8280b568aeb7aeefce53666d24'
    },
    roles: {
      title: {
        latin: { family: 'Noto Sans JP', weight: 900 },
        ja: { family: 'Noto Sans JP', weight: 900 },
        sizePx: 48,
        lineHeight: 1.08,
        trackingEm: -0.035,
        openType: { palt: true, kern: true, tnum: false }
      },
      heading: {
        latin: { family: 'Noto Sans JP', weight: 700 },
        ja: { family: 'Noto Sans JP', weight: 700 },
        sizePx: 30,
        lineHeight: 1.4,
        trackingEm: -0.02,
        openType: { palt: true, kern: true, tnum: false }
      },
      body: {
        latin: { family: 'Noto Sans JP', weight: 400 },
        ja: { family: 'Noto Sans JP', weight: 400 },
        sizePx: 16,
        lineHeight: 1.75,
        trackingEm: 0.01,
        openType: { palt: false, kern: true, tnum: false }
      },
      caption: {
        latin: { family: 'Noto Sans JP', weight: 400 },
        ja: { family: 'Noto Sans JP', weight: 400 },
        sizePx: 13,
        lineHeight: 1.6154,
        trackingEm: 0,
        openType: { palt: false, kern: true, tnum: false }
      },
      meta: {
        latin: { family: 'Inter Tight', weight: 500 },
        ja: { family: 'Noto Sans JP', weight: 500 },
        sizePx: 13,
        lineHeight: 1.6154,
        trackingEm: 0,
        openType: { palt: false, kern: true, tnum: true }
      }
    }
  };

  function makeRecommendedRoles(latinFamily, jaFamily, weights) {
    return {
      title: {
        latin: { family: latinFamily, weight: weights.titleLat },
        ja: { family: jaFamily, weight: weights.titleJa },
        sizePx: 48,
        lineHeight: 1.15,
        trackingEm: -0.02,
        openType: { palt: true, kern: true, tnum: false }
      },
      heading: {
        latin: { family: latinFamily, weight: weights.headingLat },
        ja: { family: jaFamily, weight: weights.headingJa },
        sizePx: 28,
        lineHeight: 1.35,
        trackingEm: -0.015,
        openType: { palt: true, kern: true, tnum: false }
      },
      body: {
        latin: { family: latinFamily, weight: weights.bodyLat },
        ja: { family: jaFamily, weight: weights.bodyJa },
        sizePx: 16,
        lineHeight: 1.75,
        trackingEm: 0.01,
        openType: { palt: false, kern: true, tnum: false }
      },
      caption: {
        latin: { family: latinFamily, weight: weights.captionLat },
        ja: { family: jaFamily, weight: weights.captionJa },
        sizePx: 13,
        lineHeight: 1.6154,
        trackingEm: 0,
        openType: { palt: false, kern: true, tnum: false }
      },
      meta: {
        latin: { family: latinFamily, weight: weights.metaLat },
        ja: { family: jaFamily, weight: weights.metaJa },
        sizePx: 12,
        lineHeight: 1.5,
        trackingEm: 0.04,
        openType: { palt: false, kern: true, tnum: true }
      }
    };
  }

  // あずまの既定。値は plugins/mixed-type/tokens.json の tablet（title・heading-2・body・caption・meta-label）と同じ
  const DEFAULT_PRESET_ID = 'azuma-default';

  const PRESETS_RAW = [
    {
      id: 'azuma-default',
      label: 'Default — Roboto Mono × Zen Kaku',
      labelJa: '俺のデフォルト — Roboto Mono × Zen Kaku',
      category: 'default',
      immutable: true,
      description: 'Shared default (mixed-type 2.0.0), role values taken from Editorial Studio.',
      descriptionJa: '共通の既定（mixed-type 2.0.0）。役割ごとの値は Editorial Studio と同じ。',
      latinPair: 'Roboto Mono',
      jaPair: 'Zen Kaku Gothic New',
      roles: {
        title: {
          latin: { family: 'Roboto Mono', weight: 700 },
          ja: { family: 'Zen Kaku Gothic New', weight: 900 },
          sizePx: 54,
          lineHeight: 1.2963,
          trackingEm: -0.035,
          openType: { palt: false, kern: true, tnum: false }
        },
        heading: {
          latin: { family: 'Roboto Mono', weight: 700 },
          ja: { family: 'Zen Kaku Gothic New', weight: 700 },
          sizePx: 30,
          lineHeight: 1.4,
          trackingEm: -0.02,
          openType: { palt: false, kern: true, tnum: false }
        },
        body: {
          latin: { family: 'Roboto Mono', weight: 400 },
          ja: { family: 'Zen Kaku Gothic New', weight: 400 },
          sizePx: 16,
          lineHeight: 1.75,
          trackingEm: 0.01,
          openType: { palt: false, kern: true, tnum: false }
        },
        caption: {
          latin: { family: 'Roboto Mono', weight: 400 },
          ja: { family: 'Zen Kaku Gothic New', weight: 400 },
          sizePx: 13,
          lineHeight: 1.6154,
          trackingEm: 0.012,
          openType: { palt: false, kern: true, tnum: false }
        },
        meta: {
          latin: { family: 'Roboto Mono', weight: 500 },
          ja: { family: 'Zen Kaku Gothic New', weight: 500 },
          sizePx: 13,
          lineHeight: 1.6154,
          trackingEm: 0.012,
          openType: { palt: false, kern: true, tnum: true }
        }
      }
    },
    {
      id: 'original',
      label: 'Original — Editorial Studio',
      labelJa: 'Original — 現行 Editorial Studio',
      category: 'original',
      immutable: true,
      description: 'Immutable baseline snapshot audited from apps/article-editor/index.html (06f571c).',
      descriptionJa: 'apps/article-editor/index.html（06f571c）から監査・保存した変更不可の基準スナップショット。',
      latinPair: 'Noto Sans JP / Inter Tight (meta)',
      jaPair: 'Noto Sans JP',
      roles: ORIGINAL_SNAPSHOT_RAW.roles
    },
    {
      id: 'zen-kaku-current-latin',
      label: 'Zen Kaku 300/500 (Current Latin)',
      labelJa: 'Zen Kaku 300/500（現行欧文）',
      category: 'comparison',
      immutable: false,
      description: 'Named comparison preserving current Editorial Latin faces & spacing, with Zen Kaku Gothic New body 300 / heading 500.',
      descriptionJa: '現行の欧文と余白・サイズを保ったまま、和文を Zen Kaku Gothic New（本文 300 / 見出し 500）で比較する基準プリセット。',
      latinPair: 'Noto Sans JP / Inter Tight (meta)',
      jaPair: 'Zen Kaku Gothic New',
      roles: {
        title: {
          latin: { family: 'Noto Sans JP', weight: 900 },
          ja: { family: 'Zen Kaku Gothic New', weight: 500 },
          sizePx: 48,
          lineHeight: 1.08,
          trackingEm: -0.035,
          openType: { palt: true, kern: true, tnum: false }
        },
        heading: {
          latin: { family: 'Noto Sans JP', weight: 700 },
          ja: { family: 'Zen Kaku Gothic New', weight: 500 },
          sizePx: 30,
          lineHeight: 1.4,
          trackingEm: -0.02,
          openType: { palt: true, kern: true, tnum: false }
        },
        body: {
          latin: { family: 'Noto Sans JP', weight: 400 },
          ja: { family: 'Zen Kaku Gothic New', weight: 300 },
          sizePx: 16,
          lineHeight: 1.75,
          trackingEm: 0.01,
          openType: { palt: false, kern: true, tnum: false }
        },
        caption: {
          latin: { family: 'Noto Sans JP', weight: 400 },
          ja: { family: 'Zen Kaku Gothic New', weight: 300 },
          sizePx: 13,
          lineHeight: 1.6154,
          trackingEm: 0,
          openType: { palt: false, kern: true, tnum: false }
        },
        meta: {
          latin: { family: 'Inter Tight', weight: 500 },
          ja: { family: 'Zen Kaku Gothic New', weight: 500 },
          sizePx: 13,
          lineHeight: 1.6154,
          trackingEm: 0,
          openType: { palt: false, kern: true, tnum: true }
        }
      }
    },
    {
      id: 'technical-intelligence',
      label: 'Technical Intelligence',
      labelJa: 'Technical Intelligence',
      category: 'gyan-recommended',
      immutable: false,
      description: 'IBM Plex Mono × IBM Plex Sans JP — cohesive engineering family pairing.',
      descriptionJa: 'IBM Plex Mono × IBM Plex Sans JP。同じ IBM Plex 系で均整の取れた技術系ペア。',
      latinPair: 'IBM Plex Mono',
      jaPair: 'IBM Plex Sans JP',
      roles: makeRecommendedRoles('IBM Plex Mono', 'IBM Plex Sans JP', {
        titleLat: 600, titleJa: 600,
        headingLat: 500, headingJa: 500,
        bodyLat: 400, bodyJa: 400,
        captionLat: 400, captionJa: 400,
        metaLat: 400, metaJa: 400
      })
    },
    {
      id: 'swiss-minimal',
      label: 'Swiss Minimal',
      labelJa: 'Swiss Minimal',
      category: 'gyan-recommended',
      immutable: false,
      description: 'Geist Mono × Zen Kaku Gothic New — crisp Swiss monospace with clean modern gothic.',
      descriptionJa: 'Geist Mono × Zen Kaku Gothic New。シャープな等幅欧文と端正な角ゴシック。',
      latinPair: 'Geist Mono',
      jaPair: 'Zen Kaku Gothic New',
      roles: makeRecommendedRoles('Geist Mono', 'Zen Kaku Gothic New', {
        titleLat: 600, titleJa: 700,
        headingLat: 500, headingJa: 500,
        bodyLat: 400, bodyJa: 400,
        captionLat: 400, captionJa: 400,
        metaLat: 400, metaJa: 400
      })
    },
    {
      id: 'modern-geometry',
      label: 'Modern Geometry',
      labelJa: 'Modern Geometry',
      category: 'gyan-recommended',
      immutable: false,
      description: 'JetBrains Mono × M PLUS 1 — crisp geometric coding mono and modern Japanese sans.',
      descriptionJa: 'JetBrains Mono × M PLUS 1。幾何学的で視認性の高い現代的ペア。',
      latinPair: 'JetBrains Mono',
      jaPair: 'M PLUS 1',
      roles: makeRecommendedRoles('JetBrains Mono', 'M PLUS 1', {
        titleLat: 600, titleJa: 600,
        headingLat: 500, headingJa: 500,
        bodyLat: 400, bodyJa: 400,
        captionLat: 400, captionJa: 400,
        metaLat: 400, metaJa: 400
      })
    },
    {
      id: 'experimental-editorial',
      label: 'Experimental Editorial',
      labelJa: 'Experimental Editorial',
      category: 'gyan-recommended',
      immutable: false,
      description: 'Space Mono × LINE Seed JP — expressive editorial contrast using real static weights (400 / 700).',
      descriptionJa: 'Space Mono × LINE Seed JP。実在ウェイト（400 / 700）で組む個性的なエディトリアル表現。',
      latinPair: 'Space Mono',
      jaPair: 'LINE Seed JP',
      roles: makeRecommendedRoles('Space Mono', 'LINE Seed JP', {
        titleLat: 700, titleJa: 700,
        headingLat: 700, headingJa: 700,
        bodyLat: 400, bodyJa: 400,
        captionLat: 400, captionJa: 400,
        metaLat: 400, metaJa: 400
      })
    },
    {
      id: 'neutral-precision',
      label: 'Neutral Precision',
      labelJa: 'Neutral Precision',
      category: 'gyan-recommended',
      immutable: false,
      description: 'Geist Mono × Noto Sans JP — reliable neutral precision with full weight axis.',
      descriptionJa: 'Geist Mono × Noto Sans JP。広いウェイト軸を持つ中立で正確な組み合わせ。',
      latinPair: 'Geist Mono',
      jaPair: 'Noto Sans JP',
      roles: makeRecommendedRoles('Geist Mono', 'Noto Sans JP', {
        titleLat: 600, titleJa: 600,
        headingLat: 500, headingJa: 500,
        bodyLat: 400, bodyJa: 400,
        captionLat: 400, captionJa: 400,
        metaLat: 400, metaJa: 400
      })
    },
    {
      id: 'quiet-journal',
      label: 'Quiet Journal',
      labelJa: 'Quiet Journal',
      category: 'gyan-recommended',
      immutable: false,
      description: 'IBM Plex Mono × Zen Kaku Gothic New — calm editorial weight hierarchy (500 / 400).',
      descriptionJa: 'IBM Plex Mono × Zen Kaku Gothic New。控えめで静かな記事向けウェイト設計（500 / 400）。',
      latinPair: 'IBM Plex Mono',
      jaPair: 'Zen Kaku Gothic New',
      roles: makeRecommendedRoles('IBM Plex Mono', 'Zen Kaku Gothic New', {
        titleLat: 500, titleJa: 500,
        headingLat: 400, headingJa: 400,
        bodyLat: 400, bodyJa: 400,
        captionLat: 400, captionJa: 400,
        metaLat: 400, metaJa: 400
      })
    },
    {
      id: 'functional-clarity',
      label: 'Functional Clarity',
      labelJa: 'Functional Clarity',
      category: 'gyan-recommended',
      immutable: false,
      description: 'JetBrains Mono × BIZ UDGothic — high-legibility universal design pairing (400 / 700).',
      descriptionJa: 'JetBrains Mono × BIZ UDGothic。可読性と識別性を優先した UD ペア（400 / 700）。',
      latinPair: 'JetBrains Mono',
      jaPair: 'BIZ UDGothic',
      roles: makeRecommendedRoles('JetBrains Mono', 'BIZ UDGothic', {
        titleLat: 700, titleJa: 700,
        headingLat: 700, headingJa: 700,
        bodyLat: 400, bodyJa: 400,
        captionLat: 400, captionJa: 400,
        metaLat: 400, metaJa: 400
      })
    }
  ];

  const PRESET_MAP = new Map(PRESETS_RAW.map(p => [p.id, p]));

  function clone(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }

  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function isFiniteNum(v) {
    return typeof v === 'number' && Number.isFinite(v);
  }

  function hasUnsafeCssChars(s) {
    if (typeof s !== 'string') return false;
    return /[{};<>]|url\s*\(|javascript:|expression\s*\(|@import/i.test(s);
  }

  function round4(n) {
    return Number(n.toFixed(4));
  }

  function makeCompositeAlias(family, weight) {
    return 'TK-Latin-' + family.replace(/[^A-Za-z0-9]/g, '') + '-w' + weight;
  }

  function getFontEntry(family) {
    return FONT_MAP.get(family) || null;
  }

  function getOriginalSnapshot() {
    return clone(ORIGINAL_SNAPSHOT_RAW);
  }

  function listFonts(options) {
    const opts = isPlainObject(options) ? options : {};
    const includePaid = !!opts.includePaidCandidates;
    const script = opts.script;
    return FONT_REGISTRY_RAW
      .filter(f => (includePaid || f.selectable))
      .filter(f => !script || f.script === script)
      .map(clone);
  }

  function listPresets(options) {
    const opts = isPlainObject(options) ? options : {};
    const category = opts.category;
    return PRESETS_RAW
      .filter(p => !category || p.category === category)
      .map(clone);
  }

  function validateScriptSpec(spec, path, errors) {
    if (!isPlainObject(spec)) {
      errors.push({ code: 'INVALID_SCRIPT_SPEC', path: path, message: path + ' must be an object.' });
      return;
    }
    const keys = Object.keys(spec);
    for (const k of keys) {
      if (k !== 'family' && k !== 'weight') {
        errors.push({ code: 'UNKNOWN_FIELD', path: path + '.' + k, message: 'Unexpected field: ' + k });
      }
    }
    if (spec.family !== undefined) {
      if (typeof spec.family !== 'string' || !spec.family.trim() || hasUnsafeCssChars(spec.family)) {
        errors.push({ code: 'INVALID_FAMILY', path: path + '.family', message: 'Invalid or unsafe font family string.' });
      } else {
        const entry = getFontEntry(spec.family);
        if (!entry) {
          errors.push({ code: 'UNKNOWN_FAMILY', path: path + '.family', message: 'Font family is not in registry: ' + spec.family });
        } else if (!entry.selectable) {
          errors.push({ code: 'NON_SELECTABLE_FAMILY', path: path + '.family', message: 'Font family is reference-only (requires commercial license): ' + spec.family });
        }
      }
    }
    if (spec.weight !== undefined) {
      if (!isFiniteNum(spec.weight) || !Number.isInteger(spec.weight) || spec.weight < 100 || spec.weight > 900) {
        errors.push({ code: 'INVALID_WEIGHT', path: path + '.weight', message: 'Weight must be a finite integer between 100 and 900.' });
      } else if (typeof spec.family === 'string') {
        const entry = getFontEntry(spec.family);
        if (entry && entry.selectable && !entry.weights.includes(spec.weight)) {
          errors.push({
            code: 'UNSUPPORTED_WEIGHT',
            path: path + '.weight',
            message: spec.family + ' does not support weight ' + spec.weight + ' (supported: ' + entry.weights.join(', ') + ').'
          });
        }
      }
    }
  }

  function validateRoleOverride(roleObj, roleName, errors) {
    const base = 'typography.roles.' + roleName;
    if (!isPlainObject(roleObj)) {
      errors.push({ code: 'INVALID_ROLE', path: base, message: base + ' must be an object.' });
      return;
    }
    const allowed = new Set(['latin', 'ja', 'sizePx', 'lineHeight', 'trackingEm', 'openType']);
    for (const k of Object.keys(roleObj)) {
      if (!allowed.has(k)) {
        errors.push({ code: 'UNKNOWN_FIELD', path: base + '.' + k, message: 'Unexpected role field: ' + k });
      }
    }
    if (roleObj.latin !== undefined) validateScriptSpec(roleObj.latin, base + '.latin', errors);
    if (roleObj.ja !== undefined) validateScriptSpec(roleObj.ja, base + '.ja', errors);

    if (roleObj.sizePx !== undefined) {
      if (!isFiniteNum(roleObj.sizePx) || roleObj.sizePx <= 0) {
        errors.push({ code: 'INVALID_SIZE', path: base + '.sizePx', message: 'sizePx must be a finite positive number.' });
      } else if (roleObj.sizePx < LIMITS.sizePx.min || roleObj.sizePx > LIMITS.sizePx.max) {
        errors.push({ code: 'OUT_OF_RANGE', path: base + '.sizePx', message: 'sizePx must be between ' + LIMITS.sizePx.min + ' and ' + LIMITS.sizePx.max + '.' });
      }
    }
    if (roleObj.lineHeight !== undefined) {
      if (!isFiniteNum(roleObj.lineHeight) || roleObj.lineHeight <= 0) {
        errors.push({ code: 'INVALID_LINE_HEIGHT', path: base + '.lineHeight', message: 'lineHeight must be a finite positive number.' });
      } else if (roleObj.lineHeight < LIMITS.lineHeight.min || roleObj.lineHeight > LIMITS.lineHeight.max) {
        errors.push({ code: 'OUT_OF_RANGE', path: base + '.lineHeight', message: 'lineHeight must be between ' + LIMITS.lineHeight.min + ' and ' + LIMITS.lineHeight.max + '.' });
      }
    }
    if (roleObj.trackingEm !== undefined) {
      if (!isFiniteNum(roleObj.trackingEm)) {
        errors.push({ code: 'INVALID_TRACKING', path: base + '.trackingEm', message: 'trackingEm must be a finite number.' });
      } else if (roleObj.trackingEm < LIMITS.trackingEm.min || roleObj.trackingEm > LIMITS.trackingEm.max) {
        errors.push({ code: 'OUT_OF_RANGE', path: base + '.trackingEm', message: 'trackingEm must be between ' + LIMITS.trackingEm.min + ' and ' + LIMITS.trackingEm.max + '.' });
      }
    }
    if (roleObj.openType !== undefined) {
      if (!isPlainObject(roleObj.openType)) {
        errors.push({ code: 'INVALID_OPENTYPE', path: base + '.openType', message: 'openType must be an object of booleans.' });
      } else {
        for (const [fk, fv] of Object.entries(roleObj.openType)) {
          if (!['palt', 'kern', 'tnum'].includes(fk) || typeof fv !== 'boolean') {
            errors.push({ code: 'INVALID_OPENTYPE', path: base + '.openType.' + fk, message: 'openType flags must be palt/kern/tnum booleans.' });
          }
        }
      }
    }
  }

  function validate(doc) {
    const errors = [];
    const warnings = [];
    if (!isPlainObject(doc)) {
      return { ok: false, errors: [{ code: 'INVALID_DOCUMENT', path: '', message: 'Document must be a JSON object.' }], warnings };
    }
    if (doc.schemaVersion !== SCHEMA_VERSION) {
      errors.push({
        code: 'UNSUPPORTED_SCHEMA_VERSION',
        path: 'schemaVersion',
        message: 'Expected schemaVersion ' + SCHEMA_VERSION + ', got ' + String(doc.schemaVersion) + '.'
      });
    }
    if (!isPlainObject(doc.typography)) {
      errors.push({ code: 'MISSING_TYPOGRAPHY', path: 'typography', message: 'Missing required typography namespace object.' });
      return { ok: false, errors, warnings };
    }

    const t = doc.typography;
    if (t.presetId !== undefined) {
      if (typeof t.presetId !== 'string' || hasUnsafeCssChars(t.presetId)) {
        errors.push({ code: 'INVALID_PRESET_ID', path: 'typography.presetId', message: 'presetId must be a safe string.' });
      } else if (!PRESET_MAP.has(t.presetId)) {
        if (isPlainObject(t.effective)) {
          warnings.push({ code: 'MISSING_PRESET_FALLBACK', path: 'typography.presetId', message: 'Preset "' + t.presetId + '" not found; effective snapshot is available.' });
        } else {
          errors.push({ code: 'UNKNOWN_PRESET', path: 'typography.presetId', message: 'Unknown presetId: ' + t.presetId });
        }
      }
    }
    if (t.mode !== undefined && !MODES.includes(t.mode)) {
      errors.push({ code: 'INVALID_MODE', path: 'typography.mode', message: 'mode must be one of: ' + MODES.join(', ') });
    }
    if (t.roles !== undefined) {
      if (!isPlainObject(t.roles)) {
        errors.push({ code: 'INVALID_ROLES', path: 'typography.roles', message: 'typography.roles must be an object.' });
      } else {
        for (const [roleName, roleObj] of Object.entries(t.roles)) {
          if (!ROLES.includes(roleName)) {
            errors.push({ code: 'UNKNOWN_ROLE', path: 'typography.roles.' + roleName, message: 'Unknown role: ' + roleName });
            continue;
          }
          validateRoleOverride(roleObj, roleName, errors);
        }
      }
    }

    // Validate weight compatibility after inheriting family from preset/original
    if (errors.length === 0 && isPlainObject(t.roles)) {
      const preset = (t.presetId && PRESET_MAP.get(t.presetId)) || PRESET_MAP.get('original');
      for (const [roleName, roleObj] of Object.entries(t.roles)) {
        const baseRole = (t.effective && isPlainObject(t.effective.roles) && t.effective.roles[roleName]) || preset.roles[roleName];
        for (const scriptKey of ['latin', 'ja']) {
          const ov = roleObj[scriptKey];
          if (!ov || ov.weight === undefined) continue;
          const fam = ov.family !== undefined ? ov.family : (baseRole && baseRole[scriptKey] ? baseRole[scriptKey].family : undefined);
          const entry = getFontEntry(fam);
          if (entry && entry.selectable && !entry.weights.includes(ov.weight)) {
            errors.push({
              code: 'UNSUPPORTED_WEIGHT',
              path: 'typography.roles.' + roleName + '.' + scriptKey + '.weight',
              message: fam + ' does not support weight ' + ov.weight + ' (supported: ' + entry.weights.join(', ') + ').'
            });
          }
        }
      }
    }

    // Unknown top-level namespaces are intentionally preserved (spec v1).
    const preservedNamespaces = Object.keys(doc).filter(k => k !== 'schemaVersion' && k !== 'typography');
    return { ok: errors.length === 0, errors, warnings, preservedNamespaces };
  }

  function mergeRole(base, patch) {
    if (!isPlainObject(patch)) return clone(base);
    const out = clone(base);
    if (isPlainObject(patch.latin)) {
      if (patch.latin.family !== undefined) out.latin.family = patch.latin.family;
      if (patch.latin.weight !== undefined) out.latin.weight = patch.latin.weight;
    }
    if (isPlainObject(patch.ja)) {
      if (patch.ja.family !== undefined) out.ja.family = patch.ja.family;
      if (patch.ja.weight !== undefined) out.ja.weight = patch.ja.weight;
    }
    if (patch.sizePx !== undefined) out.sizePx = patch.sizePx;
    if (patch.lineHeight !== undefined) out.lineHeight = patch.lineHeight;
    if (patch.trackingEm !== undefined) out.trackingEm = patch.trackingEm;
    if (isPlainObject(patch.openType)) {
      out.openType = Object.assign({}, out.openType, patch.openType);
    }
    return out;
  }

  function resolve(doc, pageOverrides) {
    const t = (isPlainObject(doc) && isPlainObject(doc.typography)) ? doc.typography : {};
    const presetId = typeof t.presetId === 'string' && PRESET_MAP.has(t.presetId)
      ? t.presetId
      : (typeof t.presetId === 'string' ? t.presetId : 'original');
    const mode = MODES.includes(t.mode) ? t.mode : 'full-pair';
    const basePreset = ORIGINAL_SNAPSHOT_RAW;
    const selectedPreset = PRESET_MAP.get(presetId) || null;
    const effectiveFallback = (!selectedPreset && isPlainObject(t.effective) && isPlainObject(t.effective.roles))
      ? t.effective.roles
      : null;

    const roles = {};
    const requiredAssetsMap = new Map();
    const compositePairsMap = new Map();

    for (const roleName of ROLES) {
      // 1. Base (original)
      let current = clone(basePreset.roles[roleName]);
      // 2. Selected preset (or saved effective fallback when preset was removed)
      if (selectedPreset && selectedPreset.roles[roleName]) {
        current = mergeRole(current, selectedPreset.roles[roleName]);
      } else if (effectiveFallback && effectiveFallback[roleName]) {
        current = mergeRole(current, effectiveFallback[roleName]);
      }
      // 3. Current Latin Locked holds Original Latin face & weight
      if (mode === 'current-latin-locked') {
        current.latin = clone(basePreset.roles[roleName].latin);
      }
      // 4. Explicit user overrides (undefined inherits, 0 applies)
      if (isPlainObject(t.roles) && isPlainObject(t.roles[roleName])) {
        const userPatch = clone(t.roles[roleName]);
        if (mode === 'current-latin-locked' && userPatch.latin !== undefined) {
          delete userPatch.latin;
        }
        current = mergeRole(current, userPatch);
      }
      // 5. Optional host pageOverrides (applied last)
      if (isPlainObject(pageOverrides) && isPlainObject(pageOverrides[roleName])) {
        current = mergeRole(current, pageOverrides[roleName]);
      }

      const lineHeightPx = round4(current.sizePx * current.lineHeight);
      const latinEntry = getFontEntry(current.latin.family);
      const jaEntry = getFontEntry(current.ja.family);
      const needsComposite = current.latin.family !== current.ja.family &&
        (current.latin.weight !== current.ja.weight || (latinEntry && latinEntry.script === 'ja'));
      const compositeLatinAlias = needsComposite ? makeCompositeAlias(current.latin.family, current.latin.weight) : null;

      if (latinEntry && latinEntry.selectable) {
        requiredAssetsMap.set(current.latin.family + '@' + current.latin.weight, {
          family: current.latin.family,
          weight: current.latin.weight,
          script: 'latin'
        });
      }
      if (jaEntry && jaEntry.selectable) {
        requiredAssetsMap.set(current.ja.family + '@' + current.ja.weight, {
          family: current.ja.family,
          weight: current.ja.weight,
          script: 'ja'
        });
      }
      if (needsComposite) {
        const cKey = compositeLatinAlias + '->' + current.ja.weight;
        compositePairsMap.set(cKey, {
          alias: compositeLatinAlias,
          latinFamily: current.latin.family,
          latinWeight: current.latin.weight,
          targetWeight: current.ja.weight
        });
      }

      roles[roleName] = {
        latin: {
          family: current.latin.family,
          weight: current.latin.weight,
          fallbacks: latinEntry ? clone(latinEntry.fallbacks) : clone(DEFAULT_LATIN_SANS_FALLBACK)
        },
        ja: {
          family: current.ja.family,
          weight: current.ja.weight,
          fallbacks: jaEntry ? clone(jaEntry.fallbacks) : clone(DEFAULT_JA_FALLBACK)
        },
        sizePx: current.sizePx,
        lineHeight: current.lineHeight,
        lineHeightPx: lineHeightPx,
        trackingEm: current.trackingEm,
        openType: clone(current.openType || { palt: false, kern: true, tnum: false }),
        compositeLatinAlias: compositeLatinAlias
      };
    }

    const requiredAssets = [...requiredAssetsMap.values()].sort((a, b) =>
      a.family === b.family ? a.weight - b.weight : (a.family < b.family ? -1 : 1)
    );
    const compositePairs = [...compositePairsMap.values()].sort((a, b) =>
      a.alias === b.alias ? a.targetWeight - b.targetWeight : (a.alias < b.alias ? -1 : 1)
    );

    return {
      schemaVersion: SCHEMA_VERSION,
      presetId: presetId,
      mode: mode,
      roles: roles,
      requiredAssets: requiredAssets,
      compositePairs: compositePairs
    };
  }

  function quoteFamily(name) {
    return '"' + String(name).replace(/["\\]/g, '') + '"';
  }

  function buildRoleFontStack(role) {
    const latinEntry = getFontEntry(role.latin.family);
    const latinIsCJK = !!(latinEntry && latinEntry.script === 'ja');
    const latinHead = role.compositeLatinAlias
      ? quoteFamily(role.compositeLatinAlias)
      : quoteFamily(role.latin.family);
    const parts = [latinHead];
    if (role.compositeLatinAlias && !latinIsCJK) {
      parts.push(quoteFamily(role.latin.family));
    }
    if (role.ja.family !== role.latin.family) {
      parts.push(quoteFamily(role.ja.family));
    }
    for (const fb of role.ja.fallbacks) {
      if (!parts.includes(fb)) parts.push(fb);
    }
    return parts.join(', ');
  }

  function toCSS(resolved, options) {
    const opts = isPlainObject(options) ? options : {};
    const scope = opts.scope !== undefined ? opts.scope : '[data-tk-scope="preview"]';
    if (typeof scope !== 'string' || !scope.trim() || hasUnsafeCssChars(scope)) {
      throw new Error('Unsafe or invalid CSS scope selector.');
    }
    const cleanScope = scope.trim();
    const lines = [];
    lines.push('/* Generated by Typography Kit v' + KIT_VERSION + ' (scoped typography only; no color or layout rules) */');
    lines.push(cleanScope + ' {');
    lines.push('  font-synthesis: none;');
    for (const roleName of ROLES) {
      const r = resolved.roles[roleName];
      const stack = buildRoleFontStack(r);
      lines.push('  --tk-' + roleName + '-font: ' + stack + ';');
      lines.push('  --tk-' + roleName + '-latin-font: ' + [quoteFamily(r.latin.family)].concat(r.latin.fallbacks).join(', ') + ';');
      lines.push('  --tk-' + roleName + '-ja-font: ' + [quoteFamily(r.ja.family)].concat(r.ja.fallbacks).join(', ') + ';');
      lines.push('  --tk-' + roleName + '-latin-weight: ' + r.latin.weight + ';');
      lines.push('  --tk-' + roleName + '-ja-weight: ' + r.ja.weight + ';');
      lines.push('  --tk-' + roleName + '-size: ' + r.sizePx + 'px;');
      lines.push('  --tk-' + roleName + '-line-height: ' + r.lineHeight + ';');
      lines.push('  --tk-' + roleName + '-line-height-px: ' + r.lineHeightPx + 'px;');
      lines.push('  --tk-' + roleName + '-tracking: ' + r.trackingEm + 'em;');
    }
    lines.push('}');

    for (const roleName of ROLES) {
      const r = resolved.roles[roleName];
      const feats = [];
      if (r.openType && r.openType.palt) feats.push('"palt" 1');
      const sel = cleanScope + ' [data-tk-role="' + roleName + '"]';
      lines.push(sel + ' {');
      lines.push('  font-family: var(--tk-' + roleName + '-font);');
      lines.push('  font-weight: var(--tk-' + roleName + '-ja-weight);');
      lines.push('  font-size: var(--tk-' + roleName + '-size);');
      lines.push('  line-height: var(--tk-' + roleName + '-line-height);');
      lines.push('  letter-spacing: var(--tk-' + roleName + '-tracking);');
      lines.push('  font-kerning: ' + ((r.openType && r.openType.kern === false) ? 'none' : 'normal') + ';');
      lines.push('  font-synthesis: none;');
      if (feats.length) {
        lines.push('  font-feature-settings: ' + feats.join(', ') + ';');
      } else {
        lines.push('  font-feature-settings: normal;');
      }
      if (r.openType && r.openType.tnum) {
        lines.push('  font-variant-numeric: tabular-nums;');
      } else {
        lines.push('  font-variant-numeric: normal;');
      }
      lines.push('}');
      lines.push(sel + ' [data-tk-script="latin"] {');
      lines.push('  font-family: var(--tk-' + roleName + '-latin-font);');
      lines.push('  font-weight: var(--tk-' + roleName + '-latin-weight);');
      lines.push('}');
      lines.push(sel + ' [data-tk-script="ja"] {');
      lines.push('  font-family: var(--tk-' + roleName + '-ja-font);');
      lines.push('  font-weight: var(--tk-' + roleName + '-ja-weight);');
      lines.push('}');
    }
    return lines.join('\n');
  }

  function buildGoogleFontsURL(family, weights) {
    const uniq = [...new Set(weights)].sort((a, b) => a - b);
    const encoded = encodeURIComponent(family).replace(/%20/g, '+');
    return 'https://fonts.googleapis.com/css2?family=' + encoded + ':wght@' + uniq.join(';') + '&display=swap';
  }

  function filterNonCJKRange(rangeText) {
    const kept = [];
    const tokens = String(rangeText || '').split(',');
    for (const raw of tokens) {
      const tok = raw.trim();
      const m = /^U\+([0-9A-Fa-f]+)(?:-([0-9A-Fa-f]+))?$/.exec(tok);
      if (!m) continue;
      const start = parseInt(m[1], 16);
      const end = m[2] ? parseInt(m[2], 16) : start;
      if (start >= 0x2E80) continue;
      if (end >= 0x2E80) {
        kept.push('U+' + m[1].toUpperCase() + '-2E7F');
      } else {
        kept.push(tok);
      }
    }
    return kept.join(', ');
  }

  function extractCompositeFontFaces(cssText, alias, targetWeight) {
    const out = [];
    const blocks = String(cssText || '').match(/@font-face\s*\{[^}]*\}/g) || [];
    for (const block of blocks) {
      const rangeMatch = block.match(/unicode-range\s*:\s*([^;]+);/i);
      const srcMatch = block.match(/src\s*:\s*([^;]+);/i);
      if (!srcMatch) continue;
      let filteredRange = '';
      if (rangeMatch) {
        filteredRange = filterNonCJKRange(rangeMatch[1]);
        if (!filteredRange) continue;
      }
      const lines = [
        '@font-face {',
        '  font-family: ' + quoteFamily(alias) + ';',
        '  font-style: normal;',
        '  font-weight: ' + targetWeight + ';',
        '  font-display: swap;',
        '  src: ' + srcMatch[1].trim() + ';'
      ];
      if (filteredRange) {
        lines.push('  unicode-range: ' + filteredRange + ';');
      }
      lines.push('}');
      out.push(lines.join('\n'));
    }
    return out.join('\n');
  }

  // Runtime cache for loaded font CSS & assets (never persisted into saved JSON)
  const LOADED_LINKS = new Set();
  const COMPOSITE_CSS_CACHE = new Map();

  async function loadFonts(resolved, options) {
    const opts = isPlainObject(options) ? options : {};
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    const fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch.bind(typeof globalThis !== 'undefined' ? globalThis : window) : null);
    const simulateFailure = !!opts.simulateFailure;
    const timeoutMs = isFiniteNum(opts.timeoutMs) ? opts.timeoutMs : 12000;

    const assets = Array.isArray(resolved && resolved.requiredAssets) ? resolved.requiredAssets : [];
    const composites = Array.isArray(resolved && resolved.compositePairs) ? resolved.compositePairs : [];
    const loaded = [];
    const missing = [];
    const errors = [];
    const compositeAliases = [];

    if (simulateFailure) {
      for (const a of assets) {
        missing.push(a.family + ' ' + a.weight);
      }
      return {
        status: assets.length ? 'failed' : 'loaded',
        loaded: [],
        missing: missing,
        fallbackActive: missing.length > 0,
        compositeAliases: [],
        errors: ['Simulated font load failure (offline fallback active).']
      };
    }

    // Group weights per family so we request only needed weights once
    const byFamily = new Map();
    for (const a of assets) {
      if (!byFamily.has(a.family)) byFamily.set(a.family, new Set());
      byFamily.get(a.family).add(a.weight);
    }

    function withTimeout(promise, label) {
      let timer;
      return Promise.race([
        promise,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Timeout loading ' + label)), timeoutMs);
        })
      ]).finally(() => clearTimeout(timer));
    }

    // 1. Inject Google Fonts stylesheets only for uncached family@weight pairs
    const head = doc && (doc.head || doc.documentElement);
    const linkPromises = [];
    for (const [family, wSet] of byFamily.entries()) {
      for (const weight of [...wSet].sort((a, b) => a - b)) {
        const key = family + '@' + weight;
        if (LOADED_LINKS.has(key) || !head) continue;
        const url = buildGoogleFontsURL(family, [weight]);
        const p = new Promise(resolveLink => {
          const link = doc.createElement('link');
          link.rel = 'stylesheet';
          link.href = url;
          link.setAttribute('data-tk-font', key);
          let done = false;
          const finish = ok => {
            if (done) return;
            done = true;
            if (ok) LOADED_LINKS.add(key);
            else errors.push('Stylesheet failed: ' + key);
            resolveLink(ok);
          };
          link.onload = () => finish(true);
          link.onerror = () => finish(false);
          head.appendChild(link);
        });
        linkPromises.push(withTimeout(p, key).catch(err => {
          errors.push(err.message);
          return false;
        }));
      }
    }
    if (linkPromises.length) await Promise.all(linkPromises);

    // 2. Build composite aliases so mixed Latin+JP runs get true independent weights
    if (composites.length && fetchImpl) {
      let compositeCssParts = [];
      for (const c of composites) {
        const cacheKey = c.alias + '->' + c.targetWeight;
        compositeAliases.push(c.alias + ' (' + c.latinFamily + ' ' + c.latinWeight + ' @ ' + c.targetWeight + ')');
        if (COMPOSITE_CSS_CACHE.has(cacheKey)) {
          compositeCssParts.push(COMPOSITE_CSS_CACHE.get(cacheKey));
          continue;
        }
        try {
          const url = buildGoogleFontsURL(c.latinFamily, [c.latinWeight]);
          const res = await withTimeout(fetchImpl(url), cacheKey);
          if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error') + ' for ' + c.latinFamily + ' ' + c.latinWeight);
          const cssText = await res.text();
          const aliased = extractCompositeFontFaces(cssText, c.alias, c.targetWeight);
          if (aliased) {
            COMPOSITE_CSS_CACHE.set(cacheKey, aliased);
            compositeCssParts.push(aliased);
          } else {
            errors.push('No @font-face extracted for ' + cacheKey);
          }
        } catch (err) {
          errors.push('Composite alias failed (' + cacheKey + '): ' + err.message);
        }
      }
      if (head && compositeCssParts.length) {
        let styleEl = doc.querySelector('style[data-tk-composite]');
        if (!styleEl) {
          styleEl = doc.createElement('style');
          styleEl.setAttribute('data-tk-composite', '1');
          head.appendChild(styleEl);
        }
        styleEl.textContent = compositeCssParts.join('\n\n');
      }
    }

    // 3. Verify faces via document.fonts.load when available
    if (doc && doc.fonts && typeof doc.fonts.load === 'function') {
      for (const a of assets) {
        const label = a.family + ' ' + a.weight;
        const sample = a.script === 'ja' ? 'あ永16' : 'Aa01';
        try {
          const faces = await withTimeout(doc.fonts.load(a.weight + ' 16px ' + quoteFamily(a.family), sample), label);
          if (faces && faces.length > 0 && faces.some(f => f.status === 'loaded')) {
            loaded.push(label);
          } else {
            missing.push(label);
          }
        } catch (err) {
          missing.push(label);
          errors.push('Face check failed (' + label + '): ' + err.message);
        }
      }
      if (typeof doc.fonts.ready === 'object' && doc.fonts.ready) {
        await doc.fonts.ready;
      }
    } else {
      // Non-DOM or mock environment without FontFaceSet
      for (const a of assets) {
        const key = a.family + '@' + a.weight;
        if (LOADED_LINKS.has(key) || !doc) loaded.push(a.family + ' ' + a.weight);
        else missing.push(a.family + ' ' + a.weight);
      }
    }

    const status = missing.length === 0
      ? 'loaded'
      : (loaded.length > 0 ? 'partial' : 'failed');

    return {
      status: status,
      loaded: loaded,
      missing: missing,
      fallbackActive: missing.length > 0,
      compositeAliases: compositeAliases,
      errors: errors
    };
  }

  function resetLoadCache() {
    LOADED_LINKS.clear();
    COMPOSITE_CSS_CACHE.clear();
  }

  return Object.freeze({
    schemaVersion: SCHEMA_VERSION,
    version: KIT_VERSION,
    roles: ROLES,
    modes: MODES,
    defaultPresetId: DEFAULT_PRESET_ID,
    limits: LIMITS,
    getOriginalSnapshot,
    listFonts,
    listPresets,
    validate,
    resolve,
    toCSS,
    buildGoogleFontsURL,
    extractCompositeFontFaces,
    loadFonts,
    resetLoadCache
  });
});
