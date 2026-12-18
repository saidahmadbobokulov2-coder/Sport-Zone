import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const faviconSvg = fs.readFileSync(path.join(ROOT_DIR, 'favicon.svg'), 'utf8');

function renderPng(svg, width, outName) {
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: width } });
  const png = resvg.render().asPng();
  fs.writeFileSync(path.join(ROOT_DIR, outName), png);
  console.log(`Generated ${outName} (${png.length} bytes)`);
}

renderPng(faviconSvg, 48, 'icon-48.png');
renderPng(faviconSvg, 192, 'icon-192.png');

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="ogGlow" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#070a0f" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="ogBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070a0f" />
      <stop offset="100%" stop-color="#0b151e" />
    </linearGradient>
    <linearGradient id="ogZ" x1="25" y1="13" x2="39" y2="35" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#34d399" />
      <stop offset="100%" stop-color="#059669" />
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#ogBg)" />
  <rect width="1200" height="630" fill="url(#ogGlow)" />
  <rect x="36" y="36" width="1128" height="558" rx="28" fill="none" stroke="#10b981" stroke-opacity="0.35" stroke-width="2" />

  <g transform="translate(534, 128) scale(2.75)">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0d171f" stroke="#34d399" stroke-opacity="0.7" stroke-width="1.6" />
    <path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff" />
    <path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#ogZ)" />
  </g>

  <text x="600" y="348" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="78" font-weight="900" letter-spacing="2">SPORT<tspan fill="#10b981">ZONE</tspan></text>
  <text x="600" y="410" text-anchor="middle" fill="#cbd5e1" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="26" font-weight="600">Jonli futbol natijalari • O'yinlar taqvimi • Turnir jadvallari</text>

  <rect x="435" y="468" width="330" height="52" rx="26" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-opacity="0.65" stroke-width="1.5" />
  <text x="600" y="502" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="1">SPORTZONE.UZ</text>
</svg>`;

renderPng(ogSvg, 1200, 'og-image.png');
