import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Resvg } from '@resvg/resvg-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ShareCardPayload {
  kind?: 'article' | 'content';
  kicker: string;
  category: string;
  title: string;
  summary: string;
  metaLeft: string;
  metaRight: string;
  footerBrand?: string;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word.slice(0, maxCharsPerLine - 1) + '…');
        current = '';
      }
      if (lines.length === maxLines - 1) {
        // Put remaining words into final line with ellipsis if needed
        const remaining = [current, ...words.slice(i + 1)].filter(Boolean).join(' ');
        if (remaining.length > maxCharsPerLine) {
          lines.push(remaining.slice(0, maxCharsPerLine - 1).trimEnd() + '…');
        } else if (remaining) {
          lines.push(remaining);
        }
        return lines;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

let cachedLogoDataUri: string | null = null;
function getLogoDataUri(): string {
  if (cachedLogoDataUri !== null) return cachedLogoDataUri;
  const candidates = [
    path.join(__dirname, 'public', 'assets', 'aistudio', 'Luxury_Phoenix_Reset_Emblem_46546196.png'),
    path.join(process.cwd(), 'public', 'assets', 'aistudio', 'Luxury_Phoenix_Reset_Emblem_46546196.png'),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        const b64 = fs.readFileSync(p).toString('base64');
        cachedLogoDataUri = `data:image/png;base64,${b64}`;
        return cachedLogoDataUri;
      }
    } catch {
      // ignore
    }
  }
  cachedLogoDataUri = '';
  return '';
}

function getAvailableFontFiles(): string[] {
  const candidates = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',
    '/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf',
    '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
  ];
  return candidates.filter((p) => {
    try {
      return fs.existsSync(p);
    } catch {
      return false;
    }
  });
}

export function buildOgCardSvg(payload: ShareCardPayload): string {
  const logoUri = getLogoDataUri();
  const titleLines = wrapText(payload.title, 36, 3);
  const summaryLines = wrapText(payload.summary, 66, 3);

  const titleLineHeight = 56;
  const titleStartY = titleLines.length <= 2 ? 225 : 205;
  const dividerY = titleStartY + titleLines.length * titleLineHeight + 16;
  const summaryStartY = dividerY + 42;

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="76" y="${titleStartY + idx * titleLineHeight}" fill="#F7F2EA" font-family="DejaVu Serif, Liberation Serif, Noto Serif, Georgia, serif" font-size="46" font-weight="700">${escapeXml(line)}</text>`
    )
    .join('\n    ');

  const summarySvg = summaryLines
    .map(
      (line, idx) =>
        `<text x="76" y="${summaryStartY + idx * 34}" fill="#E9BBA7" font-family="Liberation Sans, Noto Sans, DejaVu Sans, sans-serif" font-size="24" font-weight="400">${escapeXml(line)}</text>`
    )
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="merlotBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2D151C"/>
      <stop offset="55%" stop-color="#542F3A"/>
      <stop offset="100%" stop-color="#3A1D26"/>
    </linearGradient>
    <radialGradient id="clayGlow" cx="0.88" cy="0.18" r="0.55">
      <stop offset="0%" stop-color="#C96B4B" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#C96B4B" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="logoClip">
      <circle cx="106" cy="96" r="30"/>
    </clipPath>
  </defs>

  <!-- Base Merlot Editorial Canvas -->
  <rect width="1200" height="630" fill="url(#merlotBg)"/>
  <rect width="1200" height="630" fill="url(#clayGlow)"/>

  <!-- Subtle Editorial Frame -->
  <rect x="28" y="28" width="1144" height="574" rx="22" fill="none" stroke="#D8B985" stroke-opacity="0.35" stroke-width="1.5"/>

  <!-- Left Burnt Clay Accent Strip -->
  <rect x="28" y="28" width="10" height="574" rx="5" fill="#C96B4B"/>

  <!-- Header: Emblem + Brand Kicker + Category Badge -->
  <circle cx="106" cy="96" r="32" fill="#3E212A" stroke="#D8B985" stroke-opacity="0.65" stroke-width="2"/>
  ${
    logoUri
      ? `<image href="${logoUri}" x="76" y="66" width="60" height="60" clip-path="url(#logoClip)" preserveAspectRatio="xMidYMid slice"/>`
      : `<text x="106" y="104" text-anchor="middle" fill="#D8B985" font-family="DejaVu Serif, serif" font-size="22" font-weight="700">TR</text>`
  }

  <text x="154" y="90" fill="#D8B985" font-family="Liberation Sans, Noto Sans, sans-serif" font-size="16" font-weight="700" letter-spacing="3.5">${escapeXml(payload.kicker.toUpperCase())}</text>
  <text x="154" y="114" fill="#F7F2EA" fill-opacity="0.85" font-family="Liberation Sans, Noto Sans, sans-serif" font-size="15" font-weight="400">A Space for Becoming · Your growth, in motion</text>

  <!-- Right Category Indicator -->
  <rect x="850" y="72" width="274" height="44" rx="22" fill="#C96B4B"/>
  <text x="987" y="100" text-anchor="middle" fill="#FFFFFF" font-family="Liberation Sans, Noto Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="1.5">${escapeXml(payload.category.toUpperCase())}</text>

  <!-- Article Title -->
  ${titleSvg}

  <!-- Muted Ochre Rule -->
  <rect x="76" y="${dividerY}" width="112" height="4" rx="2" fill="#D8B985"/>

  <!-- Article Summary -->
  ${summarySvg}

  <!-- Bottom Metadata Strip -->
  <line x1="76" y1="528" x2="1124" y2="528" stroke="#D8B985" stroke-opacity="0.28" stroke-width="1"/>
  <text x="76" y="564" fill="#F7F2EA" fill-opacity="0.92" font-family="Liberation Sans, Noto Sans, sans-serif" font-size="18" font-weight="700">${escapeXml(payload.metaLeft)}</text>
  <text x="1124" y="564" text-anchor="end" fill="#D8B985" font-family="Liberation Sans, Noto Sans, sans-serif" font-size="18" font-weight="700">${escapeXml(payload.metaRight)}</text>
</svg>`;
}

const pngCache = new Map<string, { buf: Buffer; createdAt: number }>();

export function renderOgCardPng(cacheKey: string, payload: ShareCardPayload): Buffer {
  const cached = pngCache.get(cacheKey);
  if (cached && Date.now() - cached.createdAt < 1000 * 60 * 30) {
    return cached.buf;
  }

  const svg = buildOgCardSvg(payload);
  const fontFiles = getAvailableFontFiles();

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: 1200,
    },
    font: {
      fontFiles,
      loadSystemFonts: true,
      defaultFontFamily: 'Liberation Sans',
    },
  });

  const pngData = resvg.render();
  const buf = pngData.asPng();
  if (pngCache.size > 100) {
    pngCache.clear();
  }
  pngCache.set(cacheKey, { buf, createdAt: Date.now() });
  return buf;
}
