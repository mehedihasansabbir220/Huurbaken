// Generates every Huurbaken brand asset from one source of truth.
// Run: node scripts/build-brand.mjs
//
// Outputs
//   src/components/brand/logo-data.ts   path data used by <Logo />
//   public/brand/huurbaken-logo.svg      horizontal lockup (color)
//   public/brand/huurbaken-logo-white.svg
//   public/brand/huurbaken-mark.svg      symbol only
//   src/app/icon.svg                     SVG favicon (adapts to dark tab bars)
//   src/app/favicon.ico                  16/32/48 fallback
//   src/app/apple-icon.png               180x180
//   public/og-image.png                  1200x630 social card
import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = (p) => path.join(root, p);
const C = { navy: '#0E2A3B', teal: '#1D6B68', amber: '#F4A83A', sand: '#F7F3EC', white: '#FFFFFF' };

// ---------- Mark geometry (64 x 64 grid) ----------
// House silhouette with a keyhole-shaped door cut into the base.
const HOUSE =
  'M8 33 L32 13 L56 33 V58 H36.6 L34.3 47.6 A4.6 4.6 0 1 0 29.7 47.6 L27.4 58 H8 Z';
// Beacon light in the gable + three rays above the roof peak.
const LIGHT = { cx: 32, cy: 28.5, r: 4.6 };
const RAYS = [
  [32, 2.5, 32, 8],
  [19.5, 6, 23.2, 10],
  [44.5, 6, 40.8, 10],
];
const RAY_WIDTH = 3.2;

const markSvgInner = (houseFill) => `
  <path data-part="house" d="${HOUSE}" fill="${houseFill}"/>
  <circle data-part="light" cx="${LIGHT.cx}" cy="${LIGHT.cy}" r="${LIGHT.r}" fill="${C.amber}"/>
  <g data-part="rays" stroke="${C.amber}" stroke-width="${RAY_WIDTH}" stroke-linecap="round">
    ${RAYS.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('')}
  </g>`;

// ---------- Wordmark: "huurbaken" in Fraunces 600, outlined ----------
const loadFont = (file) => {
  const buf = fs.readFileSync(out(file));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const fraunces = loadFont('node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff');
const inter = loadFont('node_modules/@fontsource/inter/files/inter-latin-400-normal.woff');
const interBold = loadFont('node_modules/@fontsource/inter/files/inter-latin-600-normal.woff');

/** Lay out text glyph by glyph (kerning + tracking) and return the outline path + bbox. */
function textPath(font, text, x, baseline, size, trackingEm = 0) {
  // charToGlyph skips GSUB shaping (opentype.js can't parse Fraunces' ccmp lookups);
  // plain Latin text needs no substitutions.
  const glyphs = [...text].map((ch) => font.charToGlyph(ch));
  const scale = size / font.unitsPerEm;
  const p = new opentype.Path();
  let cx = x;
  glyphs.forEach((g, i) => {
    p.extend(g.getPath(cx, baseline, size));
    cx += g.advanceWidth * scale;
    if (i < glyphs.length - 1) cx += font.getKerningValue(g, glyphs[i + 1]) * scale + trackingEm * size;
  });
  const bb = p.getBoundingBox();
  return { d: serialize(p.commands), bb };
}

// opentype.js toPathData() emits "NaN" for some valid coordinates (seen on "o" at x=247.65),
// so we serialize the commands ourselves.
function serialize(commands) {
  const n = (v) => {
    if (!Number.isFinite(v)) throw new Error(`non-finite coordinate: ${v}`);
    return String(Math.round(v * 100) / 100);
  };
  return commands
    .map((c) => {
      switch (c.type) {
        case 'M':
        case 'L':
          return `${c.type}${n(c.x)} ${n(c.y)}`;
        case 'Q':
          return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
        case 'C':
          return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
        case 'Z':
          return 'Z';
        default:
          throw new Error(`unknown path command ${c.type}`);
      }
    })
    .join('');
}

const WORD_SIZE = 46;
const WORD_X = 76;
const WORD_BASELINE = 50;
const word = textPath(fraunces, 'huurbaken', WORD_X, WORD_BASELINE, WORD_SIZE, -0.015);
const LOCKUP_W = Math.ceil(word.bb.x2 + 2);
const LOCKUP_H = 64;

const lockupSvg = (houseFill, wordFill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOCKUP_W} ${LOCKUP_H}" role="img" aria-labelledby="t"><title id="t">Huurbaken</title>${markSvgInner(houseFill)}
  <path data-part="wordmark" d="${word.d}" fill="${wordFill}"/>
</svg>
`;
const markSvg = (houseFill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="t"><title id="t">Huurbaken</title>${markSvgInner(houseFill)}
</svg>
`;

fs.mkdirSync(out('public/brand'), { recursive: true });
fs.writeFileSync(out('public/brand/huurbaken-logo.svg'), lockupSvg(C.navy, C.navy));
fs.writeFileSync(out('public/brand/huurbaken-logo-white.svg'), lockupSvg(C.white, C.white));
fs.writeFileSync(out('public/brand/huurbaken-mark.svg'), markSvg(C.navy));

// SVG favicon: navy house, switches to white on dark browser chrome.
fs.writeFileSync(
  out('src/app/icon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>.h{fill:${C.navy}}@media (prefers-color-scheme:dark){.h{fill:${C.white}}}</style><path class="h" d="${HOUSE}"/><circle cx="${LIGHT.cx}" cy="${LIGHT.cy}" r="${LIGHT.r}" fill="${C.amber}"/><g stroke="${C.amber}" stroke-width="${RAY_WIDTH}" stroke-linecap="round">${RAYS.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('')}</g></svg>
`,
);

// Path data for the React component (single source of truth).
fs.writeFileSync(
  out('src/components/brand/logo-data.ts'),
  `// Generated by scripts/build-brand.mjs. Do not edit by hand.
export const BRAND = ${JSON.stringify(C)} as const;
export const HOUSE_PATH = ${JSON.stringify(HOUSE)};
export const LIGHT = ${JSON.stringify(LIGHT)} as const;
export const RAYS = ${JSON.stringify(RAYS)} as const;
export const RAY_WIDTH = ${RAY_WIDTH};
export const WORDMARK_PATH = ${JSON.stringify(word.d)};
export const LOCKUP_WIDTH = ${LOCKUP_W};
export const LOCKUP_HEIGHT = ${LOCKUP_H};
`,
);

// ---------- Raster icons ----------
// Small sizes get a tile background so the house reads on any tab colour.
const tile = (bg, house, pad) => {
  const s = 64 + pad * 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${s} ${s}"><rect x="${-pad}" y="${-pad}" width="${s}" height="${s}" rx="${s * 0.22}" fill="${bg}"/>${markSvgInner(house)}</svg>`,
  );
};
const png = (svg, size) => sharp(svg, { density: 512 }).resize(size, size).png().toBuffer();

const icoPngs = await Promise.all([16, 32, 48].map((s) => png(tile(C.navy, C.white, 6), s)));
fs.writeFileSync(out('src/app/favicon.ico'), await pngToIco(icoPngs));
fs.writeFileSync(out('src/app/apple-icon.png'), await png(tile(C.navy, C.white, 14), 180));

// ---------- Open Graph image 1200 x 630 ----------
const ogW = 1200;
const ogH = 630;
const ogScale = 2.2;
const tag1 = textPath(fraunces, 'Wij kopen je verhuurde woning.', 96, 390, 60, -0.02);
const tag2 = textPath(fraunces, 'We buy your rented home.', 96, 462, 60, -0.02);
const sub = textPath(inter, 'De huurder blijft gewoon wonen  ·  The tenant simply stays', 96, 530, 28);
const url = textPath(interBold, 'huurbaken', 96, 585, 22, 0.08);
const og = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ogW} ${ogH}">
  <rect width="${ogW}" height="${ogH}" fill="${C.navy}"/>
  <g opacity="0.08" stroke="${C.amber}" stroke-width="2">
    <line x1="1200" y1="0" x2="760" y2="630"/><line x1="1200" y1="120" x2="840" y2="630"/><line x1="1200" y1="240" x2="920" y2="630"/>
  </g>
  <g transform="translate(96 96) scale(${ogScale})">${markSvgInner(C.white)}<path d="${word.d}" fill="${C.white}"/></g>
  <path d="${tag1.d}" fill="${C.white}"/>
  <path d="${tag2.d}" fill="${C.amber}"/>
  <path d="${sub.d}" fill="${C.white}" fill-opacity="0.8"/>
  <path d="${url.d}" fill="${C.white}" fill-opacity="0.5"/>
</svg>`);
await sharp(og).png().toFile(out('public/og-image.png'));

console.log(`brand built: lockup ${LOCKUP_W}x${LOCKUP_H}, wordmark bbox x ${word.bb.x1.toFixed(1)}–${word.bb.x2.toFixed(1)}`);
