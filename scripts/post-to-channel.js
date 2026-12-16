import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getMatches, getNews } from '../lib/sport-api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const STATE_FILE = path.join(ROOT_DIR, '.channel-state.json');
const SITE_URL = 'https://sportzone-web.netlify.app';
const CHANNEL_LINK = 'https://t.me/+HQRPzMACrHA0YzRi';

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
const DRY_RUN = process.argv.includes('--dry-run');

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      return {
        lastScheduleDate: parsed.lastScheduleDate || '',
        postedNewsIds: Array.isArray(parsed.postedNewsIds) ? parsed.postedNewsIds : [],
        postedMatchResults: Array.isArray(parsed.postedMatchResults) ? parsed.postedMatchResults : []
      };
    }
  } catch {}
  return { lastScheduleDate: '', postedNewsIds: [], postedMatchResults: [] };
}

function saveState(state) {
  const trimmed = {
    lastScheduleDate: state.lastScheduleDate,
    postedNewsIds: state.postedNewsIds.slice(-150),
    postedMatchResults: state.postedMatchResults.slice(-150)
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
  return { ymd, hour };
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
    body: JSON.stringify(payload)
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
    body: form
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram sendPhoto (buffer) failed: ${data.description || res.status}`);
  }
  return data;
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
  if (!url) return '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return '';
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${contentType.split(';')[0]};base64,${buf.toString('base64')}`;
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

const NEWS_CATEGORY_BADGE = {
  breaking: 'TEZKOR XABAR',
  transfers: 'TRANSFERLAR',
  'match-reports': "O'YIN SHARHI",
  'champions-league': 'CHEMPIONLAR LIGASI',
  'premier-league': 'PREMIER LIGA',
  'la-liga': 'LA LIGA',
  international: 'XALQARO FUTBOL'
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

  const lines = wrapLines(art.headline, 34, 3);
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
  <rect x="48" y="40" width="290" height="54" rx="14" fill="#0b1118" fill-opacity="0.85" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5"/>
  <g transform="translate(59, 49) scale(0.75)">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0d171f" stroke="#34d399" stroke-opacity="0.65" stroke-width="1.8"/>
    <path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff"/>
    <path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#brandZ)"/>
  </g>
  <text x="108" y="75" fill="#ffffff" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="0.4">SPORT<tspan fill="#10b981">ZONE</tspan></text>
  <text x="242" y="74" fill="#94a3b8" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="17" font-weight="700">| FUTBOL</text>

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

async function postScheduleIfDue(state, tashkent) {
  if (state.lastScheduleDate === tashkent.ymd) return false;
  if (tashkent.hour < 7) return false;

  const { matches } = await getMatches({ league: 'all', range: 'today', tz: 'Asia/Tashkent' });
  const upcoming = (matches || []).filter((m) => m.status?.isScheduled || m.status?.isLive).slice(0, 12);
  if (!upcoming.length) {
    state.lastScheduleDate = tashkent.ymd;
    return false;
  }

  const lines = upcoming.map((m) => {
    const time = m.status?.isLive ? 'JONLI' : formatTashkentTime(m.date);
    return `• <b>${escHtml(m.homeTeam.shortName)} — ${escHtml(m.awayTeam.shortName)}</b> | ${escHtml(time)} <i>(${escHtml(m.league.shortName)})</i>`;
  });

  const text = [
    `⚽ <b>BUGUNGI ASOSIY O'YINLAR (${tashkent.ymd})</b>`,
    `🕒 <i>Toshkent vaqti (UZT +5)</i>`,
    '',
    ...lines,
    '',
    `📊 Jonli natijalar va jadvallar: <a href="${SITE_URL}">SPORTZONE.UZ</a>`
  ].join('\n');

  await tgCall('sendMessage', {
    chat_id: CHANNEL_ID,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true
  });
  state.lastScheduleDate = tashkent.ymd;
  return true;
}

const NEWS_CATEGORY_ICON = {
  breaking: '⚡️',
  transfers: '🔄',
  'match-reports': '⚽️',
  'champions-league': '🏆',
  'premier-league': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'la-liga': '🇪🇸',
  international: '🌍'
};

async function postLatestNews(state) {
  const { articles } = await getNews({ lang: 'uz', limit: 15 });
  const priorityCats = new Set(['transfers', 'champions-league', 'match-reports', 'premier-league', 'la-liga']);
  const candidates = (articles || []).filter((a) => !state.postedNewsIds.includes(a.id) && a.image);
  candidates.sort((a, b) => Number(priorityCats.has(b.category)) - Number(priorityCats.has(a.category)));
  const fresh = candidates.slice(0, 2);
  let count = 0;

  for (const art of fresh) {
    const icon = NEWS_CATEGORY_ICON[art.category] || '⚽️';
    const cleanHeadline = escHtml(art.headline);
    const cleanDesc = art.description ? escHtml(art.description.slice(0, 440)) : '';
    const text = [
      `${icon} <b>${cleanHeadline}</b>`,
      ...(cleanDesc ? ['', `📝 ${cleanDesc}`] : []),
      '',
      `📲 <a href="${CHANNEL_LINK}">SPORTZONE | Futbol</a> • <a href="${SITE_URL}/#news">Sayt</a>`
    ].join('\n');

    let sent = false;
    try {
      const cardPng = await buildBrandedNewsCard(art);
      if (cardPng) {
        await tgSendPhotoBuffer(cardPng, text);
        sent = true;
      }
    } catch {
      sent = false;
    }

    if (!sent && art.image && text.length <= 980) {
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

    if (!sent) {
      await tgCall('sendMessage', {
        chat_id: CHANNEL_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      });
    }

    state.postedNewsIds.push(art.id);
    count++;
    await new Promise((r) => setTimeout(r, 800));
  }
  return count;
}

const TOP_RESULT_LEAGUES = new Set(['eng.1', 'esp.1', 'ita.1', 'ger.1', 'fra.1', 'uefa.champions', 'uefa.europa']);

async function postFinishedResults(state) {
  const { matches } = await getMatches({ league: 'all', range: 'today', status: 'finished', tz: 'Asia/Tashkent' });
  const fresh = (matches || [])
    .filter((m) => m.status?.isCompleted && TOP_RESULT_LEAGUES.has(m.league?.slug) && !state.postedMatchResults.includes(m.id))
    .slice(0, 8);

  if (!fresh.length) return 0;

  const lines = fresh.map((m) => {
    const hs = m.homeTeam.score ?? 0;
    const as = m.awayTeam.score ?? 0;
    return `✅ <b>${escHtml(m.homeTeam.name)} ${hs} : ${as} ${escHtml(m.awayTeam.name)}</b> <i>(${escHtml(m.league.shortName)})</i>`;
  });

  const text = [
    `🏁 <b>YAKUNLANGAN O'YINLAR NATIJALARI</b>`,
    '',
    ...lines,
    '',
    `🏆 Turnir jadvallari: <a href="${SITE_URL}/#standings">SPORTZONE.UZ</a>`
  ].join('\n');

  await tgCall('sendMessage', {
    chat_id: CHANNEL_ID,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true
  });

  for (const m of fresh) {
    state.postedMatchResults.push(m.id);
  }
  return fresh.length;
}

async function main() {
  const state = loadState();
  const tashkent = getTashkentInfo();

  const postedSchedule = await postScheduleIfDue(state, tashkent);
  const postedNews = await postLatestNews(state);
  const postedResults = await postFinishedResults(state);

  if (!DRY_RUN) {
    saveState(state);
  }

  console.log('Channel sync complete:', {
    date: tashkent.ymd,
    postedSchedule,
    postedNews,
    postedResults
  });
}

main().catch((err) => {
  console.error('Channel poster error:', err);
  process.exit(1);
});
