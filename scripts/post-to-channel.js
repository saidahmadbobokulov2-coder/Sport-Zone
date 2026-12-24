import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { getMatches, getMatchDetail, getNews, clearApiCache } from '../lib/sport-api.js';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const STATE_FILE = path.join(ROOT_DIR, '.channel-state.json');
const SITE_URL = 'https://sportzone.uz';
const CHANNEL_LINK = 'https://t.me/sportzone_futbol';

// Load local .env if present
try {
  const envPath = path.join(ROOT_DIR, '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (k && !(k in process.env)) process.env[k] = v;
    }
  }
} catch {}

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHANNEL_ID = process.env.TELEGRAM_CHANNEL_ID || '-1005721269092';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const DRY_RUN = process.argv.includes('--dry-run');
const DEFAULT_TG_LIVE_SOURCES = ['uzsport_tv', 'sport2_tv', 'ZORTV_KANAL', 'setanta_uzb'];

function getTelegramLiveSources() {
  const extra = String(process.env.TELEGRAM_LIVE_SOURCES || '')
    .split(',')
    .map((s) => s.trim().replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, ''))
    .filter(Boolean);
  return Array.from(new Set([...extra, ...DEFAULT_TG_LIVE_SOURCES]));
}

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      return {
        lastScheduleDate: parsed.lastScheduleDate || '',
        lastHourlySyncKey: parsed.lastHourlySyncKey || '',
        lastNewsBucketKey: parsed.lastNewsBucketKey || '',
        postedNewsIds: Array.isArray(parsed.postedNewsIds) ? parsed.postedNewsIds : [],
        postedNewsTitles: Array.isArray(parsed.postedNewsTitles) ? parsed.postedNewsTitles : [],
        postedMatchResults: Array.isArray(parsed.postedMatchResults) ? parsed.postedMatchResults : [],
        postedDailyResultsDates: Array.isArray(parsed.postedDailyResultsDates) ? parsed.postedDailyResultsDates : [],
        postedLineups: Array.isArray(parsed.postedLineups) ? parsed.postedLineups : [],
        postedSquads: Array.isArray(parsed.postedSquads) ? parsed.postedSquads : [],
        postedKickoffs: Array.isArray(parsed.postedKickoffs) ? parsed.postedKickoffs : [],
        postedGoalVideos: Array.isArray(parsed.postedGoalVideos) ? parsed.postedGoalVideos : [],
        postedVideoIds: Array.isArray(parsed.postedVideoIds) ? parsed.postedVideoIds : [],
        postedVideoTitles: Array.isArray(parsed.postedVideoTitles) ? parsed.postedVideoTitles : [],
        liveMatchSnapshots: parsed.liveMatchSnapshots && typeof parsed.liveMatchSnapshots === 'object' ? parsed.liveMatchSnapshots : {}
      };
    }
  } catch {}
  return {
    lastScheduleDate: '',
    lastHourlySyncKey: '',
    lastNewsBucketKey: '',
    postedNewsIds: [],
    postedNewsTitles: [],
    postedMatchResults: [],
    postedDailyResultsDates: [],
    postedLineups: [],
    postedSquads: [],
    postedKickoffs: [],
    postedGoalVideos: [],
    postedVideoIds: [],
    postedVideoTitles: [],
    liveMatchSnapshots: {}
  };
}

function saveState(state) {
  const snapEntries = Object.entries(state.liveMatchSnapshots || {})
    .sort((a, b) => (b[1]?.updatedAt || 0) - (a[1]?.updatedAt || 0))
    .slice(0, 40);
  const trimmed = {
    lastScheduleDate: state.lastScheduleDate,
    lastHourlySyncKey: state.lastHourlySyncKey,
    lastNewsBucketKey: state.lastNewsBucketKey,
    postedNewsIds: state.postedNewsIds.slice(-500),
    postedNewsTitles: state.postedNewsTitles.slice(-500),
    postedMatchResults: state.postedMatchResults.slice(-150),
    postedDailyResultsDates: (state.postedDailyResultsDates || []).slice(-30),
    postedLineups: state.postedLineups.slice(-150),
    postedSquads: state.postedSquads.slice(-150),
    postedKickoffs: state.postedKickoffs.slice(-150),
    postedGoalVideos: state.postedGoalVideos.slice(-150),
    postedVideoIds: state.postedVideoIds.slice(-150),
    postedVideoTitles: state.postedVideoTitles.slice(-150),
    liveMatchSnapshots: Object.fromEntries(snapEntries)
  };
  fs.writeFileSync(STATE_FILE, JSON.stringify(trimmed, null, 2) + '\n', 'utf8');
}

function decodeEntities(str) {
  return String(str || '')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/gi, '&');
}

function escHtml(str) {
  return decodeEntities(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escXml(str) {
  return decodeEntities(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getTashkentInfo() {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tashkent',
      hour: '2-digit',
      hour12: false
    }).format(now)
  );
  const minute = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tashkent',
      minute: '2-digit'
    }).format(now)
  );
  return { ymd, hour, minute };
}

function formatTashkentTime(iso) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date(iso));
}

async function tgCall(method, payload) {
  if (DRY_RUN) {
    console.log(`[DRY RUN] ${method}:`, JSON.stringify(payload).slice(0, 220));
    return { ok: true };
  }
  if (!BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN is missing');
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000)
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram ${method} failed: ${data.description || res.status}`);
  }
  return data;
}

async function tgSendPhotoBuffer(pngBuffer, caption) {
  if (DRY_RUN) {
    console.log(`[DRY RUN] sendPhotoBuffer (${pngBuffer.length} bytes):`, caption.slice(0, 120));
    return { ok: true };
  }
  if (!BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN is missing');
  const form = new FormData();
  form.append('chat_id', CHANNEL_ID);
  form.append('caption', caption);
  form.append('parse_mode', 'HTML');
  form.append('photo', new Blob([pngBuffer], { type: 'image/png' }), 'sportzone-news.png');

  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(45000)
  });
  const data = await res.json();
  if (!data.ok) {
    const err = new Error(`Telegram sendPhoto (buffer) failed: ${data.description || res.status}`);
    err.telegramRejected = res.status >= 400 && res.status < 500;
    throw err;
  }
  return data;
}

async function tgSendVideoBuffer(mp4Buffer, caption) {
  if (DRY_RUN) {
    console.log(`[DRY RUN] sendVideoBuffer (${mp4Buffer.length} bytes):`, caption.slice(0, 120));
    return { ok: true };
  }
  if (!BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN is missing');
  const form = new FormData();
  form.append('chat_id', CHANNEL_ID);
  form.append('caption', caption);
  form.append('parse_mode', 'HTML');
  form.append('supports_streaming', 'true');
  form.append('video', new Blob([mp4Buffer], { type: 'video/mp4' }), 'sportzone-video.mp4');

  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendVideo`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(45000)
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram sendVideo (buffer) failed: ${data.description || res.status}`);
  }
  return data;
}

function stripUnsupportedEmojis(str) {
  return String(str || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/\s{2,}/g, ' ').trim();
}

function wrapLines(text, maxChars = 34, maxLines = 3) {
  const words = decodeEntities(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + ' ' + w).length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) {
    const usedCount = lines.join(' ').split(/\s+/).filter(Boolean).length + cur.split(/\s+/).filter(Boolean).length;
    if (usedCount < words.length) {
      cur = cur.replace(/[.,;:!?-]*$/, '') + '...';
    }
    lines.push(cur);
  }
  return lines;
}

async function fetchImageAsDataUri(url) {
  if (!url || /default[-_]?team|default\.png|no[-_]?logo|placeholder|blank/i.test(String(url))) return '';
  const raw = String(url).trim();
  const candidates = [];
  if (/ichef\.bbci\.co\.uk/i.test(raw) && /\.webp(\?.*)?$/i.test(raw)) {
    candidates.push(raw.replace(/\.webp(\?.*)?$/i, '$1'));
  }
  candidates.push(raw);
  if (/ichef\.bbci\.co\.uk/i.test(raw) && /\/1024/i.test(raw)) {
    const cleanBbc = raw.replace(/\.webp(\?.*)?$/i, '$1');
    candidates.push(cleanBbc.replace(/\/1024/i, '/976'));
    candidates.push(cleanBbc.replace(/\/1024/i, '/640'));
  }
  for (const targetUrl of candidates) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(targetUrl, {
        headers: {
          Accept: 'image/jpeg,image/png;q=0.9,*/*;q=0.1',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        signal: controller.signal
      });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1500) continue;
      const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
      const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
      if (!isJpeg && !isPng) continue;
      const mime = isPng ? 'image/png' : 'image/jpeg';
      return `data:${mime};base64,${buf.toString('base64')}`;
    } catch {
      // try next fallback
    } finally {
      clearTimeout(timer);
    }
  }
  return '';
}

const NEWS_CATEGORY_BADGE = {
  breaking: 'TEZKOR XABAR',
  transfers: 'TRANSFERLAR',
  'match-reports': "O'YIN SHARHI",
  'champions-league': 'CHEMPIONLAR LIGASI',
  'premier-league': 'PREMIER LIGA',
  'la-liga': 'LA LIGA',
  international: 'XALQARO FUTBOL',
  uzbekistan: "O'ZBEKISTON FUTBOLI",
  animation: 'ANIMATSIYA'
};

async function buildBrandedNewsCard(art) {
  let Resvg;
  try {
    ({ Resvg } = await import('@resvg/resvg-js'));
  } catch {
    return null;
  }

  const imgDataUri = await fetchImageAsDataUri(art.image);
  if (!imgDataUri) return null;

  const badgeText = NEWS_CATEGORY_BADGE[art.category] || 'FUTBOL YANGILIGI';
  const badgeW = Math.max(180, badgeText.length * 13 + 48);
  const badgeX = 1152 - badgeW;

  const lines = wrapLines(stripUnsupportedEmojis(art.headline), 34, 3);
  const lineHeight = 58;
  const baseBottomY = 678;
  const startY = baseBottomY - (lines.length - 1) * lineHeight;
  const barTop = startY - 40;
  const barHeight = lines.length * lineHeight + 12;

  const tspans = lines
    .map((ln, idx) => `<tspan x="84" dy="${idx === 0 ? 0 : lineHeight}">${escXml(ln)}</tspan>`)
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
  <defs>
    <linearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#070a0f" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#070a0f" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bottomFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#070a0f" stop-opacity="0"/>
      <stop offset="38%" stop-color="#070a0f" stop-opacity="0.38"/>
      <stop offset="72%" stop-color="#070a0f" stop-opacity="0.86"/>
      <stop offset="100%" stop-color="#070a0f" stop-opacity="0.97"/>
    </linearGradient>
    <linearGradient id="brandZ" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="750" fill="#070a0f"/>
  <image href="${imgDataUri}" x="0" y="0" width="1200" height="750" preserveAspectRatio="xMidYMid slice"/>
  <rect width="1200" height="200" fill="url(#topFade)"/>
  <rect y="220" width="1200" height="530" fill="url(#bottomFade)"/>

  <!-- Top-left Brand Pill -->
  <rect x="48" y="40" width="218" height="54" rx="14" fill="#0b1118" fill-opacity="0.85" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5"/>
  <g transform="translate(59, 49) scale(0.75)">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0d171f" stroke="#34d399" stroke-opacity="0.65" stroke-width="1.8"/>
    <path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff"/>
    <path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#brandZ)"/>
  </g>
  <text x="108" y="75" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="0.4">SPORT<tspan fill="#10b981">ZONE</tspan></text>

  <!-- Top-right Category Pill -->
  <rect x="${badgeX}" y="42" width="${badgeW}" height="48" rx="24" fill="#10b981"/>
  <text x="${badgeX + badgeW / 2}" y="73" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="800" letter-spacing="0.8">${escXml(badgeText)}</text>

  <!-- Bottom Headline + Accent Bar -->
  <rect x="52" y="${barTop}" width="8" height="${barHeight}" rx="4" fill="#10b981"/>
  <text x="84" y="${startY}" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="44" font-weight="800">${tspans}</text>

  <!-- Bottom Footer Watermark -->
  <text x="84" y="720" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="1">SPORTZONE.UZ • JONLI NATIJALAR VA YANGILIKLAR</text>
</svg>`;

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 }
  });
  return resvg.render().asPng();
}

const LEAGUE_UZ_NAME = {
  'eng.1': 'Premyer Liga',
  'esp.1': 'La Liga',
  'ita.1': 'A Seriya',
  'ger.1': 'Bundesliga',
  'fra.1': 'Liga 1',
  'uefa.champions': 'Chempionlar Ligasi',
  'uefa.europa': 'Yevropa Ligasi',
  'uefa.europa.conf': 'Konferensiyalar Ligasi',
  'esp.copa_del_rey': 'Ispaniya Kubogi',
  'eng.league_cup': 'Angliya Liga Kubogi',
  'eng.fa': 'Angliya Kubogi',
  'ita.coppa_italia': 'Italiya Kubogi',
  'ger.dfb_pokal': 'Germaniya Kubogi',
  'fra.coupe_de_france': 'Fransiya Kubogi',
  'por.1': 'Primeira Liga',
  'ksa.1': 'Saudiya Pro Ligasi',
  'ksa.super_cup': 'Saudiya Superkubogi',
  'ksa.kings.cup': 'Saudiya Qirol Kubogi',
  'ita.super_cup': 'Italiya Superkubogi',
  'esp.super_cup': 'Ispaniya Superkubogi',
  'ger.super_cup': 'Germaniya Superkubogi',
  'fra.super_cup': 'Fransiya Superkubogi',
  'eng.charity': 'Angliya Superkubogi',
  'por.taca.portugal': 'Portugaliya Kubogi',
  'por.league_cup': 'Portugaliya Liga Kubogi',
  'por.super_cup': 'Portugaliya Superkubogi',
  'por.2': 'Liga Portugal 2',
  'uefa.super_cup': 'UEFA Superkubogi',
  'usa.1': 'MLS',
  'uefa.nations': 'UEFA Millatlar Ligasi',
  'fifa.world': 'Jahon Chempionati',
  'fifa.worldq.afc': 'JCh Saralash (Osiyo)',
  'fifa.worldq.uefa': 'JCh Saralash (Yevropa)',
  'fifa.worldq.conmebol': 'JCh Saralash (CONMEBOL)',
  'fifa.worldq.caf': 'JCh Saralash (Afrika)',
  'fifa.worldq.concacaf': 'JCh Saralash (CONCACAF)',
  'uefa.euro': 'Yevropa Chempionati',
  'conmebol.america': 'Amerika Kubogi',
  'afc.asian.cup': 'Osiyo Kubogi',
  'caf.nations': 'Afrika Kubogi',
  'concacaf.nations.league': 'CONCACAF Millatlar Ligasi',
  'concacaf.nations': 'CONCACAF Millatlar Ligasi',
  'fifa.friendly': "O'rtoqlik o'yini"
};

function leagueUz(league) {
  const rawName = String(league?.name || '').trim();
  const lower = rawName.toLowerCase();
  if (/super\s*cup|supercoppa|supercopa|superta/i.test(lower)) {
    if (/saudi/i.test(lower)) return 'Saudiya Superkubogi';
    if (/ital/i.test(lower)) return 'Italiya Superkubogi';
    if (/span|espa/i.test(lower)) return 'Ispaniya Superkubogi';
    if (/germ|dfl/i.test(lower)) return 'Germaniya Superkubogi';
    if (/fran|troph/i.test(lower)) return 'Fransiya Superkubogi';
    if (/portug/i.test(lower)) return 'Portugaliya Superkubogi';
    if (/uefa/i.test(lower)) return 'UEFA Superkubogi';
  }
  if (/king'?s\s*cup|king cup/i.test(lower) && /saudi|ksa/i.test(String(league?.slug || '') + ' ' + lower)) {
    return 'Saudiya Qirol Kubogi';
  }
  if (/community\s*shield/i.test(lower)) return 'Angliya Superkubogi';
  if (/ta[çc]a de portugal/i.test(lower)) return 'Portugaliya Kubogi';
  if (/ta[çc]a da liga/i.test(lower)) return 'Portugaliya Liga Kubogi';
  return LEAGUE_UZ_NAME[league?.slug] || rawName || league?.shortName || 'Futbol';
}

function formatScorerDisplayName(rawName, compact = false) {
  const clean = decodeEntities(rawName || '').trim();
  if (!clean) return '';
  if (!compact) return clean;
  if (clean.length <= 16) return clean;
  const parts = clean.split(/\s+/);
  if (parts.length > 1 && parts[0].length > 1) {
    return `${parts[0][0]}. ${parts.slice(1).join(' ')}`.slice(0, 20);
  }
  return clean.slice(0, 20);
}

function groupGoalTexts(goals, { compact = false } = {}) {
  const byPlayer = new Map();
  for (const g of goals) {
    const rawName = decodeEntities(g.player || '').trim();
    if (!rawName) continue;
    const displayName = formatScorerDisplayName(rawName, compact);
    const suffix = g.isPenalty ? ' (p)' : g.isOwnGoal ? ' (avtogol)' : '';
    const timeStr = `${g.clock || ''}${suffix}`.trim();
    if (!byPlayer.has(displayName)) byPlayer.set(displayName, []);
    if (timeStr) byPlayer.get(displayName).push(timeStr);
  }
  const out = [];
  for (const [player, times] of byPlayer.entries()) {
    out.push(times.length ? `${player} (${times.join(', ')})` : player);
  }
  return out;
}

function formatTashkentDateShort(iso) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit'
  }).format(new Date(iso)).replace('/', '.');
}

function getTashkentYmd(iso) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(iso));
}

function renderCardTeamLogo(uri, x, y, size) {
  if (uri) {
    return `<image href="${uri}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  const scale = (size / 48).toFixed(3);
  return `<g transform="translate(${x}, ${y}) scale(${scale})">
    <rect x="3" y="3" width="42" height="42" rx="12" fill="#111d27" stroke="#10b981" stroke-opacity="0.45" stroke-width="2"/>
    <path d="M24 10 12 14.8v8.4c0 7.4 5.1 13.1 12 14.8 6.9-1.7 12-7.4 12-14.8v-8.4L24 10Z" fill="#0d221c" stroke="#34d399" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="24" cy="23.5" r="4.5" fill="none" stroke="#34d399" stroke-width="2"/>
  </g>`;
}

async function buildScheduleCard(upcoming, ymd) {
  let Resvg;
  try {
    ({ Resvg } = await import('@resvg/resvg-js'));
  } catch {
    return null;
  }

  const list = upcoming.slice(0, 14);
  const logoUris = await Promise.all(
    list.flatMap((m) => [fetchImageAsDataUri(m.homeTeam.logo), fetchImageAsDataUri(m.awayTeam.logo)])
  );

  const rowH = 82;
  const headerH = 175;
  const footerH = 72;
  const totalH = headerH + list.length * rowH + footerH;

  const rowsSvg = list
    .map((m, idx) => {
      const y = headerH + idx * rowH;
      const homeUri = logoUris[idx * 2];
      const awayUri = logoUris[idx * 2 + 1];
      const isToday = getTashkentYmd(m.date) === ymd;
      const timeText = m.status?.isLive
        ? 'JONLI'
        : isToday
          ? formatTashkentTime(m.date)
          : `${formatTashkentDateShort(m.date)} ${formatTashkentTime(m.date)}`;
      const timeFill = m.status?.isLive ? '#ef4444' : isToday ? '#10b981' : '#38bdf8';
      const timeFontSize = isToday ? 19 : 16;
      const lgLabel = leagueUz(m.league);

      const homeName = escXml((m.homeTeam.shortName || m.homeTeam.name || '').slice(0, 17));
      const awayName = escXml((m.awayTeam.shortName || m.awayTeam.name || '').slice(0, 17));

      return `
  <rect x="48" y="${y}" width="1104" height="68" rx="14" fill="#0f1722" fill-opacity="0.92" stroke="#1e293b" stroke-width="1.2"/>
  <text x="72" y="${y + 40}" fill="#64748b" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="14" font-weight="700">${escXml(lgLabel.slice(0, 14))}</text>
  ${renderCardTeamLogo(homeUri, 220, y + 13, 42)}
  <text x="274" y="${y + 42}" fill="#f8fafc" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="700">${homeName}</text>
  <rect x="530" y="${y + 16}" width="140" height="36" rx="10" fill="${timeFill}" fill-opacity="0.18" stroke="${timeFill}" stroke-opacity="0.6" stroke-width="1.2"/>
  <text x="600" y="${y + 40}" text-anchor="middle" fill="${timeFill}" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="${timeFontSize}" font-weight="800">${escXml(timeText)}</text>
  <text x="926" y="${y + 42}" text-anchor="end" fill="#f8fafc" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="700">${awayName}</text>
  ${renderCardTeamLogo(awayUri, 940, y + 13, 42)}`;
    })
    .join('\n');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${totalH}" viewBox="0 0 1200 ${totalH}">
  <defs>
    <radialGradient id="glowTop" cx="50%" cy="0%" r="75%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#070a0f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brandZ" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="${totalH}" fill="#070a0f"/>
  <rect width="1200" height="${totalH}" fill="url(#glowTop)"/>

  <!-- Top-left Brand Pill -->
  <rect x="48" y="34" width="218" height="54" rx="14" fill="#0b1118" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5"/>
  <g transform="translate(59, 43) scale(0.75)">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0d171f" stroke="#34d399" stroke-opacity="0.65" stroke-width="1.8"/>
    <path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff"/>
    <path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#brandZ)"/>
  </g>
  <text x="108" y="69" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800">SPORT<tspan fill="#10b981">ZONE</tspan></text>

  <!-- Top-right Date Pill -->
  <rect x="890" y="36" width="262" height="48" rx="24" fill="#10b981"/>
  <text x="1021" y="67" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="800">BUGUNGI O'YINLAR</text>

  <text x="48" y="132" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="34" font-weight="800">Kun taqvimi • ${escXml(ymd)}</text>
  <text x="48" y="158" fill="#94a3b8" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="16" font-weight="600">Barcha uchrashuvlar Toshkent vaqti (UZT +5) bilan ko'rsatilgan</text>

  ${rowsSvg}

  <text x="600" y="${totalH - 26}" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="1">SPORTZONE.UZ • JONLI NATIJALAR VA JADVALLAR</text>
</svg>`;

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  return resvg.render().asPng();
}

async function buildMatchResultCard(match, homeGoals, awayGoals, statusLabel = "O'YIN YAKUNLANDI", accentColor = '#10b981') {
  let Resvg;
  try {
    ({ Resvg } = await import('@resvg/resvg-js'));
  } catch {
    return null;
  }

  const [homeLogo, awayLogo] = await Promise.all([
    fetchImageAsDataUri(match.homeTeam.logo),
    fetchImageAsDataUri(match.awayTeam.logo)
  ]);

  const badgeText = leagueUz(match.league).toUpperCase();
  const badgeW = Math.max(190, badgeText.length * 13 + 48);
  const badgeX = 1152 - badgeW;

  const hs = match.homeTeam.score ?? 0;
  const as = match.awayTeam.score ?? 0;
  const homeName = escXml((match.homeTeam.shortName || match.homeTeam.name || '').slice(0, 20));
  const awayName = escXml((match.awayTeam.shortName || match.awayTeam.name || '').slice(0, 20));

  const homeGoalLines = homeGoals.slice(0, 6).map(
    (g, i) => `<text x="275" y="${524 + i * 28}" text-anchor="middle" fill="#cbd5e1" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18.5" font-weight="600">${escXml(g)}</text>`
  ).join('\n');
  const awayGoalLines = awayGoals.slice(0, 6).map(
    (g, i) => `<text x="925" y="${524 + i * 28}" text-anchor="middle" fill="#cbd5e1" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18.5" font-weight="600">${escXml(g)}</text>`
  ).join('\n');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
  <defs>
    <radialGradient id="centerGlow" cx="50%" cy="44%" r="58%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#070a0f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brandZ" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="750" fill="#070a0f"/>
  <rect width="1200" height="750" fill="url(#centerGlow)"/>
  <rect x="36" y="130" width="1128" height="540" rx="28" fill="#0c131d" fill-opacity="0.88" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Top-left Brand Pill -->
  <rect x="48" y="40" width="218" height="54" rx="14" fill="#0b1118" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5"/>
  <g transform="translate(59, 49) scale(0.75)">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0d171f" stroke="#34d399" stroke-opacity="0.65" stroke-width="1.8"/>
    <path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff"/>
    <path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#brandZ)"/>
  </g>
  <text x="108" y="75" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800">SPORT<tspan fill="#10b981">ZONE</tspan></text>

  <!-- Top-right League Pill -->
  <rect x="${badgeX}" y="42" width="${badgeW}" height="48" rx="24" fill="#10b981"/>
  <text x="${badgeX + badgeW / 2}" y="73" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="800">${escXml(badgeText)}</text>

  <!-- Status Pill -->
  <rect x="440" y="162" width="320" height="38" rx="19" fill="${accentColor}" fill-opacity="0.16" stroke="${accentColor}" stroke-opacity="0.55" stroke-width="1.2"/>
  <text x="600" y="187" text-anchor="middle" fill="${accentColor}" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="16" font-weight="800" letter-spacing="1">${escXml(statusLabel)}</text>

  <!-- Home Team -->
  ${renderCardTeamLogo(homeLogo, 190, 218, 170)}
  <text x="275" y="445" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="32" font-weight="800">${homeName}</text>

  <!-- Score Box -->
  <rect x="462" y="248" width="276" height="126" rx="24" fill="#070a0f" stroke="#10b981" stroke-opacity="0.45" stroke-width="2"/>
  <text x="600" y="338" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="84" font-weight="800">${hs} : ${as}</text>

  <!-- Away Team -->
  ${renderCardTeamLogo(awayLogo, 840, 218, 170)}
  <text x="925" y="445" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="32" font-weight="800">${awayName}</text>

  <!-- Divider & Scorers -->
  <line x1="110" y1="490" x2="1090" y2="490" stroke="#1e293b" stroke-width="1.5"/>
  ${homeGoalLines}
  ${awayGoalLines}

  <text x="600" y="716" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="1">SPORTZONE.UZ • JONLI NATIJALAR VA JADVALLAR</text>
</svg>`;

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  return resvg.render().asPng();
}

const BIG_CLUB_RE = /\b(real madrid|barcelona|atletico|athletic|man city|manchester city|arsenal|liverpool|liverpul|manchester united|man utd|chelsea|tottenham|everton|newcastle|aston villa|bayern|dortmund|leverkusen|psg|paris|inter|milan|juventus|napoli|roma|lazio|al hilal|al-hilal|al nassr|al-nassr|al ahli|al-ahli|al ittihad|al-ittihad|inter miami|ajax|porto|benfica|sporting cp|sporting lisbon|uzbekistan|o'zbekiston)\b/i;

function matchPriorityScore(m) {
  const names = `${m.homeTeam?.name || ''} ${m.homeTeam?.shortName || ''} ${m.awayTeam?.name || ''} ${m.awayTeam?.shortName || ''}`;
  let score = 0;
  if (BIG_CLUB_RE.test(names)) score += 25;
  const slug = m.league?.slug || '';
  if (slug === 'uefa.champions' || slug === 'eng.1' || slug === 'esp.1') score += 10;
  else if (['uefa.nations', 'fifa.world', 'uefa.euro', 'conmebol.america', 'afc.asian.cup', 'caf.nations', 'fifa.worldq.afc', 'fifa.worldq.uefa'].includes(slug)) score += 9;
  else if (['esp.copa_del_rey', 'eng.league_cup', 'eng.fa', 'ita.1', 'ger.1', 'fra.1', 'uefa.europa', 'fifa.worldq.conmebol', 'fifa.worldq.caf', 'concacaf.nations.league'].includes(slug)) score += 7;
  else if (['uefa.europa.conf', 'ita.coppa_italia', 'ger.dfb_pokal', 'fra.coupe_de_france', 'fifa.friendly', 'ksa.super_cup', 'ita.super_cup', 'esp.super_cup', 'ger.super_cup', 'fra.super_cup', 'eng.charity', 'ksa.kings.cup', 'por.taca.portugal', 'por.league_cup', 'por.super_cup', 'uefa.super_cup'].includes(slug)) score += 8;
  else if (slug === 'ksa.1') score += 2;
  return score;
}

async function postScheduleIfDue(state, tashkent) {
  const scheduleKey = `${tashkent.ymd}-v7`;
  if (state.lastScheduleDate === scheduleKey) return false;
  if (tashkent.hour < 4) return false;

  const [todayRes, upcomingRes] = await Promise.all([
    getMatches({ league: 'all', range: 'today', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'upcoming', tz: 'Asia/Tashkent' })
  ]);

  const sortMatches = (arr) =>
    arr.slice().sort((a, b) => {
      const diff = matchPriorityScore(b) - matchPriorityScore(a);
      if (diff !== 0) return diff;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

  const INTL_SCHEDULE_SLUGS = new Set([
    'uefa.nations', 'fifa.world', 'fifa.worldq.afc', 'fifa.worldq.uefa',
    'fifa.worldq.conmebol', 'fifa.worldq.caf', 'fifa.worldq.concacaf',
    'uefa.euro', 'conmebol.america', 'afc.asian.cup', 'caf.nations',
    'concacaf.nations.league', 'concacaf.nations', 'fifa.friendly'
  ]);

  const todayAll = sortMatches(
    (todayRes.matches || []).filter((m) => m.status?.isScheduled || m.status?.isLive)
  );
  const todayPick = todayAll.slice(0, 12);
  const usedIds = new Set(todayPick.map((m) => m.id));

  const todayMs = Date.parse(`${tashkent.ymd}T00:00:00+05:00`);
  const nextTop = todayPick.length >= 4
    ? []
    : sortMatches(
        (upcomingRes.matches || []).filter((m) => {
          if (!m.status?.isScheduled && !m.status?.isLive) return false;
          if (!TOP_RESULT_LEAGUES.has(m.league?.slug) || usedIds.has(m.id)) return false;
          if (INTL_SCHEDULE_SLUGS.has(m.league?.slug)) return false;
          const mMs = new Date(m.date).getTime();
          const diffDays = (mMs - todayMs) / (24 * 3600 * 1000);
          return diffDays >= 0 && diffDays <= 3.5;
        })
      ).slice(0, Math.max(0, 10 - todayPick.length));

  const combined = [...todayPick, ...nextTop];
  if (!combined.length) {
    state.lastScheduleDate = scheduleKey;
    return false;
  }

  const formatLine = (m) => {
    const isToday = getTashkentYmd(m.date) === tashkent.ymd;
    const when = m.status?.isLive
      ? '🔴 JONLI'
      : isToday
        ? `🕒 ${formatTashkentTime(m.date)}`
        : `📆 ${formatTashkentDateShort(m.date)} • ${formatTashkentTime(m.date)}`;
    return `• <b>${escHtml(m.homeTeam.shortName)} — ${escHtml(m.awayTeam.shortName)}</b> | ${escHtml(when)} <i>(${escHtml(leagueUz(m.league))})</i>`;
  };

  function buildCaption(maxToday, maxNext) {
    const sections = [];
    if (todayPick.length) {
      sections.push(`📅 <b>BUGUNGI ASOSIY O'YINLAR (${tashkent.ymd})</b>`, ...todayPick.slice(0, maxToday).map(formatLine));
      if (todayAll.length > maxToday) {
        sections.push(`<i>...va yana ${todayAll.length - maxToday} ta o'yin saytda</i>`);
      }
    }
    if (nextTop.length && maxNext > 0) {
      if (sections.length) sections.push('');
      sections.push(`🔥 <b>YAQINLASHAYOTGAN TOP O'YINLAR</b>`, ...nextTop.slice(0, maxNext).map(formatLine));
    }
    return [
      ...sections,
      '',
      `<i>Toshkent vaqti (UZT +5)</i>`,
      `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
    ].join('\n');
  }

  let text = buildCaption(8, 3);
  if (text.length > 980) text = buildCaption(6, 2);
  if (text.length > 980) text = buildCaption(5, 0);

  let sent = false;
  try {
    const png = await buildScheduleCard(combined, tashkent.ymd);
    if (png) {
      await tgSendPhotoBuffer(png, text);
      sent = true;
    }
  } catch {
    sent = false;
  }

  if (!sent) {
    await tgCall('sendMessage', {
      chat_id: CHANNEL_ID,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true
    });
  }

  state.lastScheduleDate = scheduleKey;
  return true;
}

const NEWS_CATEGORY_ICON = {
  breaking: '⚡️',
  transfers: '🔄',
  'match-reports': '⚽️',
  'champions-league': '🏆',
  'premier-league': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'la-liga': '🇪🇸',
  international: '🌍',
  uzbekistan: '🇺🇿'
};

const NOISE_NEWS_RE = /\b(podcast|quiz|how to watch|tv channel|live stream|betting|odds|best bets|fantasy|power rankings|prediction|predictions|mailbag|brackets)\b/i;
const UZBEK_TOPIC_RE = /\b(uzbekistan|o'zbekiston|ozbekiston|o'zbek|ozbek|khusanov|husanov|xusanov|shomurodov|fayzullaev|fayzullayev|urunov|o'runov|masharipov|pakhtakor|paxtakor|nasaf|navbahor|neftchi|bunyodkor|okmk|agmk|andijon|superliga|pro liga|terma jamoa|ufa|o'fa|pfl|kapadze|cannavaro|aliqulov|yusupov)\b/i;
const TOP_CLUB_OR_TOPIC_RE = /\b(real madrid|barcelona|barselona|man city|manchester city|arsenal|liverpool|liverpul|manchester united|man utd|chelsea|chelsi|bayern|bavariya|psg|parij|inter|milan|juventus|yuventus|atletico|atletiko|al-nassr|inter miami|messi|ronaldo|mbappe|yamal|haaland|holand|bellingham|vinicius|khusanov|xusanov|shomurodov|fayzullaev|uzbekistan|o'zbekiston|transfer|rasman|shartnoma|chempionlar ligasi|champions league)\b/i;

function cyrillicToUzLatin(str) {
  if (!/[а-яёўқғҳ]/i.test(String(str || ''))) return String(str || '');
  const map = {
    А: 'A', а: 'a', Б: 'B', б: 'b', В: 'V', в: 'v', Г: 'G', г: 'g',
    Д: 'D', д: 'd', Е: 'E', е: 'e', Ё: 'Yo', ё: 'yo', Ж: 'J', ж: 'j',
    З: 'Z', з: 'z', И: 'I', и: 'i', Й: 'Y', й: 'y', К: 'K', к: 'k',
    Л: 'L', л: 'l', М: 'M', м: 'm', Н: 'N', н: 'n', О: 'O', о: 'o',
    П: 'P', п: 'p', Р: 'R', р: 'r', С: 'S', с: 's', Т: 'T', т: 't',
    У: 'U', у: 'u', Ф: 'F', ф: 'f', Х: 'X', х: 'x', Ц: 'Ts', ц: 'ts',
    Ч: 'Ch', ч: 'ch', Ш: 'Sh', ш: 'sh', Ъ: "'", ъ: "'", Ы: 'I', ы: 'i',
    Ь: '', ь: '', Э: 'E', э: 'e', Ю: 'Yu', ю: 'yu', Я: 'Ya', я: 'ya',
    Ў: "O'", ў: "o'", Қ: 'Q', қ: 'q', Ғ: "G'", ғ: "g'", Ҳ: 'H', ҳ: 'h'
  };
  return String(str).replace(/[А-Яа-яЁёЎўҚқҒғҲҳЪъЬь]/g, (ch) => (ch in map ? map[ch] : ch));
}

async function fetchUzbekistanChannelNews() {
  const channels = [
    { handle: 'UZBEKISTANFA', source: 'UFA', prefix: 'ufa', strictFilter: false },
    { handle: 'pfl_uz', source: 'PFL', prefix: 'pfl', strictFilter: false },
    { handle: 'championatasia', source: 'Championat.asia', prefix: 'ca', strictFilter: true },
    { handle: 'tribuna_uz', source: 'Tribuna.uz', prefix: 'tr', strictFilter: true }
  ];
  const out = [];
  const nowMs = Date.now();
  for (const ch of channels) {
    try {
      const res = await fetch(`https://t.me/s/${ch.handle}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
        signal: AbortSignal.timeout(8000)
      });
      if (!res.ok) continue;
      const html = await res.text();
      const blocks = html.split('<div class="tgme_widget_message_wrap');
      const items = [];
      for (const blk of blocks.slice(-20)) {
        const postIdMatch = blk.match(/data-post="([^"]+)"/);
        const timeMatch = blk.match(/<time[^>]+datetime="([^"]+)"/);
        const photoMatch =
          blk.match(/tgme_widget_message_photo_wrap[^>]*style="[^"]*background-image:url\('([^']+)'\)/i) ||
          blk.match(/tgme_widget_message_video_thumb[^>]*style="[^"]*background-image:url\('([^']+)'\)/i) ||
          blk.match(/link_preview_image[^>]*style="[^"]*background-image:url\('([^']+)'\)/i);
        const textMatch = blk.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
        if (!postIdMatch || !photoMatch || !textMatch) continue;
        const postMs = timeMatch ? new Date(timeMatch[1]).getTime() : 0;
        if (postMs && nowMs - postMs > 72 * 3600 * 1000) continue;

        const rawLines = decodeEntities(textMatch[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' '))
          .split(/\r?\n/)
          .map((ln) => ln.replace(/\s+/g, ' ').trim())
          .filter((ln) => {
            if (!ln || ln.length < 4) return false;
            if (/https?:\/\/|t\.me\/|@[a-z0-9_]{3,}|obuna\s*bo['’]?ling|kanalimiz|▶️|📲/i.test(ln)) return false;
            return true;
          });
        if (!rawLines.length) continue;

        const latinLines = rawLines.map((ln) => cyrillicToUzLatin(ln));
        const fullText = latinLines.join(' ').trim();
        if (fullText.length < 25) continue;
        if (ch.strictFilter && !UZBEK_TOPIC_RE.test(fullText)) continue;

        let headline = latinLines[0].replace(/^[^\w"']+|[\s.,;:!?-]+$/g, '').trim();
        let description = latinLines.slice(1).join(' ').trim();
        if (headline.length > 95) {
          const splitIdx = headline.indexOf('. ');
          if (splitIdx >= 22 && splitIdx <= 90) {
            description = `${headline.slice(splitIdx + 2)} ${description}`.trim();
            headline = headline.slice(0, splitIdx).trim();
          } else {
            description = fullText;
            headline = headline.slice(0, 88).replace(/\s+\S*$/, '') + '...';
          }
        }
        if (headline.length < 12) continue;

        items.push({
          id: `${ch.prefix}_${postIdMatch[1]}`,
          headline,
          description: description.slice(0, 420),
          image: photoMatch[1],
          category: 'uzbekistan',
          published: timeMatch ? timeMatch[1] : new Date().toISOString(),
          source: ch.source,
          alreadyUz: true,
          url: `https://t.me/${postIdMatch[1]}`
        });
      }
      out.push(...items.reverse());
    } catch {}
  }
  return out;
}

function scoreUsefulNews(art) {
  const hay = `${art.headline || ''} ${art.description || ''}`;
  if (NOISE_NEWS_RE.test(hay)) return -100;
  let score = 0;
  if (art.category === 'uzbekistan' || UZBEK_TOPIC_RE.test(hay)) score += 10;
  if (art.category === 'transfers') score += 5;
  if (art.category === 'champions-league') score += 4;
  if (art.category === 'premier-league' || art.category === 'la-liga') score += 3;
  if (art.category === 'match-reports') score += 3;
  if (TOP_CLUB_OR_TOPIC_RE.test(hay)) score += 6;
  return score;
}

async function callAiJson(prompt) {
  if (GEMINI_API_KEY) {
    for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.3 }
            }),
            signal: AbortSignal.timeout(15000)
          }
        );
        if (res.ok) {
          const data = await res.json();
          const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '')
            .replace(/^```json\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();
          if (raw) return JSON.parse(raw);
        }
      } catch {}
    }
  }

  if (OPENAI_API_KEY) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.3,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }]
        }),
        signal: AbortSignal.timeout(15000)
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content || '';
        if (raw) return JSON.parse(raw);
      }
    } catch {}
  }

  return null;
}

async function curateNewsWithAI(rawArt) {
  if (!GEMINI_API_KEY && !OPENAI_API_KEY) return null;
  const prompt = [
    "Siz O'zbekistondagi mashhur SPORTZONE futbol Telegram kanali muharririsiz.",
    'Quyidagi futbol yangiligini tekshiring va faqat JSON qaytaring:',
    '{"keep": true/false, "headline": "qisqa, qiziqarli o\'zbekcha sarlavha (maks 85 belgi)", "description": "1-2 jumlali tabiiy, chiroyli o\'zbekcha matn (maks 300 belgi)"}',
    "Qoidalar:",
    "- Agar xabar zerikarli, ahamiyatsiz, podkast/reyting/reklama/mish-mishsiz bo'lsa keep: false qiling.",
    "- Sarlavha ham, tavsif ham 100% sof o'zbek tilida (lotin yozuvida) bo'lsin — inglizcha fe'l yoki jumla aslo qoldirmang!",
    "- So'zma-so'z g'alati tarjima qilmang, haqiqiy o'zbek futbol kanallari uslubida yozing (masalan: \"Real Madrid\", \"Barselona\", \"MYu\", Chempionlar Ligasi).",
    '',
    `Sarlavha: ${rawArt.headline}`,
    `Tavsif: ${rawArt.description || ''}`
  ].join('\n');

  const parsed = await callAiJson(prompt);
  if (!parsed || typeof parsed.keep !== 'boolean') return null;
  return parsed;
}

async function rewriteVideoTitleWithAI(title, channelName) {
  if (!GEMINI_API_KEY && !OPENAI_API_KEY) return null;
  const prompt = [
    `Quyidagi "${channelName}" futbol animatsiya videosining nomini o'zbek tiliga tabiiy, qiziqarli qilib tarjima qiling.`,
    'Faqat JSON qaytaring: {"title": "..."}',
    "So'zma-so'z g'alati tarjima qilmang, qisqa va tushunarli bo'lsin.",
    `Original: ${title}`
  ].join('\n');
  const parsed = await callAiJson(prompt);
  return parsed?.title ? String(parsed.title).trim() : null;
}

function isNearDuplicateTitle(candidateKey, existingKeys) {
  if (!candidateKey) return false;
  if (existingKeys.includes(candidateKey)) return true;
  const stopRe = /^(bilan|uchun|haqida|keyin|oldin|yangi|futbol|rasman|xabar|qarshi|boldi|qildi|etdi|chempionlar|ligasi|premer|laliga|yangiliklar|shartnoma|oyin|oyini|will|that|this|with|from|after|about|over|into|have|says|said)$/;
  const wordsOf = (s) =>
    String(s || '')
      .split(/\s+/)
      .map((w) => w.replace(/['‘’`ʻ]/g, ''))
      .filter((w) => w.length >= 4 && !stopRe.test(w));
  const wordsA = wordsOf(candidateKey);
  if (wordsA.length < 3) return false;
  const setA = new Set(wordsA);
  for (const prevKey of existingKeys.slice(-80)) {
    const wordsB = wordsOf(prevKey);
    if (wordsB.length < 3) continue;
    let overlap = 0;
    for (const w of wordsB) {
      if (setA.has(w)) overlap++;
    }
    const minLen = Math.min(setA.size, wordsB.length);
    if (overlap >= 3 && overlap / minLen >= 0.6) return true;
  }
  return false;
}

async function postLatestNews(state) {
  const [globalRes, uzNews] = await Promise.all([
    getNews({ lang: 'en', limit: 120, sortBy: 'latest' }),
    fetchUzbekistanChannelNews()
  ]);
  const nowMs = Date.now();
  const combinedRaw = [...(uzNews || []), ...((globalRes && globalRes.articles) || [])]
    .map((a) => {
      const hay = `${a.headline || ''} ${a.description || ''}`;
      if (a.category !== 'uzbekistan' && UZBEK_TOPIC_RE.test(hay)) {
        return { ...a, category: 'uzbekistan' };
      }
      return a;
    });

  const candidates = combinedRaw
    .filter((a) => {
      if (!a.image) return false;
      if (state.postedNewsIds.includes(a.id)) return false;
      const titleKey = normalizeVideoKey(a.headline);
      if (isNearDuplicateTitle(titleKey, state.postedNewsTitles)) return false;
      return true;
    })
    .map((a) => {
      const ageHrs = Math.max(0, (nowMs - new Date(a.published).getTime()) / 3600000);
      const recencyBoost = ageHrs <= 3 ? 6 : ageHrs <= 8 ? 3 : 0;
      const baseScore = scoreUsefulNews(a);
      return { art: a, baseScore, rank: baseScore + recencyBoost };
    })
    .filter((x) => x.baseScore >= 0)
    .sort((a, b) => b.rank - a.rank);

  const ranked = candidates.map((x) => x.art);
  const uzItems = ranked.filter((a) => a.category === 'uzbekistan').slice(0, 2);
  const globalItems = ranked.filter((a) => a.category !== 'uzbekistan').slice(0, uzItems.length ? 1 : 2);
  const fresh = [...uzItems, ...globalItems];
  let count = 0;

  for (const rawArt of fresh) {
    const rawTitleKey = normalizeVideoKey(rawArt.headline);
    if (isNearDuplicateTitle(rawTitleKey, state.postedNewsTitles)) {
      state.postedNewsIds.push(rawArt.id);
      continue;
    }

    let uzHeadline = '';
    let uzDescRaw = '';
    if (rawArt.alreadyUz) {
      if (rawArt.category === 'uzbekistan') {
        const aiUz = await curateNewsWithAI(rawArt).catch(() => null);
        uzHeadline = (aiUz && aiUz.keep !== false && aiUz.headline) ? aiUz.headline : rawArt.headline;
        uzDescRaw = (aiUz && aiUz.keep !== false && aiUz.description) ? aiUz.description : rawArt.description;
      } else {
        const aiUz = await curateNewsWithAI(rawArt);
        if (aiUz && aiUz.keep === false) {
          state.postedNewsIds.push(rawArt.id);
          if (rawTitleKey) state.postedNewsTitles.push(rawTitleKey);
          continue;
        }
        uzHeadline = (aiUz && aiUz.headline) ? aiUz.headline : rawArt.headline;
        uzDescRaw = (aiUz && aiUz.description) ? aiUz.description : rawArt.description;
      }
    } else {
      const aiResult = await curateNewsWithAI(rawArt);
      if (aiResult && aiResult.keep === false) {
        state.postedNewsIds.push(rawArt.id);
        if (rawTitleKey) state.postedNewsTitles.push(rawTitleKey);
        continue;
      }
      uzHeadline = aiResult?.headline || '';
      uzDescRaw = aiResult?.description || '';
      if (!uzHeadline || looksEnglish(uzHeadline) || uzHeadline.toLowerCase().trim() === rawArt.headline.toLowerCase().trim()) {
        uzHeadline = await translateTextUz(rawArt.headline);
      }
      if (rawArt.description && (!uzDescRaw || looksEnglish(uzDescRaw) || uzDescRaw.toLowerCase().trim() === rawArt.description.toLowerCase().trim())) {
        uzDescRaw = await translateTextUz(rawArt.description);
      }
      if (looksEnglish(uzHeadline)) {
        uzHeadline = await translateTextUz(uzHeadline);
      }
      if (uzDescRaw && looksEnglish(uzDescRaw)) {
        uzDescRaw = await translateTextUz(uzDescRaw);
      }
      if (
        !uzHeadline ||
        looksEnglish(uzHeadline) ||
        uzHeadline.toLowerCase().trim() === rawArt.headline.toLowerCase().trim() ||
        (!hasUzbekMarkers(uzHeadline) && !hasUzbekMarkers(uzDescRaw))
      ) {
        continue;
      }
      if (uzDescRaw && (looksEnglish(uzDescRaw) || (rawArt.description && uzDescRaw.toLowerCase().trim() === rawArt.description.toLowerCase().trim()))) {
        uzDescRaw = '';
      }
    }

    const uzTitleKey = normalizeVideoKey(uzHeadline);
    if (isNearDuplicateTitle(uzTitleKey, state.postedNewsTitles)) {
      state.postedNewsIds.push(rawArt.id);
      if (rawTitleKey) state.postedNewsTitles.push(rawTitleKey);
      continue;
    }

    const art = { ...rawArt, headline: uzHeadline, description: uzDescRaw };
    const icon = NEWS_CATEGORY_ICON[art.category] || '⚽️';
    const cleanHeadline = escHtml(art.headline);
    const cleanDesc = art.description ? escHtml(art.description.slice(0, 440)) : '';
    const text = [
      `${icon} <b>${cleanHeadline}</b>`,
      ...(cleanDesc ? ['', `📝 ${cleanDesc}`] : []),
      '',
      `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
    ].join('\n');

    let sent = false;
    let builtCard = false;
    let uploadTimedOut = false;
    try {
      const cardPng = await buildBrandedNewsCard(art);
      if (cardPng) {
        builtCard = true;
        await tgSendPhotoBuffer(cardPng, text);
        sent = true;
      }
    } catch (err) {
      if (builtCard && !err?.telegramRejected) {
        uploadTimedOut = true;
      }
      sent = false;
    }

    if (!sent && !uploadTimedOut && art.image && text.length <= 980) {
      try {
        await tgCall('sendPhoto', {
          chat_id: CHANNEL_ID,
          photo: art.image,
          caption: text,
          parse_mode: 'HTML'
        });
        sent = true;
      } catch {
        sent = false;
      }
    }

    // Never post photo-less text-only news messages
    if (!sent) {
      continue;
    }

    state.postedNewsIds.push(art.id);
    if (rawTitleKey) state.postedNewsTitles.push(rawTitleKey);
    if (uzTitleKey) state.postedNewsTitles.push(uzTitleKey);
    count++;
    await new Promise((r) => setTimeout(r, 800));
  }
  return count;
}

const TOP_RESULT_LEAGUES = new Set([
  'eng.1',
  'esp.1',
  'ita.1',
  'ger.1',
  'fra.1',
  'uefa.champions',
  'uefa.europa',
  'uefa.europa.conf',
  'esp.copa_del_rey',
  'eng.league_cup',
  'eng.fa',
  'ita.coppa_italia',
  'ger.dfb_pokal',
  'fra.coupe_de_france',
  'ksa.super_cup',
  'ksa.kings.cup',
  'ita.super_cup',
  'esp.super_cup',
  'ger.super_cup',
  'fra.super_cup',
  'eng.charity',
  'por.taca.portugal',
  'por.league_cup',
  'por.super_cup',
  'uefa.super_cup',
  'uefa.nations',
  'fifa.world',
  'fifa.worldq.afc',
  'fifa.worldq.uefa',
  'fifa.worldq.conmebol',
  'fifa.worldq.caf',
  'fifa.worldq.concacaf',
  'uefa.euro',
  'conmebol.america',
  'afc.asian.cup',
  'caf.nations',
  'concacaf.nations.league',
  'concacaf.nations',
  'fifa.friendly'
]);

function buildResultHeadline(m) {
  const hs = Number(m.homeTeam.score ?? 0);
  const as = Number(m.awayTeam.score ?? 0);
  const home = m.homeTeam.shortName || m.homeTeam.name;
  const away = m.awayTeam.shortName || m.awayTeam.name;
  const lgSlug = String(m.league?.slug || '').toLowerCase();
  const lgName = String(m.league?.name || '').toLowerCase();
  const isSuperCup = /super_cup|charity/.test(lgSlug) || /super\s*cup|supercop|superta|community shield/.test(lgName);
  const isCupOrIntl = isSuperCup || /copa|pokal|cup|taca|kings|fa|world|euro|america|nations|friendly/.test(lgSlug);

  if (hs === as) {
    if (isSuperCup) return `🤝 "${home}" — "${away}" Superkubok bahsida durang o'ynadi`;
    return hs >= 2 ? `🤝 "${home}" va "${away}" jangovar durang o'ynadi` : `🤝 "${home}" — "${away}" uchrashuvida durang`;
  }
  const diff = Math.abs(hs - as);
  const winner = hs > as ? home : away;
  if (isSuperCup) {
    return diff >= 3
      ? `🏆 "${winner}" Superkubok bahsida yirik g'alabaga erishdi`
      : `🏆 "${winner}" Superkubok uchrashuvida g'alaba qozondi`;
  }
  if (isCupOrIntl) {
    return diff >= 3
      ? `✅ "${winner}" yirik hisobda g'alabaga erishdi`
      : `✅ "${winner}" muhim g'alabani qo'lga kiritdi`;
  }
  if (hs > as) {
    return diff >= 3
      ? `✅ "${home}"dan o'z uyida yirik va ishonchli g'alaba`
      : `✅ "${home}" o'z uyida muhim g'alabaga erishdi`;
  }
  return diff >= 3
    ? `✅ "${away}" safarda yirik g'alabaga erishdi`
    : `✅ "${away}" safardan muhim g'alaba bilan qaytdi`;
}

const TEAM_STOP_WORDS = new Set([
  'fc', 'cf', 'ac', 'as', 'sc', 'cd', 'ud', 'rc', 'ss', 'us', 'club',
  'de', 'la', 'el', 'al', 'the', 'and', 'united', 'city', 'sporting',
  'athletic', 'atletico', 'real', 'inter', 'borussia', 'olympique',
  'stade', 'racing', 'saint', 'san'
]);

const FAKE_LIVE_STREAM_RE = /\b(efootball|pes\s*20|fifa\s*2|fc\s*2[456]|ea\s*fc|ps5|xbox|gameplay|simulation|watchalong|watch\s*along|reaction|podcast|radio|highlights|predict|betting|1xbet|mostbet|melbet|linebet|casino)\b/i;

function teamMatchTokens(team) {
  const raw = `${team?.name || ''} ${team?.shortName || ''}`.toLowerCase();
  const tokens = raw
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length >= 4 && !TEAM_STOP_WORDS.has(w));
  const out = new Set(tokens);
  const fullShort = (team?.shortName || '').toLowerCase().trim();
  const fullName = (team?.name || '').toLowerCase().trim();
  if (fullShort.length >= 3) out.add(fullShort);
  if (fullName.length >= 4) out.add(fullName);
  if (/barcelona/.test(raw)) out.add('barselona');
  if (/bayern/.test(raw)) out.add('bavariya');
  if (/manchester united|man utd/.test(raw)) {
    out.add('man utd');
    out.add('myu');
    out.add('manchester');
  }
  if (/manchester city|man city/.test(raw)) {
    out.add('man city');
    out.add('manchester');
  }
  if (/paris saint-germain|psg/.test(raw)) {
    out.add('psg');
    out.add('parij');
  }
  if (/real madrid/.test(raw)) out.add('real madrid');
  return Array.from(out);
}

function textMatchesBothTeams(text, homeTeam, awayTeam) {
  const lower = String(text || '').toLowerCase();
  if (!lower) return false;
  const homeTokens = teamMatchTokens(homeTeam);
  const awayTokens = teamMatchTokens(awayTeam);
  if (!homeTokens.length || !awayTokens.length) return false;
  return homeTokens.some((t) => lower.includes(t)) && awayTokens.some((t) => lower.includes(t));
}

function collectVideoRenderers(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.videoRenderer && node.videoRenderer.videoId) {
    out.push(node.videoRenderer);
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectVideoRenderers(item, out);
  } else {
    for (const val of Object.values(node)) collectVideoRenderers(val, out);
  }
  return out;
}

async function findYoutubeLiveStream(match) {
  const homeQ = match.homeTeam?.shortName || match.homeTeam?.name || '';
  const awayQ = match.awayTeam?.shortName || match.awayTeam?.name || '';
  if (!homeQ || !awayQ) return null;
  const q = encodeURIComponent(`${homeQ} ${awayQ} live`);
  try {
    const res = await fetch(`https://www.youtube.com/results?search_query=${q}&sp=EgJAAQ%3D%3D`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) return null;
    const html = await res.text();
    const jsonMatch = html.match(/var ytInitialData\s*=\s*(\{.+?\});\s*<\/script>/s);
    if (!jsonMatch) return null;
    const data = JSON.parse(jsonMatch[1]);
    const renderers = collectVideoRenderers(data);

    for (const v of renderers.slice(0, 15)) {
      const videoId = v.videoId;
      const title = (v.title?.runs || []).map((r) => r.text).join('').trim();
      const channelName = (v.ownerText?.runs || []).map((r) => r.text).join('').trim();
      if (!videoId || !title) continue;

      const isLiveBadge =
        (v.badges || []).some((b) => /LIVE|JONLI|ПРЯМОЙ/i.test(b?.metadataBadgeRenderer?.label || b?.metadataBadgeRenderer?.style || '')) ||
        (v.thumbnailOverlays || []).some((o) => o?.thumbnailOverlayTimeStatusRenderer?.style === 'LIVE');
      if (!isLiveBadge) continue;
      if (FAKE_LIVE_STREAM_RE.test(`${title} ${channelName}`)) continue;
      if (!textMatchesBothTeams(title, match.homeTeam, match.awayTeam)) continue;

      return {
        url: `https://www.youtube.com/watch?v=${videoId}`,
        title,
        channelName: channelName || 'YouTube Live'
      };
    }
  } catch {}
  return null;
}

const tgChannelCache = new Map();

async function fetchTelegramChannelPosts(username) {
  if (tgChannelCache.has(username)) return tgChannelCache.get(username);
  const posts = [];
  try {
    const res = await fetch(`https://t.me/s/${encodeURIComponent(username)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      signal: AbortSignal.timeout(6000)
    });
    if (res.ok) {
      const html = await res.text();
      const blocks = html.split('<div class="tgme_widget_message_wrap');
      for (const blk of blocks.slice(-16)) {
        const postIdMatch = blk.match(/data-post="([^"]+)"/);
        const timeMatch = blk.match(/<time[^>]+datetime="([^"]+)"/);
        const textMatch = blk.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
        if (!postIdMatch || !textMatch) continue;
        const cleanText = decodeEntities(textMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        const linkMatch = blk.match(/href="(https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|t\.me\/)[^"]+)"/i);
        const postMs = timeMatch ? new Date(timeMatch[1]).getTime() : 0;
        posts.push({
          postPath: postIdMatch[1],
          url: `https://t.me/${postIdMatch[1]}`,
          channelLabel: `@${username}`,
          text: cleanText,
          embeddedUrl: linkMatch ? linkMatch[1] : '',
          timeMs: Number.isFinite(postMs) ? postMs : 0
        });
      }
    }
  } catch {}
  tgChannelCache.set(username, posts);
  return posts;
}

async function findTelegramLivePost(match) {
  const sources = getTelegramLiveSources();
  if (!sources.length) return null;
  const nowMs = Date.now();
  const liveWordRe = /(jonli|efir|translyatsiya|tv|ko['’]?rsat|tomosha|live|stream|прямой|эфир|youtube|t\.me)/i;
  const results = await Promise.all(sources.map((u) => fetchTelegramChannelPosts(u)));
  for (const posts of results) {
    for (let i = posts.length - 1; i >= 0; i--) {
      const p = posts[i];
      if (p.timeMs && nowMs - p.timeMs > 4 * 3600 * 1000) continue;
      if (!textMatchesBothTeams(p.text, match.homeTeam, match.awayTeam)) continue;
      if (!liveWordRe.test(p.text)) continue;
      return {
        url: p.url,
        label: p.channelLabel,
        embeddedUrl: p.embeddedUrl
      };
    }
  }
  return null;
}

async function findLiveBroadcastLinks(match) {
  const [yt, tg] = await Promise.all([
    findYoutubeLiveStream(match),
    findTelegramLivePost(match)
  ]);
  if (!yt && !tg) return null;
  return { youtube: yt, telegram: tg };
}

function formatStreamLinksBlock(streams) {
  if (!streams || (!streams.youtube && !streams.telegram)) return '';
  const lines = [`📺 <b>Jonli efir:</b>`];
  if (streams.youtube) {
    lines.push(`▶️ <a href="${escHtml(streams.youtube.url)}">YouTube — ${escHtml(streams.youtube.channelName)}</a>`);
  }
  if (streams.telegram) {
    lines.push(`📣 <a href="${escHtml(streams.telegram.url)}">Telegram — ${escHtml(streams.telegram.label)}</a>`);
    if (streams.telegram.embeddedUrl && !streams.youtube && /youtu/i.test(streams.telegram.embeddedUrl)) {
      lines.push(`▶️ <a href="${escHtml(streams.telegram.embeddedUrl)}">YouTube efir havolasi</a>`);
    }
  }
  return lines.join('\n');
}

const RESERVE_TEAM_RE = /\b(b|ii|iii|u19|u20|u21|u23|castilla|atl[eè]tic|reserves?|women|femenino|femminile)\s*$/i;

function isBigClubMatch(m) {
  const hName = String(m.homeTeam?.name || '').trim();
  const hShort = String(m.homeTeam?.shortName || '').trim();
  const aName = String(m.awayTeam?.name || '').trim();
  const aShort = String(m.awayTeam?.shortName || '').trim();
  const hOk = !RESERVE_TEAM_RE.test(hName) && BIG_CLUB_RE.test(`${hName} ${hShort}`);
  const aOk = !RESERVE_TEAM_RE.test(aName) && BIG_CLUB_RE.test(`${aName} ${aShort}`);
  return hOk || aOk;
}

function isImportantChannelMatch(m) {
  if (m.league?.slug === 'por.2') return false;
  if (isBigClubMatch(m)) return true;
  if (m.league?.slug === 'uefa.europa.conf' || m.league?.slug === 'ksa.1') return false;
  return TOP_RESULT_LEAGUES.has(m.league?.slug);
}

function parseClockMinutes(clock) {
  const m = String(clock || '').match(/\d+/);
  return m ? Number(m[0]) : 0;
}

function buildGoalDedupKey(g) {
  const min = parseClockMinutes(g?.clock);
  if (min > 0) return `${g?.teamId || ''}:${min}`;
  return `${g?.teamId || ''}:${g?.clock || ''}:${g?.player || ''}`;
}

async function postMatchKickoffs(state) {
  const [todayRes, yestRes] = await Promise.all([
    getMatches({ league: 'all', range: 'today', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'yesterday', tz: 'Asia/Tashkent' })
  ]);

  const nowMs = Date.now();
  const seen = new Set();
  const candidates = [...(todayRes.matches || []), ...(yestRes.matches || [])]
    .filter((m) => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      if (m.status?.isCompleted) return false;
      if (!isImportantChannelMatch(m) && !state.postedLineups.includes(m.id)) return false;
      if (state.postedKickoffs.includes(m.id)) return false;
      const ageMs = nowMs - new Date(m.date).getTime();
      if (m.status?.isLive) {
        return ageMs >= -5 * 60 * 1000 && ageMs <= 35 * 60 * 1000;
      }
      // Probe matches around kickoff time (scoreboard can lag summary by 1-3 min)
      return ageMs >= -90 * 1000 && ageMs <= 15 * 60 * 1000;
    })
    .sort((a, b) => {
      const liveDiff = Number(Boolean(b.status?.isLive)) - Number(Boolean(a.status?.isLive));
      if (liveDiff !== 0) return liveDiff;
      return matchPriorityScore(b) - matchPriorityScore(a);
    })
    .slice(0, 20);

  if (!candidates.length) return 0;

  let posted = 0;
  for (const rawMatch of candidates) {
    let m = rawMatch;
    let detail = null;
    try {
      detail = await getMatchDetail(m.id, m.league?.slug);
      if (detail?.match) {
        m = {
          ...m,
          status: detail.match.status || m.status,
          homeTeam: detail.match.homeTeam || m.homeTeam,
          awayTeam: detail.match.awayTeam || m.awayTeam
        };
      }
    } catch {}

    if (!m.status?.isLive || m.status?.isCompleted) continue;

    const clockMin = parseClockMinutes(m.status?.displayClock);
    // Only skip if match is already at halftime or late 2nd half
    if (m.status?.isHalftime || clockMin > 40) {
      state.postedKickoffs.push(m.id);
      continue;
    }

    const vName = detail?.match?.venue?.name || '';
    const vCity = detail?.match?.venue?.city || '';
    const venueLine = vName ? `📍 Stadion: ${escHtml(vName)}${vCity ? `, ${escHtml(vCity)}` : ''}` : '';

    const streams = await findLiveBroadcastLinks(m);
    const streamBlock = formatStreamLinksBlock(streams);
    const kickoffTimeStr = formatTashkentTime(m.date);
    const titleSuffix = clockMin <= 3 ? "(0')" : '';
    const timeLine = clockMin <= 3
      ? `🕒 Boshlanish vaqti: ${escHtml(kickoffTimeStr)}`
      : `🕒 Boshlangan: ${escHtml(kickoffTimeStr)} (⏱ ${clockMin}'-daqiqa)`;

    const caption = [
      `🟢 <b>O'YIN BOSHLANDI!${titleSuffix ? ' ' + titleSuffix : ''}</b>`,
      '',
      `🏆 ${escHtml(leagueUz(m.league))}`,
      `🏟 "${escHtml(m.homeTeam.shortName)}" — "${escHtml(m.awayTeam.shortName)}"`,
      timeLine,
      ...(venueLine ? [venueLine] : []),
      ...(streamBlock ? ['', streamBlock] : []),
      '',
      `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
    ].join('\n');

    let sent = false;
    try {
      const png = await buildMatchResultCard(
        m,
        [],
        [],
        "O'YIN BOSHLANDI • 0'",
        '#10b981'
      );
      if (png) {
        await tgSendPhotoBuffer(png, caption);
        sent = true;
      }
    } catch {
      sent = false;
    }

    if (!sent) {
      await tgCall('sendMessage', {
        chat_id: CHANNEL_ID,
        text: caption,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      });
    }

    state.postedKickoffs.push(m.id);
    const prevSnap = state.liveMatchSnapshots[m.id] || {
      hs: Number(m.homeTeam.score ?? 0),
      as: Number(m.awayTeam.score ?? 0),
      halftimePosted: false,
      lastAnnouncedScore: '',
      postedGoalKeys: []
    };
    state.liveMatchSnapshots[m.id] = {
      ...prevSnap,
      ...(streams ? { streamLinks: streams } : {}),
      updatedAt: Date.now()
    };
    posted++;
    if (posted >= 10) break;
    await new Promise((r) => setTimeout(r, 700));
  }
  return posted;
}

async function postLiveUpdates(state) {
  const [todayRes, yestRes] = await Promise.all([
    getMatches({ league: 'all', range: 'today', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'yesterday', tz: 'Asia/Tashkent' })
  ]);

  const seen = new Set();
  const liveMatches = [...(todayRes.matches || []), ...(yestRes.matches || [])]
    .filter((m) => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return Boolean(m.status?.isLive) && (isImportantChannelMatch(m) || state.postedLineups.includes(m.id));
    })
    .sort((a, b) => matchPriorityScore(b) - matchPriorityScore(a));

  if (!liveMatches.length) return { goalsPosted: 0, halftimesPosted: 0 };

  let goalsPosted = 0;
  let halftimesPosted = 0;
  let totalAlerts = 0;

  for (const m of liveMatches) {
    const hs = Number(m.homeTeam.score ?? 0);
    const as = Number(m.awayTeam.score ?? 0);
    const scoreSig = `${hs}:${as}`;
    const currentClockMin = parseClockMinutes(m.status?.displayClock);
    const hasPrevSnap = Boolean(state.liveMatchSnapshots[m.id]);
    const prev = state.liveMatchSnapshots[m.id] || {
      hs: 0,
      as: 0,
      halftimePosted: false,
      lastAnnouncedScore: '',
      postedGoalKeys: [],
      pendingGoalEdits: [],
      updatedAt: Date.now()
    };
    const pendingEdits = Array.isArray(prev.pendingGoalEdits)
      ? prev.pendingGoalEdits.filter((e) => Date.now() - (e.createdAt || 0) <= 20 * 60 * 1000)
      : [];

    const scoreIncreased = hs + as > prev.hs + prev.as && prev.lastAnnouncedScore !== scoreSig;
    const shouldCheckHalftime = Boolean(m.status?.isHalftime) && !prev.halftimePosted;

    if (!scoreIncreased && !shouldCheckHalftime && !pendingEdits.length) {
      state.liveMatchSnapshots[m.id] = {
        ...prev,
        hs,
        as,
        pendingGoalEdits: [],
        updatedAt: Date.now()
      };
      continue;
    }

    if (totalAlerts >= 10 && !pendingEdits.length) continue;

    async function loadGoalDetails(bypassCache = false) {
      let dEvents = [];
      let mVideos = [];
      try {
        const detail = await getMatchDetail(m.id, m.league?.slug, bypassCache);
        dEvents = (detail?.events || []).filter((e) => e.category === 'goal');
        mVideos = Array.isArray(detail?.videos) ? detail.videos : [];
      } catch {}
      const sbGoals = Array.isArray(m.goals) ? m.goals : [];
      const seenSig = new Set(dEvents.map((g) => buildGoalDedupKey(g)));
      const combined = [
        ...dEvents,
        ...sbGoals.filter((g) => !seenSig.has(buildGoalDedupKey(g)))
      ].sort((a, b) => parseClockMinutes(a.clock) - parseClockMinutes(b.clock));
      return { goalEvents: combined, matchVideos: mVideos };
    }

    let { goalEvents, matchVideos } = await loadGoalDetails(false);

    // Resolve any earlier goal message that lacked scorer name when initially posted
    const remainingPending = [];
    for (const pEdit of pendingEdits) {
      const targetMin = parseClockMinutes(pEdit.clock);
      const matched = goalEvents.find((g) => {
        if (!decodeEntities(g.player || '').trim()) return false;
        if (pEdit.teamId && String(g.teamId) !== String(pEdit.teamId)) return false;
        const gMin = parseClockMinutes(g.clock);
        if (targetMin > 0 && gMin > 0 && Math.abs(gMin - targetMin) <= 3) return true;
        return !targetMin;
      });
      if (matched && pEdit.messageId) {
        const scorer = decodeEntities(matched.player || '').trim();
        const clock = matched.clock || pEdit.clock || 'JONLI';
        const tag = matched.isPenalty ? ' (penalti)' : matched.isOwnGoal ? ' (avtogol)' : '';
        const assistLine = matched.assist ? `\n🎯 Pas: ${escHtml(decodeEntities(matched.assist))}` : '';
        const updatedCaption = [
          `⚽️ <b>GOOOL! ${escHtml(scorer)}${tag} (${escHtml(clock)})</b>`,
          '',
          `🏆 ${escHtml(leagueUz(m.league))}`,
          `🏟 "${escHtml(m.homeTeam.shortName)}" <b>${pEdit.hs} : ${pEdit.as}</b> "${escHtml(m.awayTeam.shortName)}"${assistLine}`,
          '',
          `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
        ].join('\n');
        try {
          if (pEdit.isPhoto) {
            await tgCall('editMessageCaption', {
              chat_id: CHANNEL_ID,
              message_id: pEdit.messageId,
              caption: updatedCaption,
              parse_mode: 'HTML'
            });
          } else {
            await tgCall('editMessageText', {
              chat_id: CHANNEL_ID,
              message_id: pEdit.messageId,
              text: updatedCaption,
              parse_mode: 'HTML',
              disable_web_page_preview: true
            });
          }
          continue;
        } catch {}
      }
      remainingPending.push(pEdit);
    }

    if (!scoreIncreased && !shouldCheckHalftime) {
      state.liveMatchSnapshots[m.id] = {
        ...prev,
        hs,
        as,
        pendingGoalEdits: remainingPending,
        updatedAt: Date.now()
      };
      continue;
    }

    const postedKeys = new Set(prev.postedGoalKeys || []);
    const computeNewGoals = (evList) => {
      const isLateMidGameJoin = !hasPrevSnap && (hs + as > 3 || currentClockMin > 45);
      const indexed = evList
        .map((g, idx) => ({
          g,
          idx,
          key: buildGoalDedupKey(g),
          min: parseClockMinutes(g.clock)
        }))
        .filter((x) => {
          if (postedKeys.has(x.key)) return false;
          if (isLateMidGameJoin && x.min > 0 && currentClockMin - x.min > 12) return false;
          return true;
        });
      const scoreDiff = Math.max(1, (hs + as) - (prev.hs + prev.as));
      const maxBatch = isLateMidGameJoin ? 1 : Math.min(3, scoreDiff);
      return { isLateMidGameJoin, goalsToAnnounce: indexed.slice(-maxBatch) };
    };

    let { isLateMidGameJoin, goalsToAnnounce } = scoreIncreased
      ? computeNewGoals(goalEvents)
      : { isLateMidGameJoin: false, goalsToAnnounce: [] };

    // Wait briefly if score changed right now and feed hasn't attached player name yet
    if (
      scoreIncreased &&
      !isLateMidGameJoin &&
      (!goalsToAnnounce.length || goalsToAnnounce.some((x) => !decodeEntities(x.g.player || '').trim()))
    ) {
      await new Promise((r) => setTimeout(r, 14000));
      clearApiCache();
      const refreshed = await loadGoalDetails(true);
      goalEvents = refreshed.goalEvents;
      if (refreshed.matchVideos.length) matchVideos = refreshed.matchVideos;
      const retried = computeNewGoals(goalEvents);
      goalsToAnnounce = retried.goalsToAnnounce;
    }

    const homeGoalsAll = groupGoalTexts(goalEvents.filter((g) => String(g.teamId) === String(m.homeTeam.id)), { compact: true });
    const awayGoalsAll = groupGoalTexts(goalEvents.filter((g) => String(g.teamId) === String(m.awayTeam.id)), { compact: true });
    const homeGoalsFull = groupGoalTexts(goalEvents.filter((g) => String(g.teamId) === String(m.homeTeam.id)), { compact: false });
    const awayGoalsFull = groupGoalTexts(goalEvents.filter((g) => String(g.teamId) === String(m.awayTeam.id)), { compact: false });

    if (scoreIncreased && totalAlerts < 10) {
      if (goalsToAnnounce.length) {
        let newHomeCount = 0;
        let newAwayCount = 0;
        for (const item of goalsToAnnounce) {
          if (String(item.g.teamId) === String(m.homeTeam.id)) newHomeCount++;
          else newAwayCount++;
        }
        let stepHs = Math.max(0, hs - newHomeCount);
        let stepAs = Math.max(0, as - newAwayCount);

        for (const { g, idx, key } of goalsToAnnounce) {
          if (String(g.teamId) === String(m.homeTeam.id)) stepHs++;
          else stepAs++;

          const stepMatch = {
            ...m,
            homeTeam: { ...m.homeTeam, score: stepHs },
            awayTeam: { ...m.awayTeam, score: stepAs }
          };
          const stepEvents = goalEvents.slice(0, idx + 1);
          const stepHomeGoals = groupGoalTexts(stepEvents.filter((ev) => String(ev.teamId) === String(m.homeTeam.id)), { compact: true });
          const stepAwayGoals = groupGoalTexts(stepEvents.filter((ev) => String(ev.teamId) === String(m.awayTeam.id)), { compact: true });

          const rawPlayer = decodeEntities(g.player || '').trim();
          const scoringTeam = String(g.teamId) === String(m.homeTeam.id) ? m.homeTeam : m.awayTeam;
          const clock = g.clock ? `${g.clock}` : m.status?.displayClock || 'JONLI';
          const tag = g.isPenalty ? ' (penalti)' : g.isOwnGoal ? ' (avtogol)' : '';
          const assistLine = g.assist ? `\n🎯 Pas: ${escHtml(decodeEntities(g.assist))}` : '';
          const headline = rawPlayer
            ? `⚽️ <b>GOOOL! ${escHtml(rawPlayer)}${tag} (${escHtml(clock)})</b>`
            : `⚽️ <b>GOOOL! "${escHtml(scoringTeam.shortName)}" gol urdi (${escHtml(clock)})</b>`;
          const caption = [
            headline,
            '',
            `🏆 ${escHtml(leagueUz(m.league))}`,
            `🏟 "${escHtml(m.homeTeam.shortName)}" <b>${stepHs} : ${stepAs}</b> "${escHtml(m.awayTeam.shortName)}"${assistLine}`,
            '',
            `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
          ].join('\n');

          let sent = false;
          let msgRes = null;
          try {
            const png = await buildMatchResultCard(
              stepMatch,
              stepHomeGoals,
              stepAwayGoals,
              `GOOOL! ${clock.toUpperCase()}`,
              '#10b981'
            );
            if (png) {
              msgRes = await tgSendPhotoBuffer(png, caption);
              sent = true;
            }
          } catch {
            sent = false;
          }
          if (!sent) {
            msgRes = await tgCall('sendMessage', {
              chat_id: CHANNEL_ID,
              text: caption,
              parse_mode: 'HTML',
              disable_web_page_preview: true
            });
          }
          if (!rawPlayer && msgRes?.result?.message_id) {
            remainingPending.push({
              messageId: msgRes.result.message_id,
              isPhoto: sent,
              hs: stepHs,
              as: stepAs,
              clock,
              teamId: String(g.teamId || ''),
              createdAt: Date.now()
            });
          }
          const matchingVideo = rawPlayer && matchVideos.find(
            (v) =>
              v.mp4 &&
              !state.postedGoalVideos.includes(v.id || v.mp4) &&
              v.headline.toLowerCase().includes(rawPlayer.split(/\s+/).pop().toLowerCase())
          );
          if (matchingVideo) {
            try {
              await tgCall('sendVideo', {
                chat_id: CHANNEL_ID,
                video: matchingVideo.mp4,
                caption: `🎥 <b>${escHtml(rawPlayer)} goli videosi!</b>\n\n📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`,
                parse_mode: 'HTML',
                supports_streaming: true
              });
              state.postedGoalVideos.push(matchingVideo.id || matchingVideo.mp4);
            } catch {}
          }
          postedKeys.add(key);
          goalsPosted++;
          totalAlerts++;
          await new Promise((r) => setTimeout(r, 800));
        }
      } else if (!isLateMidGameJoin) {
        const liveClock = m.status?.displayClock || 'JONLI';
        const scoredTeam =
          hs > prev.hs && as === prev.as ? m.homeTeam
            : as > prev.as && hs === prev.hs ? m.awayTeam
              : null;
        const headline = scoredTeam
          ? `⚽️ <b>GOOOL! "${escHtml(scoredTeam.shortName)}" gol urdi (${escHtml(liveClock)})</b>`
          : `⚽️ <b>GOOOL! Hisob o'zgardi (${escHtml(liveClock)})</b>`;
        const caption = [
          headline,
          '',
          `🏆 ${escHtml(leagueUz(m.league))}`,
          `🏟 "${escHtml(m.homeTeam.shortName)}" <b>${hs} : ${as}</b> "${escHtml(m.awayTeam.shortName)}"`,
          '',
          `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
        ].join('\n');
        let sent = false;
        let msgRes = null;
        try {
          const png = await buildMatchResultCard(
            m,
            homeGoalsAll,
            awayGoalsAll,
            `GOOOL! ${String(liveClock).toUpperCase()}`,
            '#10b981'
          );
          if (png) {
            msgRes = await tgSendPhotoBuffer(png, caption);
            sent = true;
          }
        } catch {
          sent = false;
        }
        if (!sent) {
          msgRes = await tgCall('sendMessage', {
            chat_id: CHANNEL_ID,
            text: caption,
            parse_mode: 'HTML',
            disable_web_page_preview: true
          });
        }
        if (msgRes?.result?.message_id) {
          remainingPending.push({
            messageId: msgRes.result.message_id,
            isPhoto: sent,
            hs,
            as,
            clock: liveClock,
            teamId: scoredTeam ? String(scoredTeam.id || '') : '',
            createdAt: Date.now()
          });
        }
        goalsPosted++;
        totalAlerts++;
        await new Promise((r) => setTimeout(r, 800));
      }

      for (const g of goalEvents) {
        postedKeys.add(buildGoalDedupKey(g));
      }
      prev.lastAnnouncedScore = scoreSig;
    }

    if (shouldCheckHalftime && totalAlerts < 12) {
      const htLines = [];
      if (homeGoalsFull.length) htLines.push(`🔹 ${escHtml(m.homeTeam.shortName)}: ${escHtml(homeGoalsFull.join(', '))}`);
      if (awayGoalsFull.length) htLines.push(`🔸 ${escHtml(m.awayTeam.shortName)}: ${escHtml(awayGoalsFull.join(', '))}`);
      const scorersBlock = htLines.length ? `⚽ <b>Gollar:</b>\n${htLines.join('\n')}` : '';
      const caption = [
        `⏱ <b>1-TAYM YAKUNLANDI (Tanaffus)</b>`,
        '',
        `🏆 ${escHtml(leagueUz(m.league))}`,
        `🏟 "${escHtml(m.homeTeam.shortName)}" <b>${hs} : ${as}</b> "${escHtml(m.awayTeam.shortName)}"`,
        ...(scorersBlock ? ['', scorersBlock] : []),
        '',
        `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
      ].join('\n');

      let sent = false;
      try {
        const png = await buildMatchResultCard(
          m,
          homeGoalsAll,
          awayGoalsAll,
          '1-TAYM YAKUNLANDI',
          '#f59e0b'
        );
        if (png) {
          await tgSendPhotoBuffer(png, caption);
          sent = true;
        }
      } catch {
        sent = false;
      }
      if (!sent) {
        await tgCall('sendMessage', {
          chat_id: CHANNEL_ID,
          text: caption,
          parse_mode: 'HTML',
          disable_web_page_preview: true
        });
      }
      prev.halftimePosted = true;
      halftimesPosted++;
      totalAlerts++;
      await new Promise((r) => setTimeout(r, 800));
    }

    state.liveMatchSnapshots[m.id] = {
      hs,
      as,
      halftimePosted: Boolean(prev.halftimePosted),
      lastAnnouncedScore: prev.lastAnnouncedScore || '',
      postedGoalKeys: Array.from(postedKeys).slice(-25),
      pendingGoalEdits: remainingPending.slice(-5),
      updatedAt: Date.now()
    };
  }

  return { goalsPosted, halftimesPosted };
}

async function postFinishedResults(state) {
  const [todayRes, yestRes] = await Promise.all([
    getMatches({ league: 'all', range: 'today', status: 'finished', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'yesterday', status: 'finished', tz: 'Asia/Tashkent' })
  ]);

  const nowMs = Date.now();
  const seen = new Set();
  const fresh = [...(todayRes.matches || []), ...(yestRes.matches || [])]
    .filter((m) => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      if (m.league?.slug === 'por.2') return false;
      if (!m.status?.isCompleted || state.postedMatchResults.includes(m.id)) return false;
      const ageMs = nowMs - new Date(m.date).getTime();
      return ageMs <= 22 * 3600 * 1000;
    })
    .sort((a, b) => matchPriorityScore(b) - matchPriorityScore(a))
    .slice(0, 12);

  if (!fresh.length) return 0;

  let posted = 0;
  for (const m of fresh) {
    let detailGoals = [];
    let matchVideos = [];
    let resolvedMatch = m;
    try {
      const detail = await getMatchDetail(m.id, m.league?.slug);
      if (detail?.match?.league?.slug) {
        resolvedMatch = { ...m, league: detail.match.league };
      }
      detailGoals = (detail?.events || []).filter((e) => e.category === 'goal');
      matchVideos = Array.isArray(detail?.videos) ? detail.videos : [];
    } catch {}
    const sbGoals = Array.isArray(resolvedMatch.goals) ? resolvedMatch.goals : [];
    const totalGoals = Number(resolvedMatch.homeTeam.score ?? 0) + Number(resolvedMatch.awayTeam.score ?? 0);
    if (totalGoals > 0 && !detailGoals.length && !sbGoals.length) {
      await new Promise((r) => setTimeout(r, 10000));
      try {
        clearApiCache();
        const retryDetail = await getMatchDetail(m.id, m.league?.slug, true);
        if (retryDetail?.match?.league?.slug) {
          resolvedMatch = { ...m, league: retryDetail.match.league };
        }
        detailGoals = (retryDetail?.events || []).filter((e) => e.category === 'goal');
        if (!matchVideos.length && Array.isArray(retryDetail?.videos)) {
          matchVideos = retryDetail.videos;
        }
      } catch {}
    }
    const seenSig = new Set(detailGoals.map((g) => `${g.teamId || ''}:${g.clock || ''}`));
    const mergedGoals = [
      ...detailGoals,
      ...sbGoals.filter((g) => !seenSig.has(`${g.teamId || ''}:${g.clock || ''}`))
    ];
    const homeGoalEvents = mergedGoals.filter((g) => String(g.teamId) === String(resolvedMatch.homeTeam.id));
    const awayGoalEvents = mergedGoals.filter((g) => String(g.teamId) === String(resolvedMatch.awayTeam.id));
    const homeGoalsCard = groupGoalTexts(homeGoalEvents, { compact: true });
    const awayGoalsCard = groupGoalTexts(awayGoalEvents, { compact: true });
    const homeGoalsFull = groupGoalTexts(homeGoalEvents, { compact: false });
    const awayGoalsFull = groupGoalTexts(awayGoalEvents, { compact: false });

    const hs = resolvedMatch.homeTeam.score ?? 0;
    const as = resolvedMatch.awayTeam.score ?? 0;
    const scorerLines = [];
    if (homeGoalsFull.length) scorerLines.push(`🔹 ${escHtml(resolvedMatch.homeTeam.shortName)}: ${escHtml(homeGoalsFull.join(', '))}`);
    if (awayGoalsFull.length) scorerLines.push(`🔸 ${escHtml(resolvedMatch.awayTeam.shortName)}: ${escHtml(awayGoalsFull.join(', '))}`);
    const scorersBlock = scorerLines.length ? `⚽ <b>Gollar:</b>\n${scorerLines.join('\n')}` : '';

    const text = [
      `<b>${escHtml(buildResultHeadline(resolvedMatch))}</b>`,
      '',
      `🏆 ${escHtml(leagueUz(resolvedMatch.league))}`,
      `🏟 "${escHtml(resolvedMatch.homeTeam.shortName)}" ${hs}:${as} "${escHtml(resolvedMatch.awayTeam.shortName)}"`,
      ...(scorersBlock ? ['', scorersBlock] : []),
      '',
      `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
    ].join('\n');

    let sent = false;
    try {
      const png = await buildMatchResultCard(resolvedMatch, homeGoalsCard, awayGoalsCard);
      if (png) {
        await tgSendPhotoBuffer(png, text);
        sent = true;
      }
    } catch {
      sent = false;
    }

    if (!sent) {
      await tgCall('sendMessage', {
        chat_id: CHANNEL_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      });
    }

    state.postedMatchResults.push(m.id);
    const hlVid = matchVideos.find((v) => v.mp4 && !state.postedGoalVideos.includes(v.id || v.mp4));
    if (hlVid) {
      try {
        await tgCall('sendVideo', {
          chat_id: CHANNEL_ID,
          video: hlVid.mp4,
          caption: `🎥 <b>"${escHtml(m.homeTeam.shortName)}" ${hs}:${as} "${escHtml(m.awayTeam.shortName)}" — Video sharh</b>\n\n📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`,
          parse_mode: 'HTML',
          supports_streaming: true
        });
        state.postedGoalVideos.push(hlVid.id || hlVid.mp4);
      } catch {}
    }
    if (state.liveMatchSnapshots[m.id]) {
      delete state.liveMatchSnapshots[m.id];
    }
    posted++;
    await new Promise((r) => setTimeout(r, 1500));
  }
  return posted;
}

function getFootballDayInfo(now = new Date()) {
  const shifted = new Date(now.getTime() - 6 * 3600 * 1000);
  const dayYmd = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(shifted);
  const shiftedHour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tashkent',
      hour: '2-digit',
      hour12: false
    }).format(shifted)
  );
  return { dayYmd, shiftedHour };
}

function getFootballDayYmd(iso) {
  return getFootballDayInfo(new Date(iso)).dayYmd;
}

function shiftDayYmd(ymd, delta) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

async function buildDailyResultsCard(matches, dayYmd, partNum, totalParts, totalCount) {
  let Resvg;
  try {
    ({ Resvg } = await import('@resvg/resvg-js'));
  } catch {
    return null;
  }

  const list = matches.slice(0, 12);
  const logoUris = await Promise.all(
    list.flatMap((m) => [fetchImageAsDataUri(m.homeTeam.logo), fetchImageAsDataUri(m.awayTeam.logo)])
  );

  const rowH = 82;
  const headerH = 175;
  const footerH = 72;
  const totalH = headerH + list.length * rowH + footerH;
  const partSuffix = totalParts > 1 ? ` (${partNum}/${totalParts})` : '';

  const rowsSvg = list
    .map((m, idx) => {
      const y = headerH + idx * rowH;
      const homeUri = logoUris[idx * 2];
      const awayUri = logoUris[idx * 2 + 1];
      const hs = m.homeTeam.score ?? 0;
      const as = m.awayTeam.score ?? 0;
      const scoreText = `${hs} : ${as}`;
      const lgLabel = leagueUz(m.league);
      const homeWon = Number(hs) > Number(as);
      const awayWon = Number(as) > Number(hs);
      const homeFill = homeWon ? '#ffffff' : (awayWon ? '#94a3b8' : '#e2e8f0');
      const awayFill = awayWon ? '#ffffff' : (homeWon ? '#94a3b8' : '#e2e8f0');

      const homeName = escXml((m.homeTeam.shortName || m.homeTeam.name || '').slice(0, 17));
      const awayName = escXml((m.awayTeam.shortName || m.awayTeam.name || '').slice(0, 17));

      return `
  <rect x="48" y="${y}" width="1104" height="68" rx="14" fill="#0f1722" fill-opacity="0.92" stroke="#1e293b" stroke-width="1.2"/>
  <text x="72" y="${y + 40}" fill="#64748b" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="14" font-weight="700">${escXml(lgLabel.slice(0, 14))}</text>
  ${renderCardTeamLogo(homeUri, 220, y + 13, 42)}
  <text x="274" y="${y + 42}" fill="${homeFill}" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="700">${homeName}</text>
  <rect x="540" y="${y + 16}" width="120" height="36" rx="10" fill="#10b981" fill-opacity="0.18" stroke="#10b981" stroke-opacity="0.6" stroke-width="1.2"/>
  <text x="600" y="${y + 41}" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="21" font-weight="800">${escXml(scoreText)}</text>
  <text x="926" y="${y + 42}" text-anchor="end" fill="${awayFill}" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="700">${awayName}</text>
  ${renderCardTeamLogo(awayUri, 940, y + 13, 42)}`;
    })
    .join('\n');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${totalH}" viewBox="0 0 1200 ${totalH}">
  <defs>
    <radialGradient id="glowTop" cx="50%" cy="0%" r="75%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#070a0f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brandZ" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="${totalH}" fill="#070a0f"/>
  <rect width="1200" height="${totalH}" fill="url(#glowTop)"/>

  <rect x="48" y="34" width="218" height="54" rx="14" fill="#0b1118" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5"/>
  <g transform="translate(59, 43) scale(0.75)">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0d171f" stroke="#34d399" stroke-opacity="0.65" stroke-width="1.8"/>
    <path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff"/>
    <path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#brandZ)"/>
  </g>
  <text x="108" y="69" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800">SPORT<tspan fill="#10b981">ZONE</tspan></text>

  <rect x="890" y="36" width="262" height="48" rx="24" fill="#10b981"/>
  <text x="1021" y="67" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="800">KUN NATIJALARI</text>

  <text x="48" y="132" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="34" font-weight="800">Kun yakunlari${escXml(partSuffix)} • ${escXml(dayYmd)}</text>
  <text x="48" y="158" fill="#94a3b8" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="16" font-weight="600">Jami ${totalCount} ta yakunlangan o'yin natijalari</text>

  ${rowsSvg}

  <text x="600" y="${totalH - 26}" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="1">SPORTZONE.UZ • JONLI NATIJALAR VA JADVALLAR</text>
</svg>`;

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  return resvg.render().asPng();
}

async function postDailyResultsSummary(state) {
  const { dayYmd: curFootballDay, shiftedHour } = getFootballDayInfo();
  const prevFootballDay = shiftDayYmd(curFootballDay, -1);

  const daysToCheck = [];
  if (!state.postedDailyResultsDates.includes(prevFootballDay)) {
    daysToCheck.push(prevFootballDay);
  }
  // Check current football matchday once evening/night hours begin (>= 21:00 UZT, including 00:00-05:59 UZT)
  if (shiftedHour >= 15 && !state.postedDailyResultsDates.includes(curFootballDay)) {
    daysToCheck.push(curFootballDay);
  }
  if (!daysToCheck.length) return 0;

  const [yestRes, todayRes, tomRes] = await Promise.all([
    getMatches({ league: 'all', range: 'yesterday', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'today', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'tomorrow', tz: 'Asia/Tashkent' })
  ]);

  const seen = new Set();
  const allMatches = [...(yestRes.matches || []), ...(todayRes.matches || []), ...(tomRes.matches || [])]
    .filter((m) => {
      if (!m || !m.id || seen.has(m.id)) return false;
      seen.add(m.id);
      const code = m.status?.code || '';
      return code !== 'postponed' && code !== 'cancelled';
    });

  let summariesSent = 0;

  for (const targetDay of daysToCheck) {
    const dayMatches = allMatches.filter((m) => getFootballDayYmd(m.date) === targetDay);
    if (!dayMatches.length) continue;

    const pending = dayMatches.filter((m) => !m.status?.isCompleted);
    if (pending.length > 0) continue; // Wait until EVERY match of that day (even 02:00/03:00/04:00) finishes!

    const completed = dayMatches
      .filter((m) => m.status?.isCompleted)
      .sort((a, b) => {
        const diff = matchPriorityScore(b) - matchPriorityScore(a);
        if (diff !== 0) return diff;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });

    if (!completed.length) continue;

    const chunkSize = 10;
    const chunks = [];
    for (let i = 0; i < completed.length; i += chunkSize) {
      chunks.push(completed.slice(i, i + chunkSize));
    }

    for (let idx = 0; idx < chunks.length; idx++) {
      const batch = chunks[idx];
      const partLabel = chunks.length > 1 ? ` (${idx + 1}/${chunks.length})` : '';
      const header = `📊 <b>${escHtml(targetDay)} — BARCHA O'YINLAR NATIJALARI${escHtml(partLabel)}</b>`;
      const lines = batch.map((m) => {
        const hs = m.homeTeam.score ?? 0;
        const as = m.awayTeam.score ?? 0;
        return `• <b>${escHtml(m.homeTeam.shortName)} ${hs}:${as} ${escHtml(m.awayTeam.shortName)}</b> <i>(${escHtml(leagueUz(m.league))})</i>`;
      });

      let caption = [
        header,
        '',
        ...lines,
        '',
        `✅ Jami: ${completed.length} ta o'yin yakunlandi`,
        `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
      ].join('\n');

      if (caption.length > 980) {
        const shortLines = batch.map((m) => {
          const hs = m.homeTeam.score ?? 0;
          const as = m.awayTeam.score ?? 0;
          return `• <b>${escHtml(m.homeTeam.shortName)} ${hs}:${as} ${escHtml(m.awayTeam.shortName)}</b>`;
        });
        caption = [
          header,
          '',
          ...shortLines,
          '',
          `✅ Jami: ${completed.length} ta o'yin`,
          `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
        ].join('\n');
      }

      let sent = false;
      try {
        const png = await buildDailyResultsCard(batch, targetDay, idx + 1, chunks.length, completed.length);
        if (png) {
          await tgSendPhotoBuffer(png, caption);
          sent = true;
        }
      } catch {
        sent = false;
      }

      if (!sent) {
        await tgCall('sendMessage', {
          chat_id: CHANNEL_ID,
          text: caption,
          parse_mode: 'HTML',
          disable_web_page_preview: true
        });
      }
      await new Promise((r) => setTimeout(r, 1000));
    }

    state.postedDailyResultsDates.push(targetDay);
    summariesSent++;
  }

  return summariesSent;
}

const ANIMATION_CHANNELS = [
  { id: 'UC3Ad7MMhJ1NHAkYbtgbVJ1Q', name: 'Hamid Sahari' },
  { id: 'UC4SUUloEcrgjsxbmy_rQQXA', name: '442oons' },
  { id: 'UClvow1RFSyeh5CRwRB_m5sA', name: 'B/R Football' }
];

function hasUzbekMarkers(text) {
  const s = String(text || '').trim();
  if (!s) return false;
  return /(?:o['‘’`ʻ]|g['‘’`ʻ]|['‘’`ʻ](?:ning|ga|da|dan|ni|lar|li|lik|si|lari)\b|\b(?:va|uchun|bilan|haqida|qarshi|bo['‘’`ʻ]?ldi|qildi|etdi|jamoa|jamoasi|g['‘’`ʻ]?alaba|o['‘’`ʻ]?yin|kubogi|ligasi|bosqich|murabbiy|murabbiyi|shartnoma|transfer|gol|yutuq|mag['‘’`ʻ]?lub|durang|reyting|mavsum|yil|kecha|bugun|ertaga|uchrashuv|futbol|chempion|raqib|final|yarim|chorak|keyin|oldin|orqali|sifatida)\b)/i.test(s);
}

function looksEnglish(text) {
  const s = String(text || '').trim();
  if (!s) return false;
  const engMatches = s.match(/\b(the|and|or|but|to|in|on|at|of|a|an|is|are|was|were|be|been|being|has|have|had|do|does|did|will|would|could|should|can|may|might|with|for|from|by|as|after|before|over|under|into|about|against|between|during|through|that|this|these|those|very|ago|year|years|night|day|time|period|career|manager|opponents|knockout|discover|relishing|following|happy|really|difficult|his|her|their|its|our|who|what|when|where|why|how|said|says|backs|win|wins|won|lose|lost|beat|beats|draw|clear|points|derby|straight|former|hails|hailed|insisted|admitted|deserved|issues|leaves|joins|signs|faces|sets|reveals)\b/gi);
  const engCount = Array.isArray(engMatches) ? engMatches.length : 0;
  if (engCount >= 2) return true;
  if (hasUzbekMarkers(s)) return false;
  return engCount >= 1;
}

async function translateTextUz(text) {
  const clean = decodeEntities(text || '').trim();
  if (!clean) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=uz&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const out = decodeEntities(data[0].map((s) => s?.[0] || '').join('')).trim();
        if (out && out.toLowerCase() !== clean.toLowerCase()) return out;
      }
    }
  } catch {}
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 450))}&langpair=en|uz`;
    const mmRes = await fetch(mmUrl, { signal: AbortSignal.timeout(10000) });
    if (mmRes.ok) {
      const mmData = await mmRes.json();
      const mmOut = decodeEntities(mmData?.responseData?.translatedText || '').trim();
      if (mmOut && !/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(mmOut) && mmOut.toLowerCase() !== clean.toLowerCase()) {
        return mmOut;
      }
    }
  } catch {}
  return clean;
}

const NOISE_VIDEO_RE = /\b(easter eggs?|references|breakdown|explained|reaction|podcast|tier list|q&a|behind the scenes|making of|live stream|trailer|teaser|christmas|12 days|holiday)\b/i;

async function fetchYoutubeRssVideos(channel) {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channel.id)}`, {
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
    const out = [];
    for (const entry of entries.slice(0, 8)) {
      const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
      const rawTitle = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
      const published = entry.match(/<published>([^<]+)<\/published>/)?.[1]?.trim() || '';
      if (!videoId || !rawTitle) continue;
      const title = decodeEntities(rawTitle);
      if (NOISE_VIDEO_RE.test(title)) continue;
      if (channel.name === 'B/R Football' && !/\b(the champions(?!\s+league)|champions:\s*season)\b/i.test(title)) continue;
      out.push({
        id: videoId,
        channelName: channel.name,
        title,
        published,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        image: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
        fallbackImage: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
      });
    }
    return out;
  } catch {
    return [];
  }
}

function normalizeVideoKey(title) {
  return stripUnsupportedEmojis(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0400-\u04ff]+/gi, ' ')
    .trim();
}

async function tryDownloadMp4(videoUrl) {
  const outPath = path.join(os.tmpdir(), `sz-vid-${Date.now()}.mp4`);
  try {
    await execFileAsync(
      'yt-dlp',
      [
        '--no-playlist',
        '--max-filesize',
        '45M',
        '-f',
        'mp4[filesize<45M]/best[ext=mp4][filesize<45M]/best[ext=mp4]/best',
        '--merge-output-format',
        'mp4',
        '-o',
        outPath,
        videoUrl
      ],
      { timeout: 45000 }
    );
    if (fs.existsSync(outPath)) {
      const stat = fs.statSync(outPath);
      if (stat.size > 10000 && stat.size <= 48 * 1024 * 1024) {
        return fs.readFileSync(outPath);
      }
    }
  } catch {
    // yt-dlp unavailable or blocked; fallback to inline YouTube player message
  } finally {
    try {
      if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    } catch {}
  }
  return null;
}

async function postAnimationVideos(state) {
  const lists = await Promise.all(ANIMATION_CHANNELS.map((ch) => fetchYoutubeRssVideos(ch)));
  const all = lists
    .flat()
    .filter((v) => !state.postedVideoIds.includes(v.id) && !state.postedVideoTitles.includes(normalizeVideoKey(v.title)))
    .sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime());

  const fresh = all.slice(0, 1);
  let count = 0;

  for (const vid of fresh) {
    let uzTitle = (await rewriteVideoTitleWithAI(vid.title, vid.channelName)) || (await translateTextUz(vid.title.replace(/:+$/, '')));
    if (looksEnglish(uzTitle) || uzTitle.toLowerCase().trim() === vid.title.toLowerCase().trim()) {
      uzTitle = await translateTextUz(vid.title.replace(/:+$/, ''));
    }
    if (looksEnglish(uzTitle) || uzTitle.toLowerCase().trim() === vid.title.toLowerCase().trim()) {
      continue;
    }
    const caption = [
      `🎬 <b>${escHtml(uzTitle)}</b>`,
      '',
      `🎨 Manba: <b>${escHtml(vid.channelName)}</b> • Futbol animatsiya`,
      `▶️ <a href="${vid.url}">Videoni tomosha qilish (YouTube)</a>`,
      '',
      `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
    ].join('\n');

    let sent = false;
    let builtCard = false;
    let uploadTimedOut = false;
    try {
      let png = await buildBrandedNewsCard({
        headline: uzTitle,
        image: vid.image,
        category: 'animation'
      });
      if (!png && vid.fallbackImage) {
        png = await buildBrandedNewsCard({
          headline: uzTitle,
          image: vid.fallbackImage,
          category: 'animation'
        });
      }
      if (png) {
        builtCard = true;
        await tgSendPhotoBuffer(png, caption);
        sent = true;
      }
    } catch (err) {
      if (builtCard && !err?.telegramRejected) {
        uploadTimedOut = true;
      }
      sent = false;
    }

    if (!sent && !uploadTimedOut) {
      await tgCall('sendMessage', {
        chat_id: CHANNEL_ID,
        text: caption,
        parse_mode: 'HTML',
        disable_web_page_preview: false
      });
    }

    state.postedVideoIds.push(vid.id);
    state.postedVideoTitles.push(normalizeVideoKey(vid.title));
    count++;
    await new Promise((r) => setTimeout(r, 800));
  }

  return count;
}

async function buildLineupCard(match, homeLineup, awayLineup) {
  let Resvg;
  try {
    ({ Resvg } = await import('@resvg/resvg-js'));
  } catch {
    return null;
  }

  const [homeLogo, awayLogo] = await Promise.all([
    fetchImageAsDataUri(match.homeTeam.logo),
    fetchImageAsDataUri(match.awayTeam.logo)
  ]);

  const badgeText = leagueUz(match.league).toUpperCase();
  const badgeW = Math.max(190, badgeText.length * 13 + 48);
  const badgeX = 1152 - badgeW;

  const homeName = escXml((match.homeTeam.shortName || match.homeTeam.name || '').slice(0, 18));
  const awayName = escXml((match.awayTeam.shortName || match.awayTeam.name || '').slice(0, 18));
  const homeForm = homeLineup?.formation ? `(${escXml(homeLineup.formation)})` : '';
  const awayForm = awayLineup?.formation ? `(${escXml(awayLineup.formation)})` : '';
  const kickoff = match.status?.isLive ? 'JONLI' : formatTashkentTime(match.date);

  const renderPlayers = (starters, xBase) =>
    (starters || []).slice(0, 11).map((p, i) => {
      const y = 290 + i * 44;
      const jersey = escXml(String(p.jersey || '–').slice(0, 3));
      const pName = escXml(decodeEntities(p.name || '').slice(0, 22));
      const pos = escXml(String(p.position || '').slice(0, 4));
      return `
  <rect x="${xBase}" y="${y}" width="510" height="36" rx="9" fill="#111a26" stroke="#1e293b" stroke-width="1"/>
  <rect x="${xBase + 8}" y="${y + 5}" width="40" height="26" rx="7" fill="#10b981" fill-opacity="0.18"/>
  <text x="${xBase + 28}" y="${y + 23}" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="15" font-weight="800">${jersey}</text>
  <text x="${xBase + 60}" y="${y + 24}" fill="#f8fafc" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="700">${pName}</text>
  ${pos ? `<text x="${xBase + 494}" y="${y + 23}" text-anchor="end" fill="#64748b" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="14" font-weight="700">${pos}</text>` : ''}`;
    }).join('\n');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="840" viewBox="0 0 1200 840">
  <defs>
    <radialGradient id="glowTop" cx="50%" cy="0%" r="75%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#070a0f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brandZ" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="840" fill="#070a0f"/>
  <rect width="1200" height="840" fill="url(#glowTop)"/>

  <!-- Top-left Brand Pill -->
  <rect x="48" y="34" width="218" height="54" rx="14" fill="#0b1118" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5"/>
  <g transform="translate(59, 43) scale(0.75)">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0d171f" stroke="#34d399" stroke-opacity="0.65" stroke-width="1.8"/>
    <path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff"/>
    <path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#brandZ)"/>
  </g>
  <text x="108" y="69" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800">SPORT<tspan fill="#10b981">ZONE</tspan></text>

  <!-- Top-right League Pill -->
  <rect x="${badgeX}" y="36" width="${badgeW}" height="48" rx="24" fill="#10b981"/>
  <text x="${badgeX + badgeW / 2}" y="67" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="800">${escXml(badgeText)}</text>

  <!-- Match Header Bar -->
  <rect x="48" y="110" width="1104" height="145" rx="20" fill="#0c131d" stroke="#1e293b" stroke-width="1.5"/>
  <rect x="485" y="122" width="230" height="32" rx="16" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-opacity="0.5" stroke-width="1"/>
  <text x="600" y="143" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="15" font-weight="800" letter-spacing="1">ASOSIY TARKIBLAR</text>

  ${renderCardTeamLogo(homeLogo, 80, 152, 84)}
  <text x="182" y="192" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="28" font-weight="800">${homeName}</text>
  <text x="182" y="224" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="700">${homeForm}</text>

  <rect x="542" y="172" width="116" height="44" rx="12" fill="#070a0f" stroke="#10b981" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="600" y="201" text-anchor="middle" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800">${escXml(kickoff)}</text>

  ${renderCardTeamLogo(awayLogo, 1036, 152, 84)}
  <text x="1018" y="192" text-anchor="end" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="28" font-weight="800">${awayName}</text>
  <text x="1018" y="224" text-anchor="end" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="700">${awayForm}</text>

  <!-- Two Columns of Starters -->
  ${renderPlayers(homeLineup?.starters, 56)}
  ${renderPlayers(awayLineup?.starters, 634)}

  <text x="600" y="810" text-anchor="middle" fill="#34d399" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="1">SPORTZONE.UZ • ASOSIY TARKIBLAR VA JONLI NATIJALAR</text>
</svg>`;

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  return resvg.render().asPng();
}

async function postMatchLineups(state) {
  const [todayRes, upcomingRes, yestRes] = await Promise.all([
    getMatches({ league: 'all', range: 'today', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'upcoming', tz: 'Asia/Tashkent' }),
    getMatches({ league: 'all', range: 'yesterday', tz: 'Asia/Tashkent' })
  ]);

  const nowMs = Date.now();
  const seen = new Set();
  const allCandidates = [...(todayRes.matches || []), ...(upcomingRes.matches || []), ...(yestRes.matches || [])]
    .filter((m) => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      if (state.postedLineups.includes(m.id)) return false;
      if (m.status?.isCompleted) return false;
      const diffMs = new Date(m.date).getTime() - nowMs;
      return m.status?.isLive || (diffMs <= 24 * 3600 * 1000 && diffMs >= -45 * 60 * 1000);
    });

  // Always check live & imminent (<= 2.5h to kickoff) matches first so tomorrow's games never push today's Man City/etc. out of the batch
  const isImminent = (m) => {
    if (m.status?.isLive) return true;
    const diffMs = new Date(m.date).getTime() - nowMs;
    return diffMs <= 2.5 * 3600 * 1000;
  };
  const tier1 = allCandidates
    .filter(isImminent)
    .sort((a, b) => matchPriorityScore(b) - matchPriorityScore(a))
    .slice(0, 32);
  const tier2 = allCandidates
    .filter((m) => !isImminent(m) && !state.postedSquads.includes(m.id))
    .sort((a, b) => matchPriorityScore(b) - matchPriorityScore(a))
    .slice(0, 12);
  const targets = [...tier1, ...tier2];

  if (!targets.length) return 0;

  let posted = 0;
  for (const m of targets) {
    let lineups = [];
    try {
      const detail = await getMatchDetail(m.id, m.league?.slug);
      lineups = Array.isArray(detail?.lineups) ? detail.lineups : [];
    } catch {
      lineups = [];
    }

    const matchTeam = (lu, tm) => {
      const a = String(lu?.teamName || '').toLowerCase();
      const b = String(tm?.name || '').toLowerCase();
      const c = String(tm?.shortName || '').toLowerCase();
      return Boolean(a && ((b && (a.includes(b) || b.includes(a))) || (c && (a.includes(c) || c.includes(a)))));
    };
    const fmtNames = (arr) =>
      (arr || [])
        .map((p) => {
          const parts = decodeEntities(p.name || '').trim().split(/\s+/);
          return parts.length > 1 ? parts[parts.length - 1] : parts[0];
        })
        .filter(Boolean)
        .join(', ');

    const when = m.status?.isLive ? '🔴 JONLI' : `🕒 ${formatTashkentTime(m.date)}`;
    const withStarters = lineups.filter((l) => Array.isArray(l.starters) && l.starters.length >= 7);

    if (withStarters.length) {
      const homeLu = withStarters.find((l) => matchTeam(l, m.homeTeam)) || withStarters[0];
      const awayLu = withStarters.find((l) => l !== homeLu && matchTeam(l, m.awayTeam)) || withStarters.find((l) => l !== homeLu) || null;
      const homeSubs = fmtNames((homeLu?.substitutes || []).slice(0, 10));
      const awaySubs = fmtNames((awayLu?.substitutes || []).slice(0, 10));

      let caption = [
        `📋 <b>RASMIY TARKIB VA ZAXIRA!</b>`,
        '',
        `🏆 ${escHtml(leagueUz(m.league))}`,
        `🏟 "${escHtml(m.homeTeam.shortName)}" — "${escHtml(m.awayTeam.shortName)}" | ${escHtml(when)}`,
        '',
        `🔹 <b>${escHtml(m.homeTeam.shortName)}</b>${homeLu?.formation ? ` (${escHtml(homeLu.formation)})` : ''}: ${escHtml(fmtNames((homeLu?.starters || []).slice(0, 11)))}`,
        ...(homeSubs ? [`💺 <i>Zaxira: ${escHtml(homeSubs)}</i>`] : []),
        ...(awayLu ? ['', `🔸 <b>${escHtml(m.awayTeam.shortName)}</b>${awayLu?.formation ? ` (${escHtml(awayLu.formation)})` : ''}: ${escHtml(fmtNames((awayLu?.starters || []).slice(0, 11)))}`, ...(awaySubs ? [`💺 <i>Zaxira: ${escHtml(awaySubs)}</i>`] : [])] : []),
        '',
        `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
      ].join('\n');

      if (caption.length > 980) {
        caption = [
          `📋 <b>RASMIY TARKIB VA ZAXIRA!</b>`,
          '',
          `🏆 ${escHtml(leagueUz(m.league))}`,
          `🏟 "${escHtml(m.homeTeam.shortName)}" — "${escHtml(m.awayTeam.shortName)}" | ${escHtml(when)}`,
          '',
          ...(homeSubs ? [`🔹 <b>${escHtml(m.homeTeam.shortName)} zaxira:</b> ${escHtml(homeSubs)}`] : []),
          ...(awaySubs ? [`🔸 <b>${escHtml(m.awayTeam.shortName)} zaxira:</b> ${escHtml(awaySubs)}`] : []),
          `🖼 <i>Asosiy 11 talik tarkiblar yuqoridagi rasmda</i>`,
          '',
          `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
        ].join('\n');
      }

      if (caption.length > 980) {
        caption = [
          `📋 <b>RASMIY TARKIBLAR!</b>`,
          '',
          `🏆 ${escHtml(leagueUz(m.league))}`,
          `🏟 "${escHtml(m.homeTeam.shortName)}" — "${escHtml(m.awayTeam.shortName)}" | ${escHtml(when)}`,
          '',
          `🖼 <i>To'liq 11 talik tarkiblar yuqoridagi rasmda</i>`,
          '',
          `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
        ].join('\n');
      }

      let sent = false;
      try {
        const png = await buildLineupCard(m, homeLu, awayLu);
        if (png) {
          await tgSendPhotoBuffer(png, caption);
          sent = true;
        }
      } catch {
        sent = false;
      }

      if (!sent) {
        await tgCall('sendMessage', {
          chat_id: CHANNEL_ID,
          text: caption,
          parse_mode: 'HTML',
          disable_web_page_preview: true
        });
      }

      state.postedLineups.push(m.id);
      posted++;
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }

    const allRosterPlayers = (l) => [...(l?.starters || []), ...(l?.substitutes || [])];
    const withSquad = lineups.filter((l) => allRosterPlayers(l).length >= 10);
    if (withSquad.length && !state.postedSquads.includes(m.id)) {
      const homeSq = withSquad.find((l) => matchTeam(l, m.homeTeam)) || withSquad[0];
      const awaySq = withSquad.find((l) => l !== homeSq && matchTeam(l, m.awayTeam)) || withSquad.find((l) => l !== homeSq) || null;
      const squadMsg = [
        `📝 <b>O'YIN QAYDNOMASI!</b>`,
        '',
        `🏆 ${escHtml(leagueUz(m.league))}`,
        `🏟 "${escHtml(m.homeTeam.shortName)}" — "${escHtml(m.awayTeam.shortName)}" | ${escHtml(when)}`,
        '',
        `🔹 <b>${escHtml(m.homeTeam.shortName)}:</b> ${escHtml(fmtNames(allRosterPlayers(homeSq).slice(0, 26)))}`,
        ...(awaySq ? ['', `🔸 <b>${escHtml(m.awayTeam.shortName)}:</b> ${escHtml(fmtNames(allRosterPlayers(awaySq).slice(0, 26)))}`] : []),
        '',
        `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}">Sayt</a>`
      ].join('\n');

      await tgCall('sendMessage', {
        chat_id: CHANNEL_ID,
        text: squadMsg,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      });
      state.postedSquads.push(m.id);
      posted++;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  return posted;
}

async function hasLiveOrImminentMatches(state) {
  try {
    const res = await getMatches({ league: 'all', range: 'today', tz: 'Asia/Tashkent' });
    const nowMs = Date.now();
    return (res.matches || []).some((m) => {
      if (!isImportantChannelMatch(m) && !state.postedLineups.includes(m.id)) return false;
      if (m.status?.isLive) return true;
      const diffMs = new Date(m.date).getTime() - nowMs;
      return !m.status?.isCompleted && diffMs >= -4 * 60 * 1000 && diffMs <= 4 * 60 * 1000;
    });
  } catch {
    return false;
  }
}

async function main() {
  const startTime = Date.now();
  const watchMode = process.argv.includes('--watch') && !DRY_RUN;
  const state = loadState();
  const tashkent = getTashkentInfo();
  const hourlyKey = `${tashkent.ymd}-${tashkent.hour}`;
  const newsBucketKey = `${tashkent.ymd}-${tashkent.hour}-${Math.floor(tashkent.minute / 10)}`;
  const runHourly = state.lastHourlySyncKey !== hourlyKey;

  const postedKickoffs = await postMatchKickoffs(state);
  const liveStats = await postLiveUpdates(state);
  const postedSchedule = await postScheduleIfDue(state, tashkent);
  const postedLineups = await postMatchLineups(state);
  const postedResults = await postFinishedResults(state);
  const postedDailySummaries = await postDailyResultsSummary(state);
  const postedNews = await postLatestNews(state);
  const postedVideos = runHourly ? await postAnimationVideos(state) : 0;

  if (runHourly) {
    state.lastHourlySyncKey = hourlyKey;
  }
  if (postedNews > 0) {
    state.lastNewsBucketKey = newsBucketKey;
  }

  if (!DRY_RUN) {
    saveState(state);
  }

  console.log('Channel sync complete:', {
    date: tashkent.ymd,
    postedSchedule,
    postedLineups,
    postedKickoffs,
    ...liveStats,
    postedResults,
    postedDailySummaries,
    postedNews,
    postedVideos
  });

  if (watchMode && (await hasLiveOrImminentMatches(state))) {
    for (let cycle = 1; cycle <= 5; cycle++) {
      if (Date.now() - startTime > 200000) break;
      await new Promise((r) => setTimeout(r, 35000));
      if (Date.now() - startTime > 215000) break;
      clearApiCache();
      const wkKickoffs = await postMatchKickoffs(state);
      const wkLive = await postLiveUpdates(state);
      const wkResults = await postFinishedResults(state);
      saveState(state);
      if (wkKickoffs || wkLive.goalsPosted || wkLive.halftimesPosted || wkResults) {
        console.log(`Watch cycle #${cycle}:`, { wkKickoffs, ...wkLive, wkResults });
      }
      if (!(await hasLiveOrImminentMatches(state))) break;
    }
  }
}

main().catch((err) => {
  console.error('Channel poster error:', err);
  process.exit(1);
});
