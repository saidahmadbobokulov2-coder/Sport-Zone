import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getMatches, getNews } from '../lib/sport-api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const STATE_FILE = path.join(ROOT_DIR, '.channel-state.json');
const SITE_URL = 'https://sportzone-web.netlify.app';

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

const CHANNEL_LINK = 'https://t.me/+HQRPzMACrHA0YzRi';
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

    if (art.image && text.length <= 980) {
      try {
        await tgCall('sendPhoto', {
          chat_id: CHANNEL_ID,
          photo: art.image,
          caption: text,
          parse_mode: 'HTML'
        });
      } catch {
        await tgCall('sendMessage', {
          chat_id: CHANNEL_ID,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true
        });
      }
    } else {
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
