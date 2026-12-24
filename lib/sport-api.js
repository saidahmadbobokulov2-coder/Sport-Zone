// Shared zero-dependency football data service powered by ESPN public endpoints.
// Used by both Netlify Functions (netlify/functions/api.js) and local Node server (server/index.js).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

let __dataRoot = process.cwd();
try {
  if (typeof import.meta !== 'undefined' && import.meta.url) {
    __dataRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  }
} catch {
  __dataRoot = process.cwd();
}
const LOCAL_FEEDBACK_FILE = path.join(__dataRoot, 'data', 'feedback.json');
const TMP_FEEDBACK_FILE = path.join(os.tmpdir(), 'sportzone-feedback.json');

const ESPN_SITE = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
const ESPN_STANDINGS = 'https://site.api.espn.com/apis/v2/sports/soccer';
const ESPN_CORE_PLAYER = 'https://site.web.api.espn.com/apis/common/v3/sports/soccer/athletes';

export const LEAGUES = [
  {
    slug: 'eng.1',
    name: 'Premier League',
    shortName: 'EPL',
    country: 'England',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/23.png'
  },
  {
    slug: 'esp.1',
    name: 'La Liga',
    shortName: 'LAL',
    country: 'Spain',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/15.png'
  },
  {
    slug: 'ita.1',
    name: 'Serie A',
    shortName: 'SER',
    country: 'Italy',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/12.png'
  },
  {
    slug: 'ger.1',
    name: 'Bundesliga',
    shortName: 'BUN',
    country: 'Germany',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/10.png'
  },
  {
    slug: 'fra.1',
    name: 'Ligue 1',
    shortName: 'L1',
    country: 'France',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/9.png'
  },
  {
    slug: 'uefa.champions',
    name: 'UEFA Champions League',
    shortName: 'UCL',
    country: 'Europe',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2.png'
  },
  {
    slug: 'uefa.europa',
    name: 'UEFA Europa League',
    shortName: 'UEL',
    country: 'Europe',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png'
  },
  {
    slug: 'por.1',
    name: 'Primeira Liga',
    shortName: 'POR',
    country: 'Portugal',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/14.png'
  },
  {
    slug: 'ksa.1',
    name: 'Saudi Pro League',
    shortName: 'SPL',
    country: 'Saudi Arabia',
    logo: 'ksa-logo.svg'
  },
  {
    slug: 'usa.1',
    name: 'MLS',
    shortName: 'MLS',
    country: 'USA',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/19.png'
  }
];

const CUP_COMPETITIONS = [
  {
    slug: 'uefa.europa.conf',
    name: 'UEFA Conference League',
    shortName: 'UECL',
    country: 'Europe',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/20296.png'
  },
  {
    slug: 'esp.copa_del_rey',
    name: 'Copa del Rey',
    shortName: 'CDR',
    country: 'Spain',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/80.png'
  },
  {
    slug: 'eng.league_cup',
    name: 'Carabao Cup',
    shortName: 'EFL',
    country: 'England',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/41.png'
  },
  {
    slug: 'eng.fa',
    name: 'FA Cup',
    shortName: 'FAC',
    country: 'England',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/40.png'
  },
  {
    slug: 'ita.coppa_italia',
    name: 'Coppa Italia',
    shortName: 'COP',
    country: 'Italy',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2192.png'
  },
  {
    slug: 'ger.dfb_pokal',
    name: 'DFB Pokal',
    shortName: 'DFB',
    country: 'Germany',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2061.png'
  },
  {
    slug: 'fra.coupe_de_france',
    name: 'Coupe de France',
    shortName: 'CDF',
    country: 'France',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/182.png'
  }
];

function makeIntlBadge(code, bg1, bg2, accent, shape) {
  const safeCode = String(code || 'INTL').slice(0, 5);
  const fs = safeCode.length >= 5 ? 11 : safeCode.length === 4 ? 12.5 : 14;
  let motif = '';
  if (shape === 'trophy') {
    motif = `<path d="M22 14h20v8c0 6-4.5 11-10 11s-10-5-10-11v-8z" fill="${accent}"/><path d="M18 16h4v6c-2.5 0-4-1.8-4-4v-2zm24 0h4v2c0 2.2-1.5 4-4 4v-6z" fill="${accent}" opacity="0.85"/><rect x="29.5" y="32" width="5" height="6" fill="${accent}"/><rect x="25" y="38" width="14" height="3.5" rx="1.5" fill="${accent}"/>`;
  } else if (shape === 'stars') {
    motif = `<circle cx="32" cy="24" r="10.5" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="3.2 3.5"/><circle cx="32" cy="24" r="5" fill="${accent}" opacity="0.9"/>`;
  } else if (shape === 'ribbon') {
    motif = `<path d="M16 18l16-6 16 6v9c0 8-16 13-16 13s-16-5-16-13v-9z" fill="none" stroke="${accent}" stroke-width="2.5"/><path d="M20 21l24 8M20 29l24-8" stroke="#ffffff" stroke-width="2.2" opacity="0.85"/>`;
  } else {
    motif = `<circle cx="32" cy="24" r="10.5" fill="none" stroke="${accent}" stroke-width="2.2"/><ellipse cx="32" cy="24" rx="5" ry="10.5" fill="none" stroke="${accent}" stroke-width="1.6"/><line x1="21.5" y1="24" x2="42.5" y2="24" stroke="${accent}" stroke-width="1.6"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><rect x="2" y="2" width="60" height="60" rx="14" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>${motif}<text x="32" y="54" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="${fs}" font-weight="800" letter-spacing="0.4">${safeCode}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const INTERNATIONAL_LEAGUES = [
  {
    slug: 'uefa.nations',
    name: 'UEFA Nations League',
    shortName: 'UNL',
    country: 'Europe',
    logo: makeIntlBadge('UNL', '#0b2239', '#064e3b', '#38bdf8', 'ribbon')
  },
  {
    slug: 'fifa.world',
    name: 'FIFA World Cup',
    shortName: 'WC',
    country: 'World',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/4.png'
  },
  {
    slug: 'fifa.worldq.afc',
    name: 'WCQ Asia (AFC)',
    shortName: 'WCQ AFC',
    country: 'Asia',
    logo: makeIntlBadge('AFC', '#1e293b', '#065f46', '#fbbf24', 'globe')
  },
  {
    slug: 'fifa.worldq.uefa',
    name: 'WCQ Europe (UEFA)',
    shortName: 'WCQ UEFA',
    country: 'Europe',
    logo: makeIntlBadge('UEFA', '#0f172a', '#1e3a8a', '#60a5fa', 'stars')
  },
  {
    slug: 'fifa.worldq.conmebol',
    name: 'WCQ South America',
    shortName: 'WCQ SA',
    country: 'South America',
    logo: makeIntlBadge('SA', '#064e3b', '#14532d', '#facc15', 'globe')
  },
  {
    slug: 'fifa.worldq.caf',
    name: 'WCQ Africa (CAF)',
    shortName: 'WCQ CAF',
    country: 'Africa',
    logo: makeIntlBadge('CAF', '#14532d', '#7c2d12', '#fbbf24', 'globe')
  },
  {
    slug: 'fifa.worldq.concacaf',
    name: 'WCQ CONCACAF',
    shortName: 'WCQ NA',
    country: 'North America',
    logo: makeIntlBadge('NA', '#0c4a6e', '#1e293b', '#34d399', 'globe')
  },
  {
    slug: 'uefa.euro',
    name: 'UEFA Euro',
    shortName: 'EURO',
    country: 'Europe',
    logo: makeIntlBadge('EURO', '#172554', '#0284c7', '#e2e8f0', 'trophy')
  },
  {
    slug: 'conmebol.america',
    name: 'Copa América',
    shortName: 'COPA',
    country: 'South America',
    logo: makeIntlBadge('COPA', '#0c4a6e', '#1d4ed8', '#fbbf24', 'trophy')
  },
  {
    slug: 'afc.asian.cup',
    name: 'AFC Asian Cup',
    shortName: 'ACUP',
    country: 'Asia',
    logo: makeIntlBadge('ASIA', '#4c1d95', '#9d174d', '#fbbf24', 'trophy')
  },
  {
    slug: 'caf.nations',
    name: 'Africa Cup of Nations',
    shortName: 'AFCON',
    country: 'Africa',
    logo: makeIntlBadge('AFCON', '#064e3b', '#991b1b', '#fbbf24', 'trophy')
  },
  {
    slug: 'concacaf.nations.league',
    name: 'CONCACAF Nations League',
    shortName: 'CNL',
    country: 'North America',
    logo: makeIntlBadge('CNL', '#0f172a', '#0369a1', '#facc15', 'ribbon')
  },
  {
    slug: 'fifa.friendly',
    name: 'International Friendly',
    shortName: 'INTL',
    country: 'World',
    logo: makeIntlBadge('INTL', '#0f172a', '#115e59', '#34d399', 'globe')
  }
];

const VIRTUAL_CUP_META = [
  { slug: 'ksa.super_cup', name: 'Saudi Super Cup', shortName: 'SSC', country: 'Saudi Arabia', logo: makeIntlBadge('KSA', '#064e3b', '#047857', '#fbbf24', 'trophy') },
  { slug: 'ksa.kings.cup', name: "King's Cup", shortName: 'KKC', country: 'Saudi Arabia', logo: makeIntlBadge('KING', '#064e3b', '#14532d', '#facc15', 'trophy') },
  { slug: 'ita.super_cup', name: 'Supercoppa Italiana', shortName: 'SCI', country: 'Italy', logo: makeIntlBadge('ITA', '#0c4a6e', '#1e3a8a', '#34d399', 'trophy') },
  { slug: 'esp.super_cup', name: 'Supercopa de España', shortName: 'SCE', country: 'Spain', logo: makeIntlBadge('ESP', '#7f1d1d', '#991b1b', '#fbbf24', 'trophy') },
  { slug: 'ger.super_cup', name: 'DFL-Supercup', shortName: 'DSC', country: 'Germany', logo: makeIntlBadge('GER', '#1e293b', '#991b1b', '#facc15', 'trophy') },
  { slug: 'fra.super_cup', name: 'Trophée des Champions', shortName: 'TDC', country: 'France', logo: makeIntlBadge('FRA', '#1e3a8a', '#1d4ed8', '#f8fafc', 'trophy') },
  { slug: 'eng.charity', name: 'FA Community Shield', shortName: 'CSH', country: 'England', logo: makeIntlBadge('ENG', '#7f1d1d', '#1e293b', '#fbbf24', 'trophy') },
  { slug: 'por.taca.portugal', name: 'Taça de Portugal', shortName: 'TDP', country: 'Portugal', logo: makeIntlBadge('POR', '#14532d', '#991b1b', '#fbbf24', 'trophy') },
  { slug: 'por.league_cup', name: 'Taça da Liga', shortName: 'TDL', country: 'Portugal', logo: makeIntlBadge('TDL', '#064e3b', '#1e293b', '#34d399', 'trophy') },
  { slug: 'por.super_cup', name: 'Supertaça Cândido de Oliveira', shortName: 'STP', country: 'Portugal', logo: makeIntlBadge('STP', '#7f1d1d', '#064e3b', '#fbbf24', 'trophy') },
  { slug: 'por.2', name: 'Liga Portugal 2', shortName: 'LP2', country: 'Portugal', logo: makeIntlBadge('LP2', '#0f172a', '#14532d', '#94a3b8', 'globe') },
  { slug: 'uefa.super_cup', name: 'UEFA Super Cup', shortName: 'USC', country: 'Europe', logo: makeIntlBadge('USC', '#0f172a', '#0284c7', '#fbbf24', 'trophy') }
];

const ALL_MATCH_COMPETITIONS = [...LEAGUES, ...CUP_COMPETITIONS, ...INTERNATIONAL_LEAGUES];
const LEAGUE_MAP = new Map([...ALL_MATCH_COMPETITIONS, ...VIRTUAL_CUP_META].map((l) => [l.slug, l]));

function resolve365CompSlug(comp) {
  if (!comp) return null;
  const id = Number(comp.id);
  const cid = Number(comp.countryId);
  const nm = String(comp.name || comp.competitionDisplayName || '');
  const lower = nm.toLowerCase();
  const byId = {
    7: 'eng.1', 11: 'esp.1', 17: 'ita.1', 25: 'ger.1', 35: 'fra.1',
    572: 'uefa.champions', 573: 'uefa.europa', 7082: 'uefa.europa.conf',
    104: 'usa.1', 73: 'por.1', 75: 'por.2',
    37: 'fra.coupe_de_france', 10: 'eng.fa', 14: 'eng.league_cup',
    13: 'esp.copa_del_rey', 20: 'ita.coppa_italia', 28: 'ger.dfb_pokal',
    649: 'ksa.1', 6164: 'ksa.super_cup', 650: 'ksa.kings.cup',
    7016: 'uefa.nations', 571: 'fifa.world', 570: 'fifa.friendly', 681: 'fifa.friendly',
    132: 'conmebol.america', 167: 'caf.nations'
  };
  let slug = byId[id] || null;
  if (/super\s*cup|supercop|superta/i.test(lower)) {
    if (cid === 122 || /saudi/i.test(lower) || slug === 'ksa.1') slug = 'ksa.super_cup';
    else if (cid === 2 || /span|espa/i.test(lower)) slug = 'esp.super_cup';
    else if (cid === 3 || /ital/i.test(lower)) slug = 'ita.super_cup';
    else if (cid === 4 || /germ/i.test(lower)) slug = 'ger.super_cup';
    else if (cid === 5 || /fran/i.test(lower)) slug = 'fra.super_cup';
    else if (cid === 11 || /portug|superta/i.test(lower)) slug = 'por.super_cup';
    else if (/uefa/i.test(lower)) slug = 'uefa.super_cup';
  }
  if (!slug && cid === 1 && /community\s*shield/i.test(lower)) slug = 'eng.charity';
  if (!slug && cid === 5 && /troph/i.test(lower)) slug = 'fra.super_cup';
  if (!slug && cid === 122) {
    if (/king/i.test(lower)) slug = 'ksa.kings.cup';
    else if (/pro/i.test(lower)) slug = 'ksa.1';
  }
  if (!slug && cid === 11) {
    if (/ta[çc]a da liga|allianz|league cup/i.test(lower)) slug = 'por.league_cup';
    else if (/ta[çc]a|cup/i.test(lower)) slug = 'por.taca.portugal';
    else if (/primeira|liga portugal/i.test(lower)) slug = 'por.1';
  }
  return slug;
}
const cache = new Map();
export function clearApiCache() {
  cache.clear();
}
const translationCache = new Map();
const playerPhotoCache = new Map();
const TRANSLATION_TTL_MS = 60 * 60 * 1000;
const PHOTO_TTL_MS = 2 * 60 * 60 * 1000;
const SUPPORTED_NEWS_LANGS = new Set(['uz', 'ru', 'en']);

function normalizeNewsLang(lang) {
  const code = String(lang || 'en').toLowerCase().trim();
  return SUPPORTED_NEWS_LANGS.has(code) ? code : 'en';
}

function getCachedTranslation(lang, text) {
  const key = `${lang}:${text}`;
  const hit = translationCache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }
  if (hit) translationCache.delete(key);
  return null;
}

function setCachedTranslation(lang, text, value) {
  if (!text || !value) return;
  if (translationCache.size > 2000) {
    const firstKey = translationCache.keys().next().value;
    if (firstKey) translationCache.delete(firstKey);
  }
  translationCache.set(`${lang}:${text}`, {
    value,
    expiresAt: Date.now() + TRANSLATION_TTL_MS
  });
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/gi, '&');
}

async function fetchGoogleTranslate(text, targetLang) {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`Translate HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data?.[0])) throw new Error('Invalid translate payload');
    return decodeHtmlEntities(
      data[0].map((seg) => (Array.isArray(seg) ? seg[0] || '' : '')).join('')
    );
  } finally {
    clearTimeout(timer);
  }
}

async function fetchMyMemoryTranslate(text, targetLang) {
  const url =
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${encodeURIComponent(targetLang)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const data = await res.json();
    const out = data?.responseData?.translatedText || '';
    if (!out || /MYMEMORY WARNING/i.test(out)) throw new Error('MyMemory unavailable');
    return decodeHtmlEntities(out);
  } finally {
    clearTimeout(timer);
  }
}

async function translateSingleText(text, targetLang) {
  const cached = getCachedTranslation(targetLang, text);
  if (cached) return cached;
  try {
    const out = (await fetchGoogleTranslate(text, targetLang)).trim();
    if (out) {
      setCachedTranslation(targetLang, text, out);
      return out;
    }
  } catch {
    // Fallback to MyMemory
  }
  try {
    const out2 = (await fetchMyMemoryTranslate(text, targetLang)).trim();
    if (out2) {
      setCachedTranslation(targetLang, text, out2);
      return out2;
    }
  } catch {
    // Keep original text
  }
  return text;
}

async function translateBatchTexts(texts, targetLang) {
  const lang = normalizeNewsLang(targetLang);
  if (lang === 'en' || !texts.length) return texts;

  const cleanInputs = texts.map((t) => String(t || '').replace(/\r?\n+/g, ' ').trim());
  const results = cleanInputs.slice();
  const pendingMap = new Map();

  cleanInputs.forEach((txt, idx) => {
    if (!txt) return;
    const hit = getCachedTranslation(lang, txt);
    if (hit) {
      results[idx] = hit;
    } else {
      if (!pendingMap.has(txt)) pendingMap.set(txt, []);
      pendingMap.get(txt).push(idx);
    }
  });

  const uniqueTexts = Array.from(pendingMap.keys());
  if (!uniqueTexts.length) return results;

  const chunks = [];
  let current = [];
  let currentLen = 0;
  for (const txt of uniqueTexts) {
    const est = encodeURIComponent(txt).length + 6;
    if (current.length && (current.length >= 10 || currentLen + est > 1800)) {
      chunks.push(current);
      current = [];
      currentLen = 0;
    }
    current.push(txt);
    currentLen += est;
  }
  if (current.length) chunks.push(current);

  await Promise.allSettled(
    chunks.map(async (chunk) => {
      try {
        const joined = chunk.join('\n');
        const translated = await fetchGoogleTranslate(joined, lang);
        const lines = translated.split(/\r?\n/);
        if (lines.length === chunk.length) {
          chunk.forEach((orig, i) => {
            const val = (lines[i] || '').trim() || orig;
            setCachedTranslation(lang, orig, val);
            for (const targetIdx of pendingMap.get(orig) || []) {
              results[targetIdx] = val;
            }
          });
          return;
        }
      } catch {
        // Fall back to per-item translation below
      }

      await Promise.allSettled(
        chunk.map(async (orig) => {
          const val = await translateSingleText(orig, lang);
          for (const targetIdx of pendingMap.get(orig) || []) {
            results[targetIdx] = val;
          }
        })
      );
    })
  );

  return results;
}

async function translateArticles(articles, lang) {
  const targetLang = normalizeNewsLang(lang);
  if (targetLang === 'en' || !articles.length) return articles;

  const texts = [];
  articles.forEach((a) => {
    texts.push(a.headline || '');
    texts.push(a.description || '');
  });

  const translated = await translateBatchTexts(texts, targetLang);
  return articles.map((a, idx) => ({
    ...a,
    headline: translated[idx * 2] || a.headline,
    description: translated[idx * 2 + 1] || a.description,
    lang: targetLang
  }));
}

async function fetchJsonCached(url, ttlMs = 30000) {
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && hit.expiresAt > now) {
    return hit.data;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json'
      },
      signal: controller.signal
    });
    if (!res.ok) {
      throw new Error(`Upstream error (${res.status})`);
    }
    const data = await res.json();
    cache.set(url, { data, expiresAt: now + ttlMs });
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function getLeagueMeta(slug, fallbackName) {
  return (
    LEAGUE_MAP.get(slug) || {
      slug,
      name: fallbackName || slug,
      shortName: slug.toUpperCase(),
      country: '',
      logo: ''
    }
  );
}

function formatYmd(dateObj, timeZone = 'Asia/Tashkent') {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(dateObj);
    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    return `${map.year}-${map.month}-${map.day}`;
  } catch {
    return dateObj.toISOString().slice(0, 10);
  }
}

function shiftYmd(ymd, deltaDays) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function mapStatus(statusObj) {
  const type = statusObj?.type || {};
  const state = type.state || '';
  const name = String(type.name || '').toUpperCase();
  const detail = String(type.shortDetail || type.detail || '').toUpperCase();

  const isLive = state === 'in';
  const isCompleted = state === 'post';
  const isScheduled = state === 'pre';
  const isHalftime =
    isLive && (name.includes('HALFTIME') || detail === 'HT' || detail.includes('HALF'));

  let code = 'unknown';
  if (isLive) code = 'live';
  else if (name.includes('POSTPONED')) code = 'postponed';
  else if (name.includes('CANCELED') || name.includes('CANCELLED')) code = 'cancelled';
  else if (isCompleted) {
    if (name.includes('PEN') || detail.includes('PEN')) code = 'ft_pen';
    else if (name.includes('AET') || detail.includes('AET')) code = 'ft_aet';
    else code = 'finished';
  } else if (isScheduled) {
    code = 'scheduled';
  }

  return {
    isLive,
    isHalftime,
    isScheduled,
    isCompleted,
    displayClock: statusObj?.displayClock || type.shortDetail || '',
    code
  };
}

function isPlaceholderLogoUrl(url) {
  return !url || /default[-_]?team|default\.png|no[-_]?logo|placeholder|blank\.(png|gif|svg)/i.test(String(url));
}

function pickLogo(teamObj) {
  if (!teamObj) return '';
  if (teamObj.logo && !isPlaceholderLogoUrl(teamObj.logo)) return teamObj.logo;
  if (Array.isArray(teamObj.logos)) {
    const valid = teamObj.logos.find((l) => l && l.href && !isPlaceholderLogoUrl(l.href));
    if (valid) return valid.href;
  }
  return '';
}

function parseScore(val, isScheduled) {
  if (isScheduled || val === undefined || val === null || val === '') return null;
  const raw = typeof val === 'object' ? (val.value ?? val.displayValue) : val;
  if (raw === undefined || raw === null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : raw;
}

function normalizeCompetitor(comp, isScheduled) {
  const team = comp?.team || {};
  return {
    id: String(team.id || comp?.id || ''),
    name: team.displayName || team.name || 'Team',
    shortName: team.shortDisplayName || team.abbreviation || team.name || 'Team',
    logo: pickLogo(team),
    score: parseScore(comp?.score, isScheduled),
    winner: Boolean(comp?.winner)
  };
}

function normalizeEvent(ev, leagueSlug, leagueName) {
  const comp = ev?.competitions?.[0] || {};
  const competitors = comp.competitors || [];
  const homeRaw = competitors.find((c) => c.homeAway === 'home') || competitors[0] || {};
  const awayRaw = competitors.find((c) => c.homeAway === 'away') || competitors[1] || {};
  const status = mapStatus(comp.status || ev.status);
  const meta = getLeagueMeta(leagueSlug, leagueName);

  const scoreboardGoals = (comp.details || [])
    .filter((d) => Boolean(d?.scoringPlay) || String(d?.type?.text || '').toLowerCase().includes('goal'))
    .map((d) => {
      const ath = (d.athletesInvolved || [])[0] || {};
      const typeText = String(d?.type?.text || '').toLowerCase();
      return {
        category: 'goal',
        teamId: String(d?.team?.id || ''),
        clock: d?.clock?.displayValue || '',
        player: ath.displayName || ath.shortName || ath.fullName || '',
        isPenalty: Boolean(d?.penaltyKick) || typeText.includes('penalty'),
        isOwnGoal: Boolean(d?.ownGoal) || typeText.includes('own goal'),
        assist: ''
      };
    });

  return {
    id: String(ev.id),
    date: ev.date || comp.date || '',
    league: {
      slug: meta.slug,
      name: meta.name,
      shortName: meta.shortName,
      logo: meta.logo
    },
    venue: comp.venue
      ? {
          name: comp.venue.fullName || comp.venue.shortName || '',
          city: comp.venue.address?.city || ''
        }
      : null,
    status,
    homeTeam: normalizeCompetitor(homeRaw, status.isScheduled),
    awayTeam: normalizeCompetitor(awayRaw, status.isScheduled),
    goals: scoreboardGoals
  };
}

function buildDatesParam({ range, date, tz, wideSingleLeague }) {
  const today = formatYmd(new Date(), tz || 'Asia/Tashkent');
  if (date) {
    return date.replace(/-/g, '');
  }
  switch (range) {
    case 'yesterday':
      return shiftYmd(today, -1).replace(/-/g, '');
    case 'tomorrow':
      return shiftYmd(today, 1).replace(/-/g, '');
    case 'upcoming':
      return `${today.replace(/-/g, '')}-${shiftYmd(today, wideSingleLeague ? 60 : 7).replace(/-/g, '')}`;
    case 'results':
      return `${shiftYmd(today, wideSingleLeague ? -45 : -7).replace(/-/g, '')}-${today.replace(/-/g, '')}`;
    case 'intl':
      return `${today.replace(/-/g, '')}-${shiftYmd(today, 60).replace(/-/g, '')}`;
    case 'today':
    default:
      return today.replace(/-/g, '');
  }
}

export async function getMatches(params = {}) {
  const leagueParam = params.league || 'all';
  const statusFilter = params.status || 'all';
  const range = params.range || 'today';
  const tz = params.tz || 'Asia/Tashkent';
  const todayYmd = formatYmd(new Date(), tz);
  const wideSingleLeague = Boolean(!params.date && leagueParam !== 'all');
  const dates = buildDatesParam({
    range,
    date: params.date || '',
    tz,
    wideSingleLeague
  });

  const targetSlugs =
    leagueParam === 'all' ? ALL_MATCH_COMPETITIONS.map((l) => l.slug) : [leagueParam];

  async function fetchScoreboards(dateQueries) {
    const tasks = [];
    for (const slug of targetSlugs) {
      for (const dq of dateQueries) {
        tasks.push(
          (async () => {
            const url = dq
              ? `${ESPN_SITE}/${encodeURIComponent(slug)}/scoreboard?dates=${dq}&limit=200`
              : `${ESPN_SITE}/${encodeURIComponent(slug)}/scoreboard?limit=200`;
            const data = await fetchJsonCached(url, 30000);
            const lName = data?.leagues?.[0]?.name || slug;
            const events = data?.events || [];
            return events.map((ev) => normalizeEvent(ev, slug, lName));
          })()
        );
      }
    }
    const settled = await Promise.allSettled(tasks);
    const seen = new Set();
    const list = [];
    let ok = 0;
    for (const r of settled) {
      if (r.status === 'fulfilled') {
        ok++;
        for (const m of r.value) {
          if (!seen.has(m.id)) {
            seen.add(m.id);
            list.push(m);
          }
        }
      }
    }
    return { ok, list };
  }

  let initialQueries = [dates];
  if (!params.date && range === 'intl') {
    initialQueries = [
      '',
      `${shiftYmd(todayYmd, -40).replace(/-/g, '')}-${todayYmd.replace(/-/g, '')}`,
      `${todayYmd.replace(/-/g, '')}-${shiftYmd(todayYmd, 40).replace(/-/g, '')}`,
      '20261006-20261016',
      '20261110-20261120',
      '20261215-20261231',
      '20270101-20270131',
      '20270320-20270403',
      '20270604-20270618'
    ];
  } else if (!params.date && wideSingleLeague && range === 'upcoming') {
    initialQueries = [
      '',
      `${todayYmd.replace(/-/g, '')}-${shiftYmd(todayYmd, 45).replace(/-/g, '')}`,
      '20270320-20270403',
      '20270604-20270618'
    ];
  } else if (!params.date && wideSingleLeague && range === 'results') {
    initialQueries = ['', dates, '20261110-20261120'];
  }

  const INTL_365_IDS = {
    'uefa.nations': ['7016'],
    'fifa.world': ['571'],
    'fifa.friendly': ['570', '681'],
    'conmebol.america': ['132'],
    'caf.nations': ['167']
  };

  async function fetch365FixturesForSlugs(slugs) {
    if (params.date || (range !== 'intl' && !(wideSingleLeague && (range === 'upcoming' || range === 'results')))) return [];
    const compIds = [];
    const idToSlug = {};
    for (const s of slugs) {
      for (const cid of INTL_365_IDS[s] || []) {
        compIds.push(cid);
        idToSlug[cid] = s;
      }
    }
    if (!compIds.length) return [];
    const headers365 = {
      Accept: 'application/json, text/plain, */*',
      Origin: 'https://www.365scores.com',
      Referer: 'https://www.365scores.com/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36'
    };
    const endpoints = [];
    if (range === 'intl' || range === 'upcoming') {
      endpoints.push(`https://webws.365scores.com/web/games/fixtures/?appTypeId=5&langId=1&timezoneName=${encodeURIComponent(tz)}&userCountryId=1&competitions=${compIds.join(',')}`);
    }
    if (range === 'intl' || range === 'results') {
      endpoints.push(`https://webws.365scores.com/web/games/results/?appTypeId=5&langId=1&timezoneName=${encodeURIComponent(tz)}&userCountryId=1&competitions=${compIds.join(',')}`);
    }
    const settled = await Promise.allSettled(
      endpoints.map((ep) =>
        fetch(ep, { signal: AbortSignal.timeout(4000), headers: headers365 })
          .then((r) => (r.ok ? r.json() : {}))
      )
    );
    const out = [];
    const seen365 = new Set();
    for (const res of settled) {
      if (res.status !== 'fulfilled') continue;
      for (const g of res.value?.games || []) {
        if (!g?.id || seen365.has(g.id)) continue;
        seen365.add(g.id);
        const mappedSlug = idToSlug[String(g.competitionId)] || slugs[0];
        const meta = getLeagueMeta(mappedSlug, g.competitionDisplayName);
        const h = g.homeCompetitor || {};
        const a = g.awayCompetitor || {};
        const logo365 = (tm) => tm?.id
          ? `https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v${tm.imageVersion || 1}/Competitors/${tm.id}`
          : '';
        const sg = Number(g.statusGroup);
        const isLive = sg === 3;
        const isCompleted = sg === 4;
        const isScheduled = !isLive && !isCompleted;
        out.push({
          id: `365_${g.id}`,
          date: g.startTime || '',
          league: { slug: meta.slug, name: meta.name, shortName: meta.shortName, logo: meta.logo },
          venue: g.venue ? { name: g.venue.name || '', city: '' } : null,
          status: {
            isLive,
            isHalftime: false,
            isScheduled,
            isCompleted,
            displayClock: g.gameTimeDisplay || (isCompleted ? 'FT' : ''),
            code: isLive ? 'live' : isCompleted ? 'finished' : 'scheduled'
          },
          homeTeam: {
            id: String(h.id || ''),
            name: h.name || h.longName || 'Home',
            shortName: h.shortName || h.symbolicName || h.name || 'Home',
            logo: logo365(h),
            score: !isScheduled && h.score != null && Number(h.score) >= 0 ? Number(h.score) : null,
            winner: Boolean(h.isWinner)
          },
          awayTeam: {
            id: String(a.id || ''),
            name: a.name || a.longName || 'Away',
            shortName: a.shortName || a.symbolicName || a.name || 'Away',
            logo: logo365(a),
            score: !isScheduled && a.score != null && Number(a.score) >= 0 ? Number(a.score) : null,
            winner: Boolean(a.isWinner)
          },
          goals: []
        });
      }
    }
    return out;
  }

  async function fetchSofaScoreUpcomingForSlugs(slugs) {
    if (params.date || (range !== 'intl' && !(wideSingleLeague && range === 'upcoming'))) return [];
    if (slugs.length > 3) return [];
    const headers = {
      Accept: 'application/json, text/plain, */*',
      Origin: 'https://www.sofascore.com',
      Referer: 'https://www.sofascore.com/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36'
    };
    const results = await Promise.allSettled(
      slugs.map(async (slug) => {
        const utId = LEADER_COMP_SOFASCORE_MAP[slug];
        if (!utId) return [];
        const sRes = await fetch(`https://api.sofascore.com/api/v1/unique-tournament/${utId}/seasons`, {
          signal: AbortSignal.timeout(2500),
          headers
        });
        if (!sRes.ok) return [];
        const sData = await sRes.json();
        const sId = sData?.seasons?.[0]?.id;
        if (!sId) return [];
        const evRes = await fetch(`https://api.sofascore.com/api/v1/unique-tournament/${utId}/season/${sId}/events/next/0`, {
          signal: AbortSignal.timeout(2500),
          headers
        });
        if (!evRes.ok) return [];
        const evData = await evRes.json();
        const events = Array.isArray(evData?.events) ? evData.events : [];
        const meta = getLeagueMeta(slug);
        return events.slice(0, 20).map((ev) => {
          const stType = String(ev?.status?.type || '').toLowerCase();
          const isLive = stType === 'inprogress';
          const isCompleted = stType === 'finished';
          const isScheduled = !isLive && !isCompleted;
          const h = ev.homeTeam || {};
          const a = ev.awayTeam || {};
          return {
            id: `sofa_${ev.id}`,
            date: ev.startTimestamp ? new Date(ev.startTimestamp * 1000).toISOString() : '',
            league: { slug: meta.slug, name: meta.name, shortName: meta.shortName, logo: meta.logo },
            venue: null,
            status: {
              isLive,
              isHalftime: false,
              isScheduled,
              isCompleted,
              displayClock: isCompleted ? 'FT' : '',
              code: isLive ? 'live' : isCompleted ? 'finished' : 'scheduled'
            },
            homeTeam: {
              id: String(h.id || ''),
              name: h.name || 'Home',
              shortName: h.shortName || h.name || 'Home',
              logo: h.id ? `https://api.sofascore.app/api/v1/team/${h.id}/image` : '',
              score: !isScheduled && ev.homeScore?.current != null ? Number(ev.homeScore.current) : null,
              winner: Number(ev.winnerCode) === 1
            },
            awayTeam: {
              id: String(a.id || ''),
              name: a.name || 'Away',
              shortName: a.shortName || a.name || 'Away',
              logo: a.id ? `https://api.sofascore.app/api/v1/team/${a.id}/image` : '',
              score: !isScheduled && ev.awayScore?.current != null ? Number(ev.awayScore.current) : null,
              winner: Number(ev.winnerCode) === 2
            },
            goals: []
          };
        });
      })
    );
    const out = [];
    for (const r of results) {
      if (r.status === 'fulfilled') out.push(...r.value);
    }
    return out;
  }

  async function fetchUefaNationsUpcoming() {
    if (params.date || (!targetSlugs.includes('uefa.nations')) || (range !== 'intl' && !(wideSingleLeague && range === 'upcoming'))) return [];
    try {
      const [uefaRes, stData] = await Promise.all([
        fetch('https://match.uefa.com/v5/matches?competitionId=2014&seasonYear=2027&status=UPCOMING&offset=0&limit=60&order=ASC', {
          signal: AbortSignal.timeout(3500),
          headers: {
            Accept: 'application/json, text/plain, */*',
            Origin: 'https://www.uefa.com',
            Referer: 'https://www.uefa.com/',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36'
          }
        }).catch(() => null),
        getStandings('uefa.nations').catch(() => null)
      ]);
      if (!uefaRes || !uefaRes.ok) return [];
      const raw = await uefaRes.json().catch(() => null);
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.matches) ? raw.matches : [];
      if (!list.length) return [];

      const espnTeams = (stData?.tables || []).flatMap((tb) => (tb?.rows || []).map((r) => r.team)).filter(Boolean);
      const normName = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const findEspnTeam = (nm) => {
        const key = normName(nm);
        return espnTeams.find((t) => {
          const a = normName(t.name);
          const b = normName(t.shortName);
          return a === key || b === key || a.includes(key) || key.includes(a);
        });
      };

      const meta = getLeagueMeta('uefa.nations', 'UEFA Nations League');
      return list
        .filter((m) => m?.homeTeam && m?.awayTeam && m?.kickOffTime?.dateTime)
        .map((m) => {
          const hName = m.homeTeam.internationalName || m.homeTeam.mediumName || 'Home';
          const aName = m.awayTeam.internationalName || m.awayTeam.mediumName || 'Away';
          const hEspn = findEspnTeam(hName);
          const aEspn = findEspnTeam(aName);
          const hCc = String(m.homeTeam.countryCode || '').toLowerCase();
          const aCc = String(m.awayTeam.countryCode || '').toLowerCase();
          const stUpper = String(m.status || 'UPCOMING').toUpperCase();
          const isLive = stUpper === 'LIVE';
          const isCompleted = stUpper === 'FINISHED';
          const isScheduled = !isLive && !isCompleted;
          return {
            id: `uefa_${m.id}`,
            date: m.kickOffTime.dateTime,
            league: { slug: meta.slug, name: meta.name, shortName: meta.shortName, logo: meta.logo },
            venue: m.stadium?.translations?.name?.EN ? { name: m.stadium.translations.name.EN, city: m.stadium.city?.translations?.name?.EN || '' } : null,
            status: {
              isLive,
              isHalftime: false,
              isScheduled,
              isCompleted,
              displayClock: isCompleted ? 'FT' : '',
              code: isLive ? 'live' : isCompleted ? 'finished' : 'scheduled'
            },
            homeTeam: {
              id: hEspn?.id || String(m.homeTeam.id || ''),
              name: hName,
              shortName: hEspn?.shortName || hName,
              logo: hEspn?.logo || m.homeTeam.logoUrl || (hCc.length === 2 ? `https://flagcdn.com/w80/${hCc}.png` : ''),
              score: !isScheduled && m.score?.total?.home != null ? Number(m.score.total.home) : null,
              winner: false
            },
            awayTeam: {
              id: aEspn?.id || String(m.awayTeam.id || ''),
              name: aName,
              shortName: aEspn?.shortName || aName,
              logo: aEspn?.logo || m.awayTeam.logoUrl || (aCc.length === 2 ? `https://flagcdn.com/w80/${aCc}.png` : ''),
              score: !isScheduled && m.score?.total?.away != null ? Number(m.score.total.away) : null,
              winner: false
            },
            goals: []
          };
        });
    } catch {
      return [];
    }
  }

  async function fetchEspnTeamUpcomingForSlugs(slugs) {
    if (params.date || (range !== 'intl' && !(wideSingleLeague && range === 'upcoming'))) return [];
    if (slugs.length > 2) return [];
    const targetSlug = slugs[0];
    if (!targetSlug) return [];
    try {
      const lookupSlug = targetSlug === 'fifa.friendly' ? 'uefa.nations' : targetSlug;
      const stData = await getStandings(lookupSlug).catch(() => null);
      const teamList = (stData?.tables || []).flatMap((tb) => (tb?.rows || []).map((r) => r.team)).filter((t) => t && t.id).slice(0, 8);
      if (!teamList.length) return [];
      const schedSlug = targetSlug === 'fifa.friendly' ? 'all' : targetSlug;
      const nowCut = Date.now() - 12 * 3600 * 1000;
      const resList = await Promise.allSettled(
        teamList.map((tm) =>
          fetchJsonCached(`${ESPN_SITE}/${encodeURIComponent(schedSlug)}/teams/${encodeURIComponent(tm.id)}/schedule`, 300000)
        )
      );
      const seen = new Set();
      const out = [];
      for (const r of resList) {
        if (r.status !== 'fulfilled') continue;
        for (const ev of r.value?.events || []) {
          const evMs = new Date(ev.date || 0).getTime();
          const stState = ev?.competitions?.[0]?.status?.type?.state || ev?.status?.type?.state || '';
          if (stState !== 'pre' && stState !== 'in' && (!evMs || evMs < nowCut)) continue;
          const evLeagueSlug = ev?.league?.slug || targetSlug;
          if (targetSlug !== 'fifa.friendly' && evLeagueSlug && evLeagueSlug !== targetSlug) continue;
          if (seen.has(String(ev.id))) continue;
          seen.add(String(ev.id));
          out.push(normalizeEvent(ev, targetSlug, ev?.league?.name || targetSlug));
        }
      }
      return out;
    } catch {
      return [];
    }
  }

  async function fetch365AllscoresRange() {
    if (range === 'intl') return [];
    const format365D = (ymd) => {
      const [y, m, d] = ymd.split('-');
      return `${d}/${m}/${y}`;
    };
    let sYmd = params.date || todayYmd;
    let eYmd = params.date || todayYmd;
    if (!params.date) {
      if (range === 'yesterday') { sYmd = shiftYmd(todayYmd, -1); eYmd = sYmd; }
      else if (range === 'tomorrow') { sYmd = shiftYmd(todayYmd, 1); eYmd = sYmd; }
      else if (range === 'upcoming') { sYmd = todayYmd; eYmd = shiftYmd(todayYmd, wideSingleLeague ? 30 : 7); }
      else if (range === 'results') { sYmd = shiftYmd(todayYmd, -7); eYmd = todayYmd; }
    }
    const map365Comp = (comp) => {
      if (!comp) return null;
      const slug = resolve365CompSlug(comp);
      if (!slug) return null;
      if (leagueParam !== 'all') {
        const allowCountryCup =
          (leagueParam === 'ksa.1' && slug.startsWith('ksa.')) ||
          (leagueParam === 'por.1' && slug.startsWith('por.')) ||
          (leagueParam === 'ita.1' && slug === 'ita.super_cup') ||
          (leagueParam === 'esp.1' && slug === 'esp.super_cup') ||
          (leagueParam === 'ger.1' && slug === 'ger.super_cup') ||
          (leagueParam === 'fra.1' && slug === 'fra.super_cup') ||
          (leagueParam === 'eng.1' && slug === 'eng.charity');
        if (!targetSlugs.includes(slug) && !allowCountryCup) return null;
      }
      const meta = getLeagueMeta(slug, comp.name || slug);
      return { slug, name: meta.name, shortName: meta.shortName, logo: meta.logo };
    };
    try {
      const url = `https://webws.365scores.com/web/games/allscores/?appTypeId=5&langId=1&timezoneName=${encodeURIComponent(tz)}&userCountryId=1&startDate=${format365D(sYmd)}&endDate=${format365D(eYmd)}&onlyMajorGames=false`;
      const data = await fetchJsonCached(url, 30000);
      const compsById = new Map((data?.competitions || []).map((c) => [c.id, c]));
      const out = [];
      for (const g of data?.games || []) {
        const compInfo = map365Comp(compsById.get(g.competitionId));
        if (!compInfo) continue;
        const localDay = formatYmd(new Date(g.startTime || 0), tz);
        if (localDay < sYmd || localDay > eYmd) continue;
        const sg = Number(g.statusGroup);
        const stTxt = String(g.statusText || '').toLowerCase();
        const isLive = sg === 3;
        const isCompleted = sg === 4;
        const isScheduled = !isLive && !isCompleted;
        const isHalftime = isLive && (stTxt.includes('half') || stTxt === 'ht');
        const h = g.homeCompetitor || {};
        const a = g.awayCompetitor || {};
        const logo365 = (tm) => tm?.id
          ? `https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v${tm.imageVersion || 1}/Competitors/${tm.id}`
          : '';
        out.push({
          id: `365_${g.id}`,
          date: g.startTime || '',
          league: compInfo,
          venue: g.venue ? { name: g.venue.name || '', city: '' } : null,
          status: {
            isLive,
            isHalftime,
            isScheduled,
            isCompleted,
            displayClock: g.gameTimeDisplay || (isLive && g.gameTime > 0 ? `${g.gameTime}'` : (isCompleted ? 'FT' : '')),
            code: isLive ? (isHalftime ? 'halftime' : 'live') : isCompleted ? 'finished' : 'scheduled'
          },
          homeTeam: {
            id: String(h.id || ''),
            name: h.name || h.longName || 'Home',
            shortName: h.shortName || h.symbolicName || h.name || 'Home',
            logo: logo365(h),
            score: !isScheduled && h.score != null && Number(h.score) >= 0 ? Number(h.score) : null,
            winner: Boolean(h.isWinner)
          },
          awayTeam: {
            id: String(a.id || ''),
            name: a.name || a.longName || 'Away',
            shortName: a.shortName || a.symbolicName || a.name || 'Away',
            logo: logo365(a),
            score: !isScheduled && a.score != null && Number(a.score) >= 0 ? Number(a.score) : null,
            winner: Boolean(a.isWinner)
          },
          goals: []
        });
      }
      return out;
    } catch {
      return [];
    }
  }

  let [{ ok: fulfilledCount, list: matches }, extra365All, extra365Fixtures, extraSofaFixtures, extraUefaFixtures, extraTeamSchedFixtures] = await Promise.all([
    fetchScoreboards(initialQueries),
    fetch365AllscoresRange(),
    fetch365FixturesForSlugs(targetSlugs),
    fetchSofaScoreUpcomingForSlugs(targetSlugs),
    fetchUefaNationsUpcoming(),
    fetchEspnTeamUpcomingForSlugs(targetSlugs)
  ]);

  const combinedExtra = [...extra365All, ...extraUefaFixtures, ...extra365Fixtures, ...extraSofaFixtures, ...extraTeamSchedFixtures];
  if (combinedExtra.length) {
    fulfilledCount++;
    const normT = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
    const seenKeys = new Set(
      matches.map((m) => `${String(m.date || '').slice(0, 10)}:${normT(m.homeTeam?.name)}:${normT(m.awayTeam?.name)}`)
    );
    const seenIds = new Set(matches.map((m) => m.id));
    for (const gm of combinedExtra) {
      const k = `${String(gm.date || '').slice(0, 10)}:${normT(gm.homeTeam?.name)}:${normT(gm.awayTeam?.name)}`;
      if (!seenIds.has(gm.id) && !seenKeys.has(k)) {
        seenIds.add(gm.id);
        seenKeys.add(k);
        matches.push(gm);
      }
    }
  }

  if (fulfilledCount === 0 && !params.date && (range === 'results' || range === 'upcoming' || range === 'intl')) {
    const today = formatYmd(new Date(), tz);
    const fallbackDays =
      range === 'results'
        ? [today.replace(/-/g, ''), shiftYmd(today, -1).replace(/-/g, ''), shiftYmd(today, -2).replace(/-/g, '')]
        : [today.replace(/-/g, ''), shiftYmd(today, 1).replace(/-/g, ''), shiftYmd(today, 2).replace(/-/g, ''), ''];
    const retryRes = await fetchScoreboards(fallbackDays);
    fulfilledCount = retryRes.ok;
    matches = retryRes.list;
  }

  if (fulfilledCount === 0 && leagueParam === 'all') {
    throw new Error('Unable to load matches from upstream provider');
  }

  if (statusFilter === 'live') {
    matches = matches.filter((m) => m.status.isLive);
  } else if (statusFilter === 'scheduled') {
    matches = matches.filter((m) => m.status.isScheduled);
  } else if (statusFilter === 'finished') {
    matches = matches.filter((m) => m.status.isCompleted);
  }

  if (range === 'results' && !params.date) {
    const finished = matches.filter((m) => m.status.isCompleted);
    if (finished.length) matches = finished;
    matches.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } else {
    matches.sort((a, b) => {
      const liveDiff = Number(b.status.isLive) - Number(a.status.isLive);
      if (liveDiff !== 0) return liveDiff;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  }

  return {
    matches,
    updatedAt: new Date().toISOString()
  };
}

function extractEspnPlayerFromText(raw) {
  const txt = decodeHtmlEntities(String(raw || '')).replace(/\s+/g, ' ').trim();
  if (!txt) return '';
  const m1 = txt.match(/Goal!\s*[^.]{2,80}?\.\s*([A-Z\u00C0-\u024F][^.(,]{1,40}?)\s*\(/);
  if (m1) return m1[1].trim();
  const m2 = txt.match(/^Goal\s*[-–:]\s*([A-Z\u00C0-\u024F][^,(]{1,40}?)(?:\s*[-–(]|$)/i);
  if (m2) return m2[1].trim();
  const m3 = txt.match(/Goal\s+by\s+([A-Z\u00C0-\u024F][^.(,]{1,40}?)(?:\s*\(|$|\.)/i);
  if (m3) return m3[1].trim();
  return '';
}

function normalizeMatchEvents(summary) {
  const keyEvents = summary?.keyEvents || [];
  const details = summary?.header?.competitions?.[0]?.details || [];
  const rawList = keyEvents.length ? keyEvents : details;
  const out = [];

  for (const ev of rawList) {
    const typeText = String(ev?.type?.text || ev?.text || '').toLowerCase();
    const isGoal = Boolean(ev?.scoringPlay) || typeText.includes('goal');
    const isYellow = Boolean(ev?.yellowCard) || typeText.includes('yellow');
    const isRed = Boolean(ev?.redCard) || typeText.includes('red');
    const isSub = typeText.includes('substitution') || typeText.includes('sub');

    let category = null;
    if (isGoal) category = 'goal';
    else if (isRed) category = 'red_card';
    else if (isYellow) category = 'yellow_card';
    else if (isSub) category = 'substitution';
    if (!category) continue;

    const participants = ev.participants || ev.athletesInvolved || [];
    const primaryPlayer =
      participants[0]?.athlete?.displayName ||
      participants[0]?.displayName ||
      extractEspnPlayerFromText(ev?.shortText || ev?.text) ||
      '';
    const secondaryPlayer =
      participants[1]?.athlete?.displayName ||
      participants[1]?.displayName ||
      '';

    out.push({
      category,
      teamId: String(ev?.team?.id || ''),
      teamName: ev?.team?.displayName || ev?.team?.shortDisplayName || '',
      clock: ev?.clock?.displayValue || '',
      period: ev?.period?.number || 1,
      player: primaryPlayer,
      isPenalty: Boolean(ev?.penaltyKick) || typeText.includes('penalty'),
      isOwnGoal: Boolean(ev?.ownGoal) || typeText.includes('own goal'),
      assist: isGoal ? secondaryPlayer : '',
      playerIn: isSub ? primaryPlayer : '',
      playerOut: isSub ? secondaryPlayer : ''
    });
  }

  return out;
}

function normalizeMatchStats(summary) {
  const teams = summary?.boxscore?.teams || [];
  if (teams.length < 2) return [];

  const homeTeamId = String(summary?.header?.competitions?.[0]?.competitors?.find((c) => c.homeAway === 'home')?.id || '');
  const homeBox = teams.find((t) => String(t?.team?.id) === homeTeamId) || teams[0];
  const awayBox = teams.find((t) => t !== homeBox) || teams[1];

  const homeStats = homeBox?.statistics || [];
  const awayStats = awayBox?.statistics || [];
  const awayMap = new Map(awayStats.map((s) => [s.name, s]));

  return homeStats.map((hs) => {
    const as = awayMap.get(hs.name);
    return {
      name: hs.name,
      label: hs.label || hs.displayName || hs.name,
      home: hs.displayValue ?? '0',
      away: as?.displayValue ?? '0'
    };
  });
}

function normalizeLineups(summary) {
  const rosters = summary?.rosters || [];
  return rosters.map((r) => {
    const roster = r.roster || [];
    const starters = [];
    const substitutes = [];
    for (const p of roster) {
      const item = {
        jersey: p.jersey || p.athlete?.jersey || '–',
        name: p.athlete?.displayName || p.athlete?.shortName || '',
        position: p.position?.abbreviation || p.position?.name || ''
      };
      if (p.starter) starters.push(item);
      else substitutes.push(item);
    }
    return {
      teamName: r.team?.displayName || r.team?.name || '',
      formation: r.formation || '',
      starters,
      substitutes
    };
  });
}

function normalizeRecentForm(summary) {
  const forms = summary?.boxscore?.form || [];
  return forms.map((f) => ({
    teamName: f.team?.displayName || f.team?.shortDisplayName || '',
    teamLogo: pickLogo(f.team),
    events: (f.events || []).slice(0, 5).map((ev) => ({
      atVs: ev.atVs || 'vs',
      opponent: ev.opponent?.shortDisplayName || ev.opponent?.displayName || '',
      score: ev.score || '',
      result: ev.gameResult || 'D'
    }))
  }));
}

function normalizeHeadToHead(summary, leagueMeta) {
  const h2h = summary?.headToHeadGames || [];
  const games = [];
  for (const group of h2h) {
    for (const ev of group.events || []) {
      games.push({
        id: String(ev.id || ''),
        date: ev.date || '',
        league: {
          slug: leagueMeta.slug,
          name: ev.leagueName || leagueMeta.name,
          shortName: leagueMeta.shortName,
          logo: leagueMeta.logo
        },
        venue: null,
        status: {
          isLive: false,
          isHalftime: false,
          isScheduled: false,
          isCompleted: true,
          displayClock: 'FT',
          code: 'finished'
        },
        homeTeam: {
          id: String(ev.homeTeamId || ''),
          name: ev.homeTeamName || ev.opponent?.displayName || 'Home',
          shortName: ev.homeTeamName || 'Home',
          logo: ev.homeTeamLogo || '',
          score: ev.homeScore ?? null,
          winner: false
        },
        awayTeam: {
          id: String(ev.awayTeamId || ''),
          name: ev.awayTeamName || 'Away',
          shortName: ev.awayTeamName || 'Away',
          logo: ev.awayTeamLogo || '',
          score: ev.awayScore ?? null,
          winner: false
        }
      });
    }
  }
  return games.slice(0, 6);
}

async function fetch365GameDetail(rawGameId, leagueHint, bypassCache = false) {
  const url = `https://webws.365scores.com/web/game/?appTypeId=5&langId=1&timezoneName=Asia%2FTashkent&userCountryId=1&withLineups=true&gameId=${encodeURIComponent(rawGameId)}`;
  const cacheKey = `365game:${rawGameId}`;
  const hit = !bypassCache ? cache.get(cacheKey) : null;
  let data = null;
  if (hit && hit.expiresAt > Date.now()) {
    data = hit.data;
  } else {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json, text/plain, */*',
          Origin: 'https://www.365scores.com',
          Referer: 'https://www.365scores.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36'
        }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
      cache.set(cacheKey, { data, expiresAt: Date.now() + 20000 });
    } finally {
      clearTimeout(timer);
    }
  }

  const g = data?.game || data;
  if (!g || !g.id) throw new Error('Match not found');

  const compObj = {
    id: g.competitionId,
    countryId: g.competition?.countryId ?? g.countryId,
    name: g.competitionDisplayName || g.competition?.name || ''
  };
  const resolvedSlug = resolve365CompSlug(compObj) || leagueHint || 'eng.1';
  const meta = getLeagueMeta(resolvedSlug, compObj.name);

  const h = g.homeCompetitor || {};
  const a = g.awayCompetitor || {};
  const sg = Number(g.statusGroup);
  const stTxt = String(g.statusText || '').toLowerCase();
  const isLive = sg === 3;
  const isCompleted = sg === 4;
  const isScheduled = !isLive && !isCompleted;
  const isHalftime = isLive && (stTxt.includes('half') || stTxt === 'ht');
  const status = {
    isLive,
    isHalftime,
    isScheduled,
    isCompleted,
    displayClock: g.gameTimeDisplay || (isLive && g.gameTime > 0 ? `${g.gameTime}'` : (isCompleted ? 'FT' : '')),
    code: isLive ? (isHalftime ? 'halftime' : 'live') : isCompleted ? 'finished' : 'scheduled'
  };

  const logo365 = (tm) => tm?.id
    ? `https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v${tm.imageVersion || 1}/Competitors/${tm.id}`
    : '';

  const memberNameById = new Map();
  const regMember = (mb) => {
    if (!mb) return;
    const nm = String(mb.name || mb.shortName || mb.athleteName || '').trim();
    if (!nm) return;
    if (mb.id != null) memberNameById.set(String(mb.id), nm);
    if (mb.athleteId != null) memberNameById.set(String(mb.athleteId), nm);
  };
  for (const mb of [
    ...(g.members || []),
    ...(data?.members || []),
    ...(h.members || []),
    ...(a.members || []),
    ...(h.lineups?.members || []),
    ...(a.lineups?.members || [])
  ]) {
    regMember(mb);
  }

  const format365Clock = (ev) => {
    const raw = String(ev?.gameTimeDisplay || '').trim();
    if (raw) return /\d$/.test(raw) ? `${raw}'` : raw;
    if (ev?.gameTime != null && Number(ev.gameTime) >= 0) {
      return `${ev.gameTime}${ev.addedTime > 0 ? `+${ev.addedTime}` : ''}'`;
    }
    return '';
  };

  const events = [];
  for (const ev of g.events || []) {
    const evTypeId = Number(ev?.eventType?.id);
    const evName = String(ev?.eventType?.name || ev?.name || '').toLowerCase();
    const subName = String(ev?.eventType?.subTypeName || ev?.subTypeName || '').toLowerCase();
    const combo = `${evName} ${subName}`;
    if (/miss|cancel|disallowed|var\s*no|shootout|penalties/i.test(combo)) continue;

    let category = null;
    if (evTypeId === 1 || /\bgoal\b/i.test(evName)) category = 'goal';
    else if (evTypeId === 3 || /red\s*card|second\s*yellow/i.test(evName)) category = 'red_card';
    else if (evTypeId === 2 || /yellow\s*card/i.test(evName)) category = 'yellow_card';
    else if (evTypeId === 1000 || /substit/i.test(evName)) category = 'substitution';
    if (!category) continue;

    const primaryPlayer = String(
      memberNameById.get(String(ev.playerId)) ||
        ev.playerName ||
        ev.shortName ||
        ev.player?.name ||
        ev.player?.shortName ||
        ev.athletes?.[0]?.name ||
        ''
    ).trim();
    const extra0 = Array.isArray(ev.extraPlayers) && ev.extraPlayers.length ? ev.extraPlayers[0] : null;
    const secondaryPlayer = extra0 != null
      ? String(memberNameById.get(String(extra0)) || '').trim()
      : '';

    events.push({
      category,
      teamId: String(ev.competitorId || ''),
      teamName: String(ev.competitorId) === String(h.id) ? (h.name || '') : (a.name || ''),
      clock: format365Clock(ev),
      period: Number(ev.stageId || 1),
      player: primaryPlayer,
      isPenalty: /penalt/i.test(combo) || Number(ev?.eventType?.subTypeId) === 2,
      isOwnGoal: /own\s*goal/i.test(combo) || Number(ev?.eventType?.subTypeId) === 3,
      assist: category === 'goal' ? secondaryPlayer : '',
      playerIn: category === 'substitution' ? primaryPlayer : '',
      playerOut: category === 'substitution' ? secondaryPlayer : ''
    });
  }

  const mapLineupTeam = (tm) => {
    const members = tm?.lineups?.members || [];
    const starters = [];
    const substitutes = [];
    for (const p of members) {
      const nm = String(p.name || p.shortName || memberNameById.get(String(p.id)) || '').trim();
      if (!nm) continue;
      const item = {
        jersey: p.jerseyNumber != null ? String(p.jerseyNumber) : '–',
        name: nm,
        position: p.position?.shortName || p.position?.name || ''
      };
      if (Number(p.status) === 1 || p.isStarter || p.hasFieldPosition) starters.push(item);
      else substitutes.push(item);
    }
    return {
      teamName: tm?.name || tm?.shortName || '',
      formation: tm?.lineups?.formation || '',
      starters,
      substitutes
    };
  };

  const lineups = [];
  const hLu = mapLineupTeam(h);
  const aLu = mapLineupTeam(a);
  if (hLu.starters.length || aLu.starters.length || hLu.substitutes.length || aLu.substitutes.length) {
    lineups.push(hLu, aLu);
  }

  const rawStats = Array.isArray(g.statistics) ? g.statistics : Array.isArray(data?.statistics?.statistics) ? data.statistics.statistics : [];
  const statMap = new Map();
  for (const st of rawStats) {
    const key = String(st.id || st.name || '');
    if (!key) continue;
    const entry = statMap.get(key) || { name: st.name || key, label: st.name || key, home: '0', away: '0' };
    if (String(st.competitorId) === String(h.id)) entry.home = String(st.value ?? '0');
    else if (String(st.competitorId) === String(a.id)) entry.away = String(st.value ?? '0');
    else if (st.homeValue != null || st.awayValue != null) {
      entry.home = String(st.homeValue ?? '0');
      entry.away = String(st.awayValue ?? '0');
    }
    statMap.set(key, entry);
  }

  return {
    match: {
      id: `365_${g.id}`,
      date: g.startTime || '',
      league: { slug: meta.slug, name: meta.name, shortName: meta.shortName, logo: meta.logo },
      venue: g.venue ? { name: g.venue.name || '', city: g.venue.city?.name || '' } : null,
      referee: '',
      attendance: null,
      status,
      homeTeam: {
        id: String(h.id || ''),
        name: h.name || h.longName || 'Home',
        shortName: h.shortName || h.symbolicName || h.name || 'Home',
        logo: logo365(h),
        score: !isScheduled && h.score != null && Number(h.score) >= 0 ? Number(h.score) : null,
        winner: Boolean(h.isWinner)
      },
      awayTeam: {
        id: String(a.id || ''),
        name: a.name || a.longName || 'Away',
        shortName: a.shortName || a.symbolicName || a.name || 'Away',
        logo: logo365(a),
        score: !isScheduled && a.score != null && Number(a.score) >= 0 ? Number(a.score) : null,
        winner: Boolean(a.isWinner)
      },
      events,
      statistics: Array.from(statMap.values()),
      lineups,
      recentForm: [],
      headToHead: [],
      videos: []
    },
    events,
    lineups,
    videos: []
  };
}

export async function getMatchDetail(id, leagueHint, bypassCache = false) {
  if (String(id || '').startsWith('365_')) {
    return await fetch365GameDetail(String(id).slice(4), leagueHint, bypassCache);
  }

  const slugsToTry = leagueHint
    ? [leagueHint, ...ALL_MATCH_COMPETITIONS.map((l) => l.slug).filter((s) => s !== leagueHint)]
    : ALL_MATCH_COMPETITIONS.map((l) => l.slug);

  let summary = null;
  let usedSlug = leagueHint || 'eng.1';

  for (const slug of slugsToTry) {
    try {
      const url = `${ESPN_SITE}/${encodeURIComponent(slug)}/summary?event=${encodeURIComponent(id)}`;
      const data = await fetchJsonCached(url, bypassCache ? 0 : 25000);
      if (data?.header?.competitions?.[0]) {
        summary = data;
        usedSlug = slug;
        break;
      }
    } catch {
      // Try next league slug
    }
  }

  if (!summary) {
    throw new Error('Match not found');
  }

  const comp = summary.header.competitions[0];
  const competitors = comp.competitors || [];
  const homeRaw = competitors.find((c) => c.homeAway === 'home') || competitors[0] || {};
  const awayRaw = competitors.find((c) => c.homeAway === 'away') || competitors[1] || {};
  const status = mapStatus(comp.status);
  const meta = getLeagueMeta(usedSlug, summary.header?.league?.name);
  const gameInfo = summary.gameInfo || {};

  const events = normalizeMatchEvents(summary);
  const statistics = normalizeMatchStats(summary);
  const lineups = normalizeLineups(summary);
  const recentForm = normalizeRecentForm(summary);
  const headToHead = normalizeHeadToHead(summary, meta);
  const videos = (summary.videos || [])
    .map((v) => ({
      id: String(v?.id || v?.headline || ''),
      headline: v?.headline || '',
      mp4:
        v?.links?.source?.mezzanine?.href ||
        v?.links?.source?.HD?.href ||
        v?.links?.source?.href ||
        ''
    }))
    .filter((v) => v.mp4);

  return {
    match: {
      id: String(summary.header?.id || id),
      date: comp.date || '',
      league: {
        slug: meta.slug,
        name: summary.header?.league?.name || meta.name,
        shortName: meta.shortName,
        logo: meta.logo
      },
      venue: gameInfo.venue
        ? {
            name: gameInfo.venue.fullName || '',
            city: gameInfo.venue.address?.city || ''
          }
        : null,
      referee: gameInfo.officials?.[0]?.displayName || '',
      attendance: gameInfo.attendance || null,
      status,
      homeTeam: normalizeCompetitor(homeRaw, status.isScheduled),
      awayTeam: normalizeCompetitor(awayRaw, status.isScheduled),
      events,
      statistics,
      lineups,
      recentForm,
      headToHead,
      videos
    },
    events,
    lineups,
    videos
  };
}

function findStat(stats, name, abbr) {
  const s = stats.find((x) => x.name === name || x.abbreviation === abbr);
  return s ? Number(s.value ?? s.displayValue ?? 0) : 0;
}

export async function getStandings(leagueSlug = 'eng.1') {
  const url = `${ESPN_STANDINGS}/${encodeURIComponent(leagueSlug)}/standings`;
  const data = await fetchJsonCached(url, 180000);
  const meta = getLeagueMeta(leagueSlug, data?.name);
  const children = data?.children || (data?.standings ? [data] : []);

  const tables = children.map((group) => {
    const entries = group?.standings?.entries || [];
    const rows = entries.map((entry, idx) => {
      const stats = entry.stats || [];
      const gd = findStat(stats, 'pointDifferential', 'GD');
      const rankStat = findStat(stats, 'rank', 'RK');
      const gdObj = stats.find((x) => x.name === 'pointDifferential' || x.abbreviation === 'GD');
      return {
        position: rankStat || idx + 1,
        note: entry.note
          ? {
              color: entry.note.color || '',
              description: entry.note.description || ''
            }
          : null,
        team: {
          id: String(entry.team?.id || ''),
          name: entry.team?.displayName || entry.team?.name || 'Team',
          shortName: entry.team?.shortDisplayName || entry.team?.abbreviation || 'Team',
          logo: pickLogo(entry.team)
        },
        played: findStat(stats, 'gamesPlayed', 'GP'),
        won: findStat(stats, 'wins', 'W'),
        drawn: findStat(stats, 'ties', 'D'),
        lost: findStat(stats, 'losses', 'L'),
        goalsFor: findStat(stats, 'pointsFor', 'GF'),
        goalsAgainst: findStat(stats, 'pointsAgainst', 'GA'),
        goalDifference: gd,
        goalDifferenceDisplay: gdObj?.displayValue || (gd > 0 ? `+${gd}` : String(gd)),
        points: findStat(stats, 'points', 'P')
      };
    });
    rows.sort((a, b) => (a.position - b.position) || (b.points - a.points) || (b.goalDifference - a.goalDifference));
    return {
      name: group.name || meta.name,
      rows
    };
  });

  return {
    league: { slug: meta.slug, name: meta.name },
    season: data?.seasons?.[0]?.displayName || data?.children?.[0]?.standings?.seasonDisplayName || '',
    updatedAt: new Date().toISOString(),
    tables
  };
}

const LEADER_COMP_365_MAP = {
  'eng.1': 7,
  'esp.1': 11,
  'ita.1': 17,
  'ger.1': 25,
  'fra.1': 35,
  'uefa.champions': 572,
  'uefa.europa': 573,
  'por.1': 73,
  'ksa.1': 649,
  'usa.1': 104,
  'uefa.nations': 7016
};

const LEADER_COMP_SOFASCORE_MAP = {
  'eng.1': 17,
  'esp.1': 8,
  'ita.1': 23,
  'ger.1': 35,
  'fra.1': 34,
  'uefa.champions': 7,
  'uefa.europa': 679,
  'uefa.europa.conf': 17015,
  'por.1': 238,
  'ksa.1': 955,
  'usa.1': 242,
  'uefa.nations': 10783,
  'concacaf.nations.league': 14100,
  'concacaf.nations': 14100,
  'fifa.worldq.concacaf': 14,
  'fifa.world': 16,
  'uefa.euro': 1,
  'conmebol.america': 133,
  'afc.asian.cup': 246,
  'caf.nations': 270
};

async function fetchSofaScoreLeaders(slug, seasonParam = '', force = false) {
  const utId = LEADER_COMP_SOFASCORE_MAP[slug];
  if (!utId) return { scorers: [], assists: [], season: '', seasons: [] };
  const headers = {
    Accept: 'application/json, text/plain, */*',
    Origin: 'https://www.sofascore.com',
    Referer: 'https://www.sofascore.com/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36'
  };
  try {
    const sRes = await fetch(`https://api.sofascore.com/api/v1/unique-tournament/${utId}/seasons`, {
      signal: AbortSignal.timeout(2800),
      headers
    });
    if (!sRes.ok) return { scorers: [], assists: [], season: '', seasons: [] };
    const sData = await sRes.json();
    const rawSeasons = (Array.isArray(sData?.seasons) ? sData.seasons : []).slice(0, 6);
    const seasonsList = rawSeasons
      .filter((s) => s && s.id)
      .map((s) => ({
        key: `sofa:${s.id}`,
        year: String(s.year || s.name || '').trim(),
        label: String(s.year || s.name || '').trim() || String(s.id)
      }));

    let orderedSeasons = rawSeasons;
    if (seasonParam) {
      const cleanParam = String(seasonParam).replace(/^sofa:/, '').trim();
      const matched = rawSeasons.find(
        (s) => String(s.id) === cleanParam || String(s.year || '').includes(cleanParam) || String(s.name || '').includes(cleanParam)
      );
      orderedSeasons = matched ? [matched] : rawSeasons.slice(0, 1);
    } else {
      orderedSeasons = rawSeasons.slice(0, 2);
    }

    for (const sObj of orderedSeasons) {
      if (!sObj?.id) continue;
      for (const suffix of ['overall/all', 'overall']) {
        const tpRes = await fetch(
          `https://api.sofascore.com/api/v1/unique-tournament/${utId}/season/${sObj.id}/top-players/${suffix}`,
          { signal: AbortSignal.timeout(force ? 4500 : 3500), headers }
        ).catch(() => null);
        if (!tpRes || !tpRes.ok) continue;
        const tpData = await tpRes.json().catch(() => null);
        const topPlayers = tpData?.topPlayers || {};
        const mapRows = (arr, field) =>
          (Array.isArray(arr) ? arr : [])
            .slice(0, 12)
            .map((it) => {
              const pl = it?.player || {};
              const tm = it?.team || {};
              const st = it?.statistics || {};
              const val = Number(st[field] ?? st.value ?? 0);
              return {
                id: '',
                name: pl.name || pl.shortName || '',
                photo: pl.id ? `https://api.sofascore.app/api/v1/player/${pl.id}/image` : '',
                teamId: '',
                teamName: tm.shortName || tm.name || '',
                teamLogo: tm.id ? `https://api.sofascore.app/api/v1/team/${tm.id}/image` : '',
                value: Number.isNaN(val) ? 0 : Math.round(val),
                leagueSlug: slug
              };
            })
            .filter((x) => x.name && x.value > 0);
        const scorers = mapRows(topPlayers.goals, 'goals');
        const assists = mapRows(topPlayers.assists, 'assists');
        if (scorers.length || assists.length) {
          const sLbl = String(sObj.year || sObj.name || '').trim();
          return { scorers, assists, season: sLbl, seasons: seasonsList };
        }
      }
    }
    return { scorers: [], assists: [], season: String(orderedSeasons[0]?.year || ''), seasons: seasonsList };
  } catch {}
  return { scorers: [], assists: [], season: '', seasons: [] };
}

function parseEspnLeadersPayload(data, leagueSlug) {
  const cats = data?.leaders || data?.categories || [];
  let scorers = [];
  let assists = [];
  for (const cat of cats) {
    const cname = String(cat?.name || cat?.shortDisplayName || cat?.displayName || '').toLowerCase();
    const isGoal =
      cname === 'goals' ||
      cname === 'scoring' ||
      cname === 'scoringleaders' ||
      (cname.includes('goal') && !cname.includes('against') && !cname.includes('own'));
    const isAssist = cname.includes('assist');
    if (!isGoal && !isAssist) continue;
    const entries = Array.isArray(cat?.leaders) ? cat.leaders : [];
    const mapped = entries
      .slice(0, 12)
      .map((en) => {
        const ath = en?.athlete || {};
        const tm = en?.team || ath?.team || {};
        const val = Number(en?.value != null ? en.value : en?.displayValue);
        const pid = String(ath?.id || '');
        const headshot =
          ath?.headshot?.href ||
          (pid ? `https://a.espncdn.com/i/headshots/soccer/players/full/${pid}.png` : '');
        return {
          id: pid,
          name: ath?.displayName || ath?.shortName || 'Player',
          photo: headshot,
          teamId: String(tm?.id || ''),
          teamName: tm?.shortDisplayName || tm?.abbreviation || tm?.displayName || tm?.name || '',
          teamLogo: pickLogo(tm),
          value: Number.isNaN(val) ? en?.displayValue || 0 : Math.round(val),
          leagueSlug
        };
      })
      .filter((x) => x.name && Number(x.value) > 0);
    if (isGoal && !scorers.length && mapped.length) scorers = mapped;
    if (isAssist && !assists.length && mapped.length) assists = mapped;
  }
  return { scorers, assists };
}

function parse365LeadersPayload(data, leagueSlug) {
  let scorers = [];
  let assists = [];
  const compById = {};
  for (const c of data?.competitors || []) {
    const ver = c?.imageVersion || 1;
    compById[String(c.id)] = {
      name: c?.shortName || c?.name || '',
      logo: c?.id
        ? `https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v${ver}/Competitors/${c.id}`
        : ''
    };
  }
  const rawStats = data?.stats?.athletesStats || data?.athletesStats || [];
  for (const cat of rawStats) {
    const cname = String(cat?.name || cat?.shortName || '').toLowerCase();
    const isGoal =
      cname === 'goals' ||
      cname === 'top scorers' ||
      (cname.includes('goal') && !cname.includes('against') && !cname.includes('conceded'));
    const isAssist = cname.includes('assist');
    if (!isGoal && !isAssist) continue;
    const rows = Array.isArray(cat?.rows) ? cat.rows : [];
    const mapped = rows
      .slice(0, 12)
      .map((row) => {
        const ent = row?.entity || row?.athlete || {};
        const stArr = Array.isArray(row?.stats) ? row.stats : [];
        const mainSt = stArr[0] || {};
        const rawVal =
          row?.value != null ? row.value : mainSt?.value != null ? mainSt.value : mainSt?.displayValue;
        const numVal = parseInt(String(rawVal || '0'), 10);
        const cid = String(ent?.competitorId || row?.competitorId || '');
        const cInfo = compById[cid] || {};
        const ver = ent?.imageVersion || 1;
        const photo = ent?.id
          ? `https://imagecache.365scores.com/image/upload/f_png,w_128,h_128,c_thumb,g_face,q_auto:eco/v${ver}/Athletes/${ent.id}`
          : '';
        return {
          id: String(ent?.id || ''),
          name: ent?.fullName || ent?.longName || ent?.name || ent?.shortName || 'Player',
          photo,
          teamId: cid,
          teamName: cInfo.name || '',
          teamLogo: cInfo.logo || '',
          value: Number.isNaN(numVal) ? 0 : numVal,
          leagueSlug
        };
      })
      .filter((x) => x.name && Number(x.value) > 0);
    if (isGoal && !scorers.length && mapped.length) scorers = mapped;
    if (isAssist && !assists.length && mapped.length) assists = mapped;
  }
  return { scorers, assists };
}

function extractBalancedJson(str, startIdx) {
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
    } else {
      if (ch === '"') inStr = true;
      else if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) return str.slice(startIdx, i + 1);
      }
    }
  }
  return '';
}

function parseEspnStatsHtmlTables(html, leagueSlug) {
  let scorers = [];
  let assists = [];
  if (!html) return { scorers, assists };

  const stripTags = (s) =>
    decodeHtmlEntities(String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

  // Try balanced __espnfitt__ JSON extraction first
  try {
    const markerIdx = html.indexOf("window['__espnfitt__']");
    if (markerIdx !== -1) {
      const braceIdx = html.indexOf('{', markerIdx);
      const rawJson = braceIdx !== -1 ? extractBalancedJson(html, braceIdx) : '';
      if (rawJson) {
        const fitt = JSON.parse(rawJson);
        const candidates = [];
        const seenObjs = new Set();
        const walk = (node, hint) => {
          if (!node || typeof node !== 'object' || seenObjs.has(node)) return;
          seenObjs.add(node);
          if (Array.isArray(node)) {
            if (node.length >= 3 && node[0] && typeof node[0] === 'object') {
              const first = node[0];
              if (first.athlete || first.player || (first.name && (first.goals != null || first.assists != null || first.value != null))) {
                candidates.push({ hint: String(hint || '').toLowerCase(), rows: node });
              }
            }
            for (const item of node) walk(item, hint);
            return;
          }
          const localHint = String(node.title || node.name || node.heading || node.label || hint || '').toLowerCase();
          if (Array.isArray(node.rows)) candidates.push({ hint: localHint, rows: node.rows });
          if (Array.isArray(node.leaders)) candidates.push({ hint: localHint, rows: node.leaders });
          if (Array.isArray(node.scoringLeaders)) candidates.push({ hint: 'scoring', rows: node.scoringLeaders });
          if (Array.isArray(node.assistLeaders)) candidates.push({ hint: 'assists', rows: node.assistLeaders });
          for (const [k, v] of Object.entries(node)) {
            if (k === 'rows' || k === 'leaders' || k === 'scoringLeaders' || k === 'assistLeaders') continue;
            if (v && typeof v === 'object') walk(v, `${hint}.${k}`);
          }
        };
        walk(fitt?.page?.content || fitt, '');
        for (const blk of candidates) {
          const isGoal = blk.hint.includes('scor') || blk.hint.includes('goal');
          const isAssist = blk.hint.includes('assist');
          if (!isGoal && !isAssist) continue;
          const mapped = (blk.rows || [])
            .slice(0, 12)
            .map((r) => {
              const pObj = r?.athlete || r?.player || {};
              const tObj = r?.team || {};
              const pid = String(pObj?.id || r?.athleteId || r?.id || '');
              const tid = String(tObj?.id || r?.teamId || '');
              const name = pObj?.displayName || pObj?.shortName || r?.displayName || r?.name || '';
              const val = parseInt(String(r?.goals ?? r?.assists ?? r?.value ?? r?.stat ?? '0'), 10);
              return {
                id: pid,
                name,
                photo: pid ? `https://a.espncdn.com/i/headshots/soccer/players/full/${pid}.png` : '',
                teamId: tid,
                teamName: tObj?.shortDisplayName || tObj?.abbreviation || tObj?.name || r?.teamName || '',
                teamLogo: tid ? `https://a.espncdn.com/i/teamlogos/soccer/500/${tid}.png` : '',
                value: Number.isNaN(val) ? 0 : val,
                leagueSlug
              };
            })
            .filter((x) => x.name && x.value > 0);
          if (isGoal && !scorers.length && mapped.length) scorers = mapped;
          if (isAssist && !assists.length && mapped.length) assists = mapped;
        }
      }
    }
  } catch {
    // Continue to HTML table regex fallback
  }

  if (scorers.length && assists.length) return { scorers, assists };

  const tableMatches = html.match(/<table[\s\S]*?<\/table>/gi) || [];
  let searchPos = 0;
  for (let tIdx = 0; tIdx < tableMatches.length; tIdx++) {
    const tbl = tableMatches[tIdx];
    const tablePos = html.indexOf(tbl, searchPos);
    if (tablePos !== -1) searchPos = tablePos + tbl.length;
    const headerCells = (tbl.match(/<th[\s\S]*?<\/th>/gi) || []).map((c) => stripTags(c).toUpperCase());
    const contextBefore = stripTags(html.slice(Math.max(0, (tablePos === -1 ? 0 : tablePos) - 1800), tablePos === -1 ? 0 : tablePos)).toLowerCase();

    const gColIdx = headerCells.findIndex((h) => h === 'G' || h === 'GLS' || h === 'GOALS');
    const aColIdx = headerCells.findIndex((h) => h === 'A' || h === 'AST' || h === 'ASSISTS');

    // Handle split ResponsiveTable (left fixed table has player links, next sibling table has G/A columns)
    let activeRows = tbl.match(/<tr[\s\S]*?<\/tr>/gi) || [];
    let nextTbl = tableMatches[tIdx + 1] || '';
    let nextHeaders = (nextTbl.match(/<th[\s\S]*?<\/th>/gi) || []).map((c) => stripTags(c).toUpperCase());
    const isPairedSplit =
      gColIdx === -1 &&
      aColIdx === -1 &&
      /\/soccer\/player\/_\/id\/\d+/i.test(tbl) &&
      (nextHeaders.includes('G') || nextHeaders.includes('A') || nextHeaders.includes('GLS') || nextHeaders.includes('AST'));

    let effectiveHeaders = headerCells;
    let statRowsByIdx = null;
    if (isPairedSplit) {
      effectiveHeaders = nextHeaders;
      statRowsByIdx = (nextTbl.match(/<tr[\s\S]*?<\/tr>/gi) || []).filter((r) => /<td/i.test(r));
      tIdx++;
    }

    const effG = effectiveHeaders.findIndex((h) => h === 'G' || h === 'GLS' || h === 'GOALS');
    const effA = effectiveHeaders.findIndex((h) => h === 'A' || h === 'AST' || h === 'ASSISTS');
    const isAssistTable = contextBefore.includes('top assists') || contextBefore.includes('assist') || (effA !== -1 && effG === -1);
    const isGoalTable = !isAssistTable && (contextBefore.includes('top scorers') || contextBefore.includes('scorer') || effG !== -1 || tIdx === 0);

    if (!isGoalTable && !isAssistTable) continue;
    const targetCol = isAssistTable ? (effA !== -1 ? effA : effectiveHeaders.length - 1) : (effG !== -1 ? effG : effectiveHeaders.length - 1);

    const parsedRows = [];
    let tdRowIdx = 0;
    for (const tr of activeRows) {
      if (!/<td/i.test(tr)) continue;
      const cells = tr.match(/<td[\s\S]*?<\/td>/gi) || [];
      const curRowIdx = tdRowIdx++;
      if (!cells.length) continue;
      const playerMatch = tr.match(/\/soccer\/player\/_\/id\/(\d+)/i);
      const teamMatch = tr.match(/\/soccer\/(?:team|club)\/_\/id\/(\d+)/i);
      const nameCellIdx = cells.findIndex((c) => /\/soccer\/player\//i.test(c));
      if (nameCellIdx === -1 && !playerMatch) continue;
      const nameHtml = cells[nameCellIdx !== -1 ? nameCellIdx : 0];
      const anchorName = nameHtml.match(/<a[^>]+href="[^"]*\/soccer\/player\/[^"]*"[^>]*>([\s\S]*?)<\/a>/i)?.[1];
      const playerName = stripTags(anchorName || nameHtml);
      if (!playerName || /^\d+$/.test(playerName)) continue;

      let teamName = '';
      if (cells[nameCellIdx + 1] && !/^\d+$/.test(stripTags(cells[nameCellIdx + 1]))) {
        teamName = stripTags(cells[nameCellIdx + 1]);
      }

      const statSourceCells = statRowsByIdx ? ((statRowsByIdx[curRowIdx] || '').match(/<td[\s\S]*?<\/td>/gi) || []) : cells;
      const statCell = statSourceCells[targetCol] || statSourceCells[statSourceCells.length - 1];
      const statVal = parseInt(stripTags(statCell), 10);
      if (Number.isNaN(statVal) || statVal <= 0) continue;

      const pid = playerMatch ? playerMatch[1] : '';
      const tid = teamMatch ? teamMatch[1] : '';
      parsedRows.push({
        id: pid,
        name: playerName,
        photo: pid ? `https://a.espncdn.com/i/headshots/soccer/players/full/${pid}.png` : '',
        teamId: tid,
        teamName,
        teamLogo: tid ? `https://a.espncdn.com/i/teamlogos/soccer/500/${tid}.png` : '',
        value: statVal,
        leagueSlug
      });
      if (parsedRows.length >= 12) break;
    }

    if (isGoalTable && !scorers.length && parsedRows.length) scorers = parsedRows;
    if (isAssistTable && !assists.length && parsedRows.length) assists = parsedRows;
  }

  return { scorers, assists };
}

async function resolveCoreEspnLeaders(slug, seasonYear = '', ttlMs = 60000) {
  let scorers = [];
  let assists = [];
  let resolvedSeason = '';
  let seasonsList = [];
  try {
    const coreBase = `https://sports.core.api.espn.com/v2/sports/soccer/leagues/${encodeURIComponent(slug)}`;
    const leaderUrls = [];
    const lg = await fetchJsonCached(coreBase, 1800000).catch(() => null);
    if (lg?.seasons?.$ref) {
      const sl = await fetchJsonCached(lg.seasons.$ref, 1800000).catch(() => null);
      const sItems = Array.isArray(sl?.items) ? sl.items.slice(0, 6) : [];
      const sObjs = await Promise.all(
        sItems.map((si) => (si?.$ref ? fetchJsonCached(si.$ref, 1800000).catch(() => null) : Promise.resolve(null)))
      );
      seasonsList = sObjs
        .filter((s) => s && s.year)
        .map((s) => ({
          key: `espn:${s.year}`,
          year: String(s.year),
          label: s.displayName || String(s.year)
        }));
      if (seasonYear) {
        const cleanYr = String(seasonYear).replace(/^espn:/, '').match(/\d{4}/)?.[0] || '';
        const matchS = sObjs.find((s) => s && String(s.year) === cleanYr);
        if (matchS) {
          resolvedSeason = matchS.displayName || String(matchS.year);
          if (matchS.leaders?.$ref) leaderUrls.push({ url: matchS.leaders.$ref, label: resolvedSeason });
          for (const ti of (matchS.types?.items || []).slice(0, 2)) {
            if (ti?.leaders?.$ref) leaderUrls.push({ url: ti.leaders.$ref, label: resolvedSeason });
          }
          leaderUrls.push({ url: `${coreBase}/seasons/${matchS.year}/types/1/leaders`, label: resolvedSeason });
          leaderUrls.push({ url: `${coreBase}/seasons/${matchS.year}/types/2/leaders`, label: resolvedSeason });
        }
      }
    }
    if (!seasonYear) {
      const seasonRef = lg?.season?.$ref;
      if (seasonRef) {
        const season = await fetchJsonCached(seasonRef, 600000).catch(() => null);
        const sLabel = season?.displayName || (season?.year ? String(season.year) : '');
        if (season?.leaders?.$ref) leaderUrls.push({ url: season.leaders.$ref, label: sLabel });
        if (season?.type?.$ref) {
          const tp = await fetchJsonCached(season.type.$ref, 600000).catch(() => null);
          if (tp?.leaders?.$ref) leaderUrls.push({ url: tp.leaders.$ref, label: sLabel });
        }
        for (const tItem of (season?.types?.items || []).slice(0, 2)) {
          if (tItem?.leaders?.$ref) leaderUrls.push({ url: tItem.leaders.$ref, label: sLabel });
        }
        if (season?.year) {
          leaderUrls.push({ url: `${coreBase}/seasons/${season.year}/types/1/leaders`, label: sLabel });
          leaderUrls.push({ url: `${coreBase}/seasons/${season.year}/types/2/leaders`, label: sLabel });
        }
      }
      leaderUrls.push({ url: `${coreBase}/leaders`, label: resolvedSeason });
    }

    const tried = new Set();
    let cats = [];
    for (const item of leaderUrls) {
      const u = item?.url;
      if (!u || tried.has(u)) continue;
      tried.add(u);
      try {
        const core = await fetchJsonCached(u, ttlMs);
        if (Array.isArray(core?.categories) && core.categories.length) {
          cats = core.categories;
          if (item.label) resolvedSeason = item.label;
          break;
        }
      } catch {}
    }

    for (const rawCat of cats) {
      let cat = rawCat;
      if (!cat?.leaders && cat?.$ref) {
        try {
          cat = await fetchJsonCached(cat.$ref, ttlMs);
        } catch {
          continue;
        }
      }
      const cname = String(cat?.name || cat?.shortDisplayName || cat?.displayName || '').toLowerCase();
      const isGoal =
        cname === 'goals' ||
        cname === 'scoring' ||
        (cname.includes('goal') && !cname.includes('against') && !cname.includes('own'));
      const isAssist = cname.includes('assist');
      if (!isGoal && !isAssist) continue;

      const entries = (Array.isArray(cat?.leaders) ? cat.leaders : []).slice(0, 10);
      const resolved = await Promise.all(
        entries.map(async (en) => {
          let ath = en?.athlete || {};
          if (!ath?.displayName && ath?.$ref) {
            try {
              ath = await fetchJsonCached(ath.$ref, 3600000);
            } catch {}
          }
          let tm = en?.team || ath?.team || {};
          if (!tm?.displayName && !tm?.name && tm?.$ref) {
            try {
              tm = await fetchJsonCached(tm.$ref, 3600000);
            } catch {}
          }
          const pid = String(ath?.id || '');
          const tid = String(tm?.id || '');
          const val = Number(en?.value != null ? en.value : en?.displayValue);
          return {
            id: pid,
            name: ath?.displayName || ath?.shortName || '',
            photo: ath?.headshot?.href || (pid ? `https://a.espncdn.com/i/headshots/soccer/players/full/${pid}.png` : ''),
            teamId: tid,
            teamName: tm?.shortDisplayName || tm?.abbreviation || tm?.displayName || tm?.name || '',
            teamLogo: pickLogo(tm) || (tid ? `https://a.espncdn.com/i/teamlogos/soccer/500/${tid}.png` : ''),
            value: Number.isNaN(val) ? 0 : Math.round(val),
            leagueSlug: slug
          };
        })
      );
      const clean = resolved.filter((x) => x.name && x.value > 0);
      if (isGoal && !scorers.length && clean.length) scorers = clean;
      if (isAssist && !assists.length && clean.length) assists = clean;
    }
  } catch {
    // Ignore core API errors
  }
  return { scorers, assists, season: resolvedSeason, seasons: seasonsList };
}

const BBC_SCORERS_SLUG = {
  'eng.1': 'premier-league',
  'esp.1': 'spanish-la-liga',
  'ita.1': 'italian-serie-a',
  'ger.1': 'german-bundesliga',
  'fra.1': 'french-ligue-one',
  'uefa.champions': 'champions-league',
  'uefa.europa': 'europa-league',
  'uefa.europa.conf': 'europa-conference-league',
  'por.1': 'portuguese-primeira-liga',
  'uefa.nations': 'nations-league',
  'fifa.world': 'world-cup',
  'uefa.euro': 'european-championship',
  'conmebol.america': 'copa-america',
  'caf.nations': 'africa-cup-of-nations'
};

async function fetchFplEplLeaders() {
  try {
    const data = await fetchJsonCached('https://fantasy.premierleague.com/api/bootstrap-static/', 900000);
    const teamById = {};
    for (const tm of data?.teams || []) {
      teamById[tm.id] = tm.name || tm.short_name || '';
    }
    const elements = (Array.isArray(data?.elements) ? data.elements : []).map((el) => {
      const code = String(el.photo || '').replace(/\.\w+$/, '');
      const fullName = `${el.first_name || ''} ${el.second_name || ''}`.trim() || el.web_name || '';
      return {
        id: '',
        name: fullName,
        photo: code ? `https://resources.premierleague.com/premierleague/photos/players/110x140/p${code}.png` : '',
        teamId: '',
        teamName: teamById[el.team] || '',
        teamLogo: '',
        goals: Number(el.goals_scored) || 0,
        assists: Number(el.assists) || 0,
        leagueSlug: 'eng.1'
      };
    });
    const scorers = elements
      .filter((p) => p.goals > 0 && p.name)
      .sort((a, b) => (b.goals - a.goals) || (b.assists - a.assists))
      .slice(0, 12)
      .map((p) => ({ ...p, value: p.goals }));
    const assists = elements
      .filter((p) => p.assists > 0 && p.name)
      .sort((a, b) => (b.assists - a.assists) || (b.goals - a.goals))
      .slice(0, 12)
      .map((p) => ({ ...p, value: p.assists }));
    return { scorers, assists };
  } catch {
    return { scorers: [], assists: [] };
  }
}

async function fetchBbcTopScorers(slug) {
  const bbcSlug = BBC_SCORERS_SLUG[slug];
  if (!bbcSlug) return { scorers: [], assists: [] };
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    let html = '';
    try {
      const res = await fetch(`https://www.bbc.com/sport/football/${bbcSlug}/top-scorers`, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml'
        }
      });
      if (res.ok) html = await res.text();
    } finally {
      clearTimeout(timer);
    }
    if (!html) return { scorers: [], assists: [] };
    const stripTags = (s) =>
      decodeHtmlEntities(String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

    const parsed = [];
    const tables = html.match(/<table[\s\S]*?<\/table>/gi) || [];
    for (const tbl of tables) {
      const headers = (tbl.match(/<th[\s\S]*?<\/th>/gi) || []).map((h) => stripTags(h).toLowerCase());
      const goalsIdx = headers.findIndex((h) => h === 'g' || h.includes('goal'));
      const assistsIdx = headers.findIndex((h) => h === 'a' || h.includes('assist'));
      const nameIdx = headers.findIndex((h) => h.includes('name') || h.includes('player'));
      if (goalsIdx === -1 && headers.length < 3) continue;

      const rows = tbl.match(/<tr[\s\S]*?<\/tr>/gi) || [];
      for (const tr of rows) {
        if (!/<td/i.test(tr)) continue;
        const rawCells = tr.match(/<td[\s\S]*?<\/td>/gi) || [];
        if (rawCells.length < 3) continue;
        const cells = rawCells.map((c) => stripTags(c));
        const nameRawHtml = rawCells[nameIdx !== -1 ? nameIdx : 1] || rawCells[0];
        const splitCell = decodeHtmlEntities(
          nameRawHtml.replace(/<\/(?:a|span|div|p|strong|b)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
        )
          .split(/\r?\n/)
          .map((s) => s.replace(/\s+/g, ' ').trim())
          .filter(Boolean);
        const name = splitCell[0] || cells[nameIdx !== -1 ? nameIdx : 1] || '';
        const teamName = (splitCell[1] || '').trim();
        if (!name || /^\d+$/.test(name)) continue;
        const gVal = parseInt(cells[goalsIdx !== -1 ? goalsIdx : 2] || '0', 10);
        const aVal = assistsIdx !== -1 ? parseInt(cells[assistsIdx] || '0', 10) : 0;
        if (Number.isNaN(gVal) || gVal <= 0) continue;
        parsed.push({
          id: '',
          name,
          photo: '',
          teamId: '',
          teamName,
          teamLogo: '',
          goals: gVal,
          assists: Number.isNaN(aVal) ? 0 : aVal,
          leagueSlug: slug
        });
      }
      if (parsed.length) break;
    }

    const scorers = parsed
      .slice()
      .sort((a, b) => b.goals - a.goals)
      .slice(0, 12)
      .map((p) => ({ ...p, value: p.goals }));
    const assists = parsed
      .filter((p) => p.assists > 0)
      .sort((a, b) => b.assists - a.assists)
      .slice(0, 12)
      .map((p) => ({ ...p, value: p.assists }));
    return { scorers, assists };
  } catch {
    return { scorers: [], assists: [] };
  }
}

async function enrichLeaderTeamMeta(list, leagueSlug) {
  if (!Array.isArray(list) || !list.length) return list;
  const needsTeamMeta = list.some((p) => p.teamName && (!p.teamLogo || !p.teamId));
  if (!needsTeamMeta) return list;
  try {
    const st = await getStandings(leagueSlug);
    const teams = (st?.tables || []).flatMap((tb) => (tb?.rows || []).map((r) => r.team)).filter(Boolean);
    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return list.map((p) => {
      if ((p.teamLogo && p.teamId) || !p.teamName) return p;
      const target = norm(p.teamName);
      const hit = teams.find((tm) => {
        const n1 = norm(tm.name);
        const n2 = norm(tm.shortName);
        return n1 === target || n2 === target || n1.includes(target) || target.includes(n1);
      });
      if (!hit) return p;
      return {
        ...p,
        teamId: p.teamId || hit.id,
        teamName: hit.shortName || hit.name || p.teamName,
        teamLogo: p.teamLogo || hit.logo
      };
    });
  } catch {
    return list;
  }
}

async function isReachableImage(url) {
  if (!url) return false;
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(1400) });
    return res.ok;
  } catch {
    return false;
  }
}

async function fetchWikipediaSearchPhoto(playerName, teamName) {
  if (!playerName) return '';
  const q1 = `${playerName}${teamName ? ` ${teamName}` : ''} footballer`;
  const runSearch = async (q) => {
    const url = `https://en.wikipedia.org/w/api.php?action=query&origin=*&format=json&formatversion=2&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=220`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(1800),
      headers: { 'User-Agent': 'SPORTZONE/1.0' }
    });
    if (!res.ok) return '';
    const data = await res.json();
    const pg = data?.query?.pages?.[0];
    return pg?.thumbnail?.source || '';
  };
  try {
    const img1 = await runSearch(q1);
    if (img1) return img1;
    if (teamName) {
      return await runSearch(`${playerName} footballer`);
    }
    return '';
  } catch {
    return '';
  }
}

async function enrichLeaderPlayerPhotos(list) {
  if (!Array.isArray(list) || !list.length) return list;
  const now = Date.now();
  const fullNames = list
    .map((p) => p.name)
    .filter((nm) => nm && !/^[A-ZÀ-ÖØ-Þ]\.\s/.test(nm));
  const wikiMap = fullNames.length
    ? await Promise.race([
        fetchWikipediaBatchPhotos(fullNames).catch(() => new Map()),
        new Promise((r) => setTimeout(() => r(new Map()), 1800))
      ])
    : new Map();

  const needSearch = [];
  for (const p of list) {
    const key = normalizePersonName(p.name);
    const cached = playerPhotoCache.get(key);
    if (cached && cached.expiresAt > now && !/365scores\.com|espncdn\.com\/i\/headshots|sofascore\.app/i.test(cached.url)) {
      p.photo = cached.url;
      continue;
    }
    const wInfo = wikiMap.get(p.name);
    if (wInfo?.url) {
      p.photo = wInfo.url;
      playerPhotoCache.set(key, { url: p.photo, expiresAt: now + PHOTO_TTL_MS });
      continue;
    }
    if (!p.photo || /365scores\.com|espncdn\.com\/i\/headshots|sofascore\.app/i.test(p.photo) || /^[A-ZÀ-ÖØ-Þ]\.\s/.test(p.name)) {
      needSearch.push(p);
    }
  }

  if (needSearch.length) {
    await Promise.race([
      Promise.allSettled(
        needSearch.map(async (p) => {
          const url = await fetchWikipediaSearchPhoto(p.name, p.teamName);
          if (url) {
            p.photo = url;
            playerPhotoCache.set(normalizePersonName(p.name), { url, expiresAt: now + PHOTO_TTL_MS });
          }
        })
      ),
      new Promise((r) => setTimeout(r, 2400))
    ]);
  }
  return list;
}

export async function getLeaders(leagueSlug = 'eng.1', seasonParam = '', forceRefresh = false) {
  const slug = String(leagueSlug || 'eng.1').trim() || 'eng.1';
  const reqSeason = String(seasonParam || '').trim();
  const isHistorical = Boolean(reqSeason && reqSeason !== 'current');
  const ttlMs = isHistorical ? 3600000 : (forceRefresh ? 0 : 60000);
  const cacheKey = `leaders:v7:${slug}:${reqSeason || 'current'}`;
  const hit = !forceRefresh ? cache.get(cacheKey) : null;
  if (hit && hit.expiresAt > Date.now()) {
    return hit.data;
  }

  const espnSeasonYear = (reqSeason.match(/\b((?:19|20)\d{2})\b/) || [])[1]
    || (reqSeason.match(/\b(\d{2})\/\d{2}\b/) ? `20${reqSeason.match(/\b(\d{2})\/\d{2}\b/)[1]}` : '');
  const comp365Id = LEADER_COMP_365_MAP[slug];

  const [fplRes, sofaRes, s365Res, webV3Res, webLeadersRes, coreRes] = await Promise.allSettled([
    slug === 'eng.1' && !isHistorical ? fetchFplEplLeaders() : Promise.resolve({ scorers: [], assists: [] }),
    fetchSofaScoreLeaders(slug, reqSeason, forceRefresh),
    comp365Id && !isHistorical
      ? fetch('https://webws.365scores.com/web/stats/?appTypeId=5&langId=1&timezoneName=Asia/Tashkent&userCountryId=1&competitions=' + comp365Id + '&withSeasons=true', {
          signal: AbortSignal.timeout(3500),
          headers: {
            Accept: 'application/json, text/plain, */*',
            Origin: 'https://www.365scores.com',
            Referer: 'https://www.365scores.com/',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36'
          }
        }).then((r) => (r.ok ? r.json() : {})).then((d) => {
          const parsed = parse365LeadersPayload(d, slug);
          const sList = Array.isArray(d?.seasons) ? d.seasons : [];
          return {
            ...parsed,
            season: String(sList[0]?.name || sList[0]?.year || ''),
            seasons: sList.slice(0, 5).map((s) => ({
              key: `s365:${s.num || s.id || s.name}`,
              year: String(s.name || s.year || ''),
              label: String(s.name || s.year || '')
            })).filter((s) => s.label)
          };
        })
      : Promise.resolve({ scorers: [], assists: [], season: '', seasons: [] }),
    fetchJsonCached(
      `https://site.web.api.espn.com/apis/common/v3/sports/soccer/${encodeURIComponent(slug)}/statistics/leaders${espnSeasonYear ? `?season=${espnSeasonYear}` : ''}`,
      ttlMs
    ).then((d) => parseEspnLeadersPayload(d, slug)),
    fetchJsonCached(
      `https://site.web.api.espn.com/apis/common/v3/sports/soccer/${encodeURIComponent(slug)}/leaders${espnSeasonYear ? `?season=${espnSeasonYear}` : ''}`,
      ttlMs
    ).then((d) => parseEspnLeadersPayload(d, slug)),
    Promise.race([
      resolveCoreEspnLeaders(slug, espnSeasonYear, ttlMs),
      new Promise((r) => setTimeout(() => r({ scorers: [], assists: [], season: '', seasons: [] }), 3500))
    ])
  ]);

  let scorers = [];
  let assists = [];
  let activeSeason = '';
  const mergedSeasonsMap = new Map();
  const addSeasons = (arr) => {
    for (const s of arr || []) {
      if (!s || !s.label) continue;
      if (!mergedSeasonsMap.has(s.label)) mergedSeasonsMap.set(s.label, s);
    }
  };

  for (const res of [sofaRes, coreRes, s365Res]) {
    if (res.status === 'fulfilled') addSeasons(res.value.seasons);
  }

  for (const res of [fplRes, sofaRes, s365Res, coreRes, webV3Res, webLeadersRes]) {
    if (res.status !== 'fulfilled') continue;
    if (!scorers.length && res.value.scorers?.length) {
      scorers = res.value.scorers;
      if (res.value.season) activeSeason = res.value.season;
    }
    if (!assists.length && res.value.assists?.length) {
      assists = res.value.assists;
      if (!activeSeason && res.value.season) activeSeason = res.value.season;
    }
  }

  if (!scorers.length || !assists.length) {
    const seasonPath = espnSeasonYear ? `/season/${espnSeasonYear}` : '';
    const [espnHtmlRes, bbcHtmlRes] = await Promise.allSettled([
      (async () => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        let html = '';
        try {
          const res = await fetch(`https://www.espn.com/soccer/stats/_/league/${encodeURIComponent(slug)}${seasonPath}`, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
              Accept: 'text/html,application/xhtml+xml'
            }
          });
          if (res.ok) html = await res.text();
        } finally {
          clearTimeout(timer);
        }
        return parseEspnStatsHtmlTables(html, slug);
      })(),
      !isHistorical
        ? Promise.race([
            fetchBbcTopScorers(slug),
            new Promise((r) => setTimeout(() => r({ scorers: [], assists: [] }), 3500))
          ])
        : Promise.resolve({ scorers: [], assists: [] })
    ]);

    for (const res of [espnHtmlRes, bbcHtmlRes]) {
      if (res.status !== 'fulfilled') continue;
      if (!scorers.length && res.value.scorers?.length) scorers = res.value.scorers;
      if (!assists.length && res.value.assists?.length) assists = res.value.assists;
    }
  }

  const [enrichedScorers, enrichedAssists] = await Promise.all([
    enrichLeaderTeamMeta(scorers.slice(0, 10), slug).then(enrichLeaderPlayerPhotos),
    enrichLeaderTeamMeta(assists.slice(0, 10), slug).then(enrichLeaderPlayerPhotos)
  ]);

  let seasons = Array.from(mergedSeasonsMap.values());
  if (!seasons.length) {
    const curYear = new Date().getFullYear();
    seasons = [
      { key: `espn:${curYear}`, year: String(curYear), label: `${curYear}/${String((curYear + 1) % 100).padStart(2, '0')}` },
      { key: `espn:${curYear - 1}`, year: String(curYear - 1), label: `${curYear - 1}/${String(curYear % 100).padStart(2, '0')}` },
      { key: `espn:${curYear - 2}`, year: String(curYear - 2), label: `${curYear - 2}/${String((curYear - 1) % 100).padStart(2, '0')}` }
    ];
  }
  if (!activeSeason) {
    activeSeason = reqSeason
      ? (seasons.find((s) => s.key === reqSeason || s.label === reqSeason || s.year === reqSeason)?.label || reqSeason)
      : (seasons[0]?.label || '');
  }

  const out = {
    league: slug,
    season: activeSeason,
    seasons,
    scorers: enrichedScorers,
    assists: enrichedAssists,
    updatedAt: new Date().toISOString()
  };

  if (out.scorers.length || out.assists.length) {
    cache.set(cacheKey, {
      data: out,
      expiresAt: Date.now() + (isHistorical ? 3600000 : 60000)
    });
  }
  return out;
}

function normalizeWebsiteUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

const KNOWN_CLUB_WEBSITES = {
  'arsenal': 'https://www.arsenal.com',
  'aston villa': 'https://www.avfc.co.uk',
  'afc bournemouth': 'https://www.afcb.co.uk',
  'bournemouth': 'https://www.afcb.co.uk',
  'brentford': 'https://www.brentfordfc.com',
  'brighton hove albion': 'https://www.brightonandhovealbion.com',
  'brighton': 'https://www.brightonandhovealbion.com',
  'chelsea': 'https://www.chelseafc.com',
  'crystal palace': 'https://www.cpfc.co.uk',
  'everton': 'https://www.evertonfc.com',
  'fulham': 'https://www.fulhamfc.com',
  'ipswich town': 'https://www.itfc.co.uk',
  'leicester city': 'https://www.lcfc.com',
  'liverpool': 'https://www.liverpoolfc.com',
  'manchester city': 'https://www.mancity.com',
  'manchester united': 'https://www.manutd.com',
  'newcastle united': 'https://www.newcastleunited.com',
  'nottingham forest': 'https://www.nottinghamforest.co.uk',
  'southampton': 'https://www.southamptonfc.com',
  'tottenham hotspur': 'https://www.tottenhamhotspur.com',
  'west ham united': 'https://www.whufc.com',
  'wolverhampton wanderers': 'https://www.wolves.co.uk',
  'real madrid': 'https://www.realmadrid.com',
  'barcelona': 'https://www.fcbarcelona.com',
  'atletico madrid': 'https://www.atleticodemadrid.com',
  'athletic club': 'https://www.athletic-club.eus',
  'real sociedad': 'https://www.realsociedad.eus',
  'villarreal': 'https://villarrealcf.es',
  'real betis': 'https://www.realbetisbalompie.es',
  'sevilla': 'https://sevillafc.es',
  'girona': 'https://www.gironafc.cat',
  'valencia': 'https://www.valenciacf.com',
  'bayern munich': 'https://fcbayern.com',
  'borussia dortmund': 'https://www.bvb.de',
  'bayer leverkusen': 'https://www.bayer04.de',
  'rb leipzig': 'https://rbleipzig.com',
  'eintracht frankfurt': 'https://www.eintracht.de',
  'vfb stuttgart': 'https://www.vfb.de',
  'inter milan': 'https://www.inter.it',
  'internazionale': 'https://www.inter.it',
  'ac milan': 'https://www.acmilan.com',
  'juventus': 'https://www.juventus.com',
  'napoli': 'https://sscnapoli.it',
  'as roma': 'https://www.asroma.com',
  'roma': 'https://www.asroma.com',
  'lazio': 'https://www.sslazio.it',
  'atalanta': 'https://www.atalanta.it',
  'fiorentina': 'https://www.acffiorentina.com',
  'paris saint germain': 'https://www.psg.fr',
  'marseille': 'https://www.om.fr',
  'olympique lyonnais': 'https://www.ol.fr',
  'lyon': 'https://www.ol.fr',
  'as monaco': 'https://www.asmonaco.com',
  'lille': 'https://www.losc.fr',
  'benfica': 'https://www.slbenfica.pt',
  'fc porto': 'https://www.fcporto.pt',
  'sporting cp': 'https://www.sporting.pt',
  'al nassr': 'https://alnassr.sa',
  'al hilal': 'https://alhilal.com',
  'inter miami cf': 'https://www.intermiamicf.com'
};

function getKnownClubWebsite(name) {
  const key = normalizePersonName(name);
  if (!key) return '';
  if (KNOWN_CLUB_WEBSITES[key]) return KNOWN_CLUB_WEBSITES[key];
  for (const [k, url] of Object.entries(KNOWN_CLUB_WEBSITES)) {
    if (key.includes(k) || k.includes(key)) return url;
  }
  return '';
}

function extractArticleClubs(article) {
  const cats = Array.isArray(article?.categories) ? article.categories : [];
  const seen = new Set();
  const clubs = [];
  for (const c of cats) {
    if (c?.type !== 'team' || !c?.description) continue;
    const name = String(c.description).trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    clubs.push({
      id: String(c.teamId || ''),
      name,
      website: getKnownClubWebsite(name)
    });
    if (clubs.length >= 3) break;
  }
  return clubs;
}

function classifyArticleCategory(article, leagueSlug) {
  const text = `${article.headline || ''} ${article.description || ''}`.toLowerCase();
  if (/\b(appoint|appoints|appointed|head coach|new manager|named manager|managerial)\b/i.test(text) && !/\btransfers?\b/i.test(text)) {
    return leagueSlug === 'eng.1' ? 'premier-league' : leagueSlug === 'esp.1' ? 'la-liga' : 'breaking';
  }
  if (/\b(transfers?|transfer talk|rumours?|rumors?|signings?|loan deal|move to|contract extension|new contract)\b/i.test(text)) {
    return 'transfers';
  }
  if (/\b(world cup|international|nations league|fifa)\b/i.test(text) || leagueSlug === 'fifa.world') {
    return 'international';
  }
  if (leagueSlug === 'uefa.champions' || /\bchampions league\b/i.test(text)) return 'champions-league';
  if (leagueSlug === 'eng.1' || /\bpremier league\b/i.test(text)) return 'premier-league';
  if (leagueSlug === 'esp.1' || /\bla liga\b/i.test(text)) return 'la-liga';
  if (/\b(beat|beats|draw|win|wins|defeat|vs\.?|thrash|edge)\b/i.test(text)) {
    return 'match-reports';
  }
  return 'breaking';
}

const NOISE_NEWS_RE = /\b(podcast|quiz|how to watch|tv channel|live stream|betting|odds|best bets|fantasy|power rankings|mailbag|brackets|watch:|listen:)\b/i;
const USEFUL_NEWS_BOOST_RE = /\b(real madrid|barcelona|man city|manchester city|arsenal|liverpool|manchester united|man utd|chelsea|bayern|psg|inter|milan|juventus|atletico|al-nassr|inter miami|messi|ronaldo|mbappe|yamal|haaland|bellingham|vinicius|khusanov|shomurodov|fayzullaev|urunov|uzbekistan|champions league)\b/i;

function scoreNewsRelevance(art) {
  const hay = `${art.headline || ''} ${art.description || ''}`;
  let score = 0;
  if (art.image) score += 2;
  if (art.category && art.category !== 'breaking') score += 3;
  else score += 2;
  if (USEFUL_NEWS_BOOST_RE.test(hay)) score += 3;
  return score;
}

function interleaveNewsCategories(items) {
  const buckets = new Map();
  for (const art of items) {
    const cat = art.category || 'breaking';
    if (!buckets.has(cat)) buckets.set(cat, []);
    buckets.get(cat).push(art);
  }
  const queues = Array.from(buckets.values());
  const mixed = [];
  let idx = 0;
  while (mixed.length < items.length) {
    let added = false;
    for (const q of queues) {
      if (idx < q.length) {
        mixed.push(q[idx]);
        added = true;
      }
    }
    if (!added) break;
    idx++;
  }
  return mixed;
}

function upgradeNewsImageUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (/ichef\.bbci\.co\.uk/i.test(s)) {
    return s
      .replace(/\.webp(\?.*)?$/i, '$1')
      .replace(/(\/images\/ic\/)\d+x\d+(?=\/)/i, '$11024x576')
      .replace(/(\/(?:ace\/standard|standard|news|wwfeatures)\/)\d+(?=\/)/i, '$11024');
  }
  if (/espncdn\.com/i.test(s)) {
    return s.replace(/([?&]w=)\d+/i, '$11200').replace(/([?&]width=)\d+/i, '$11200');
  }
  return s;
}

function pickBestEspnArticleImage(images) {
  if (!Array.isArray(images) || !images.length) return '';
  const sorted = images
    .filter((img) => img && img.url)
    .slice()
    .sort((a, b) => (Number(b.width) || 0) - (Number(a.width) || 0));
  return upgradeNewsImageUrl(sorted[0]?.url || '');
}

async function fetchRssFootballFeed(rssUrl, sourceName, idPrefix) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let xml = '';
    try {
      const res = await fetch(rssUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'SPORTZONE/1.0' }
      });
      if (!res.ok) return [];
      xml = await res.text();
    } finally {
      clearTimeout(timer);
    }
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    const stripCdata = (s) => String(s || '').replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1').trim();
    const out = [];
    for (const item of items.slice(0, 25)) {
      const rawTitle = item.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
      const rawDesc = item.match(/<description>([\s\S]*?)<\/description>/)?.[1] || '';
      const rawLink = item.match(/<link>([\s\S]*?)<\/link>/)?.[1] || '';
      const rawDate = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || '';
      const thumbUrl =
        item.match(/<media:thumbnail[^>]+url="([^"]+)"/i)?.[1] ||
        item.match(/<media:content[^>]+url="([^"]+)"/i)?.[1] ||
        item.match(/<enclosure[^>]+url="([^"]+)"[^>]*image/i)?.[1] ||
        item.match(/<enclosure[^>]+url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1] ||
        '';
      const headline = stripCdata(rawTitle);
      const description = stripCdata(rawDesc);
      const url = stripCdata(rawLink);
      if (!headline) continue;
      const artObj = { headline, description };
      out.push({
        id: `${idPrefix}_${url || headline.toLowerCase().slice(0, 60)}`,
        headline,
        description,
        image: upgradeNewsImageUrl(thumbUrl),
        category: classifyArticleCategory(artObj, 'eng.1'),
        clubs: [],
        published: rawDate ? new Date(rawDate).toISOString() : new Date().toISOString(),
        byline: '',
        source: sourceName,
        url
      });
    }
    return out;
  } catch {
    return [];
  }
}

const UZBEK_SITE_RE = /\b(uzbekistan|o'zbekiston|ozbekiston|o'zbek|ozbek|superliga|pro liga|terma jamoa|ufa|o'fa|pfl|khusanov|husanov|xusanov|shomurodov|fayzullaev|fayzullayev|urunov|o'runov|masharipov|pakhtakor|paxtakor|nasaf|navbahor|neftchi|bunyodkor|okmk|agmk|andijon|dinamo|qizilqum|so'g'diyona|sogdiyona|surxon|kapadze|cannavaro|kuchkorov|aliqulov|eshmuradov|sayfiev|yusupov)\b/i;

async function fetchUzbekistanSiteNews() {
  const channels = [
    { handle: 'UZBEKISTANFA', source: 'UFA', strictFilter: false },
    { handle: 'pfl_uz', source: 'PFL', strictFilter: false },
    { handle: 'championatasia', source: 'Championat.asia', strictFilter: true }
  ];
  const cyrToLat = (s) => {
    if (!/[а-яёўқғҳ]/i.test(String(s || ''))) return String(s || '');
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
    return String(s).replace(/[А-Яа-яЁёЎўҚқҒғҲҳЪъЬь]/g, (ch) => (ch in map ? map[ch] : ch));
  };

  const results = await Promise.allSettled(
    channels.map(async ({ handle, source, strictFilter }) => {
      const cacheUrl = `tg_news_v2:${handle}`;
      const hit = cache.get(cacheUrl);
      if (hit && hit.expiresAt > Date.now()) return hit.data;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      let html = '';
      try {
        const res = await fetch(`https://t.me/s/${handle}`, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        });
        if (!res.ok) return [];
        html = await res.text();
      } finally {
        clearTimeout(timer);
      }
      const items = [];
      const blocks = html.split('<div class="tgme_widget_message_wrap');
      for (const blk of blocks.slice(-22)) {
        const postIdMatch = blk.match(/data-post="([^"]+)"/);
        const timeMatch = blk.match(/<time[^>]+datetime="([^"]+)"/);
        const photoMatch =
          blk.match(/tgme_widget_message_photo_wrap[^>]*style="[^"]*background-image:url\('([^']+)'\)/i) ||
          blk.match(/tgme_widget_message_video_thumb[^>]*style="[^"]*background-image:url\('([^']+)'\)/i) ||
          blk.match(/link_preview_image[^>]*style="[^"]*background-image:url\('([^']+)'\)/i);
        const textMatch = blk.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
        if (!postIdMatch || !photoMatch || !textMatch) continue;
        const rawLines = decodeHtmlEntities(textMatch[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' '))
          .split(/\r?\n/)
          .map((ln) => ln.replace(/\s+/g, ' ').trim())
          .filter((ln) => ln.length >= 6 && !/https?:\/\/|t\.me\/|@[a-z0-9_]{3,}|obuna\s*bo['’]?ling|kanalimiz|▶️|📲/i.test(ln));
        if (!rawLines.length) continue;
        const latinLines = rawLines.map(cyrToLat);
        const fullText = latinLines.join(' ').trim();
        if (fullText.length < 25) continue;
        if (strictFilter && !UZBEK_SITE_RE.test(fullText)) continue;
        let headline = latinLines[0].replace(/^[^\w"']+|[\s.,;:!?-]+$/g, '').trim();
        let description = latinLines.slice(1).join(' ').trim();
        if (headline.length > 96) {
          description = fullText;
          headline = headline.slice(0, 88).replace(/\s+\S*$/, '') + '...';
        }
        if (headline.length < 12) continue;
        items.push({
          id: `${source.toLowerCase().replace(/[^a-z0-9]/g, '')}_${postIdMatch[1]}`,
          headline,
          description: description.slice(0, 380),
          image: photoMatch[1],
          category: 'uzbekistan',
          isUzbekistan: true,
          clubs: [],
          published: timeMatch ? timeMatch[1] : new Date().toISOString(),
          byline: '',
          source,
          url: `https://t.me/${postIdMatch[1]}`
        });
      }
      const ordered = items.reverse();
      cache.set(cacheUrl, { data: ordered, expiresAt: Date.now() + 180000 });
      return ordered;
    })
  );
  const combined = [];
  for (const r of results) {
    if (r.status === 'fulfilled') combined.push(...r.value);
  }
  combined.sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime());
  return combined;
}

export async function getNews({ category = 'all', search = '', lang = 'en', limit = 30, sortBy = 'relevance' } = {}) {
  const targetLang = normalizeNewsLang(lang);
  const maxItems = Math.max(1, Math.min(120, Number(limit) || 30));
  if (category === 'uzbekistan') {
    const uzItems = await fetchUzbekistanSiteNews();
    const trimmedQ = String(search || '').trim().toLowerCase();
    let list = trimmedQ
      ? uzItems.filter((a) => a.headline.toLowerCase().includes(trimmedQ) || a.description.toLowerCase().includes(trimmedQ))
      : uzItems;
    list = list.slice(0, maxItems);
    if (targetLang !== 'uz' && targetLang !== 'en') {
      list = await translateArticles(list, targetLang);
    }
    return {
      articles: list,
      lang: targetLang,
      updatedAt: new Date().toISOString()
    };
  }
  const feeds = ['eng.1', 'esp.1', 'uefa.champions', 'ita.1', 'ger.1', 'fra.1', 'uefa.europa', 'ksa.1', 'usa.1', 'por.1', 'fifa.world', 'uefa.nations', 'fifa.worldq.afc'];
  const [bbcResult, skyResult, uzResult, espnGlobalResult, ...settled] = await Promise.allSettled([
    fetchRssFootballFeed('https://feeds.bbci.co.uk/sport/football/rss.xml', 'BBC Sport', 'bbc'),
    fetchRssFootballFeed('https://www.skysports.com/rss/0,20514,11095,00.xml', 'Sky Sports', 'sky'),
    fetchUzbekistanSiteNews(),
    (async () => {
      const data = await fetchJsonCached(`${ESPN_SITE}/news?limit=25`, 180000);
      return (data.articles || []).map((a) => ({
        id: String(a.dataSourceIdentifier || a.id || a.headline),
        headline: a.headline || '',
        description: a.description || '',
        image: pickBestEspnArticleImage(a.images),
        category: classifyArticleCategory(a, 'eng.1'),
        clubs: extractArticleClubs(a),
        published: a.published || new Date().toISOString(),
        byline: a.byline || '',
        source: 'ESPN',
        url: a.links?.web?.href || ''
      }));
    })(),
    ...feeds.map(async (slug) => {
      const url = `${ESPN_SITE}/${encodeURIComponent(slug)}/news?limit=15`;
      const data = await fetchJsonCached(url, 180000);
      return (data.articles || []).map((a) => ({
        id: String(a.dataSourceIdentifier || a.id || a.headline),
        headline: a.headline || '',
        description: a.description || '',
        image: pickBestEspnArticleImage(a.images),
        category: classifyArticleCategory(a, slug),
        clubs: extractArticleClubs(a),
        published: a.published || new Date().toISOString(),
        byline: a.byline || '',
        source: 'ESPN',
        url: a.links?.web?.href || ''
      }));
    })
  ]);

  const seen = new Set();
  let articles = [];
  for (const res of [uzResult, bbcResult, skyResult, espnGlobalResult, ...settled]) {
    if (res.status !== 'fulfilled') continue;
    for (const art of res.value) {
      const key = art.headline.toLowerCase();
      if (!key || seen.has(key)) continue;
      if (NOISE_NEWS_RE.test(`${art.headline} ${art.description}`)) continue;
      seen.add(key);
      articles.push(art);
    }
  }

  articles.sort((a, b) => {
    if (sortBy === 'latest') {
      return new Date(b.published).getTime() - new Date(a.published).getTime();
    }
    const scoreDiff = scoreNewsRelevance(b) - scoreNewsRelevance(a);
    if (scoreDiff !== 0) return scoreDiff;
    return new Date(b.published).getTime() - new Date(a.published).getTime();
  });

  if (category && category !== 'all') {
    articles = articles.filter((a) => a.category === category);
  }

  const trimmedQuery = String(search || '').trim().toLowerCase();
  if ((!category || category === 'all') && !trimmedQuery && sortBy !== 'latest') {
    articles = interleaveNewsCategories(articles);
  }
  const candidates = articles.slice(0, trimmedQuery ? 30 : maxItems);

  let translated = candidates;
  if (targetLang !== 'en') {
    const toTranslate = candidates.filter((a) => !(targetLang === 'uz' && a.isUzbekistan));
    if (toTranslate.length) {
      const trList = await translateArticles(toTranslate, targetLang);
      let trIdx = 0;
      translated = candidates.map((a) => (targetLang === 'uz' && a.isUzbekistan ? a : trList[trIdx++] || a));
    }
  }

  if (trimmedQuery) {
    const filtered = [];
    for (let i = 0; i < translated.length; i++) {
      const tArt = translated[i];
      const oArt = candidates[i];
      if (
        tArt.headline.toLowerCase().includes(trimmedQuery) ||
        tArt.description.toLowerCase().includes(trimmedQuery) ||
        oArt.headline.toLowerCase().includes(trimmedQuery) ||
        oArt.description.toLowerCase().includes(trimmedQuery)
      ) {
        filtered.push(tArt);
      }
    }
    translated = filtered;
  }

  return {
    articles: translated.slice(0, maxItems),
    lang: targetLang,
    updatedAt: new Date().toISOString()
  };
}

export async function getTeams({ league = 'all', search = '' } = {}) {
  const targetSlugs = league === 'all' ? LEAGUES.map((l) => l.slug) : [league];
  const settled = await Promise.allSettled(
    targetSlugs.map(async (slug) => {
      const meta = getLeagueMeta(slug);
      try {
        const url = `${ESPN_SITE}/${encodeURIComponent(slug)}/teams?limit=100`;
        const data = await fetchJsonCached(url, 900000);
        const list = data?.sports?.[0]?.leagues?.[0]?.teams || data?.teams || [];
        const mapped = list
          .map((item) => {
            const tm = item.team || item;
            return {
              id: String(tm.id || ''),
              name: tm.displayName || tm.name || '',
              shortName: tm.shortDisplayName || tm.abbreviation || tm.name || '',
              logo: pickLogo(tm),
              league: { slug: meta.slug, name: meta.name }
            };
          })
          .filter((tm) => tm.id && tm.name);
        if (mapped.length) return mapped;
      } catch {
        // Fallback to standings entries
      }

      const stData = await fetchJsonCached(
        `${ESPN_STANDINGS}/${encodeURIComponent(slug)}/standings`,
        900000
      );
      const groups = stData?.children || (stData?.standings ? [stData] : []);
      const out = [];
      for (const g of groups) {
        for (const e of g?.standings?.entries || []) {
          const tm = e.team;
          if (!tm?.id) continue;
          out.push({
            id: String(tm.id),
            name: tm.displayName || tm.name || '',
            shortName: tm.shortDisplayName || tm.abbreviation || tm.name || '',
            logo: pickLogo(tm),
            league: { slug: meta.slug, name: meta.name }
          });
        }
      }
      return out;
    })
  );

  const seen = new Set();
  let teams = [];
  for (const res of settled) {
    if (res.status !== 'fulfilled') continue;
    for (const tm of res.value) {
      const key = `${tm.id}:${tm.league.slug}`;
      if (seen.has(key)) continue;
      seen.add(key);
      teams.push(tm);
    }
  }

  if (search) {
    const q = search.trim().toLowerCase();
    teams = teams.filter(
      (tm) =>
        tm.name.toLowerCase().includes(q) ||
        tm.shortName.toLowerCase().includes(q)
    );
  }

  return { teams };
}

function flattenAthletes(rawAthletes) {
  if (!Array.isArray(rawAthletes)) return [];
  const out = [];
  for (const item of rawAthletes) {
    if (Array.isArray(item?.items)) {
      out.push(...item.items);
    } else if (item && (item.id || item.displayName || item.fullName)) {
      out.push(item);
    }
  }
  return out;
}

function normalizePersonName(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchJsonQuick(url, timeoutMs = 3500, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', ...headers },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikipediaBatchPhotos(titles) {
  const out = new Map();
  if (!titles.length) return out;
  const chunks = [];
  for (let i = 0; i < titles.length; i += 45) {
    chunks.push(titles.slice(i, i + 45));
  }
  await Promise.allSettled(
    chunks.map(async (chunk) => {
      const url =
        `https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=200&titles=${encodeURIComponent(chunk.join('|'))}`;
      const data = await fetchJsonQuick(url, 4000, { 'User-Agent': 'SPORTZONE/1.0 (football platform)' });
      const normMap = new Map();
      for (const n of data?.query?.normalized || []) normMap.set(n.from, n.to);
      const redirMap = new Map();
      for (const rd of data?.query?.redirects || []) redirMap.set(rd.from, rd.to);
      const pageMap = new Map();
      for (const pg of data?.query?.pages || []) {
        if (pg?.thumbnail?.source && !pg.missing) {
          pageMap.set(pg.title, {
            url: pg.thumbnail.source,
            filename: String(pg.pageimage || '')
          });
        }
      }
      for (const orig of chunk) {
        let cur = normMap.get(orig) || orig;
        cur = redirMap.get(cur) || cur;
        const info = pageMap.get(cur);
        if (info) out.set(orig, info);
      }
    })
  );
  return out;
}

function isRecentWikiPhoto(filename) {
  const fn = String(filename || '');
  if (/2026|2027|_26[-_.]/i.test(fn)) return true;
  if (/201\d|202[0-5]|_2[0-5][-_.]/i.test(fn)) return false;
  return false;
}

async function fetchTheSportsDbPlayerPhoto(playerName, teamName) {
  if (!playerName) return '';
  try {
    const url = `https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=${encodeURIComponent(playerName)}`;
    const data = await fetchJsonQuick(url, 2500);
    const list = (Array.isArray(data?.player) ? data.player : []).filter(
      (p) => String(p.strSport || '').toLowerCase() === 'soccer'
    );
    if (!list.length) return '';
    const normTeam = normalizePersonName(teamName);
    const normPlayer = normalizePersonName(playerName);
    const exactTeam = list.find(
      (p) =>
        normalizePersonName(p.strPlayer) === normPlayer &&
        normTeam &&
        normalizePersonName(p.strTeam).includes(normTeam.split(' ')[0])
    );
    const exactName = list.find((p) => normalizePersonName(p.strPlayer) === normPlayer);
    const pick = exactTeam || exactName || list[0];
    return pick?.strCutout || pick?.strThumb || '';
  } catch {
    return '';
  }
}

const teamMetaCache = new Map();

async function fetchTheSportsDbTeamMeta(teamName) {
  if (!teamName) return null;
  const key = normalizePersonName(teamName);
  const hit = teamMetaCache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.data;

  try {
    const searchUrl = `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(teamName)}`;
    const sData = await fetchJsonQuick(searchUrl, 2500);
    const teams = Array.isArray(sData?.teams) ? sData.teams : [];
    const soccerTeam = teams.find((t) => String(t.strSport || '').toLowerCase() === 'soccer') || teams[0];
    if (!soccerTeam) return null;
    const data = {
      idTeam: soccerTeam.idTeam || '',
      website: normalizeWebsiteUrl(soccerTeam.strWebsite) || getKnownClubWebsite(teamName),
      stadium: soccerTeam.strStadium || '',
      foundedYear: soccerTeam.intFormedYear || ''
    };
    teamMetaCache.set(key, { data, expiresAt: Date.now() + PHOTO_TTL_MS });
    return data;
  } catch {
    return null;
  }
}

async function fetchTheSportsDbTeamPhotos(teamName) {
  const out = new Map();
  if (!teamName) return out;
  try {
    const meta = await fetchTheSportsDbTeamMeta(teamName);
    if (!meta?.idTeam) return out;
    const plUrl = `https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id=${encodeURIComponent(meta.idTeam)}`;
    const pData = await fetchJsonQuick(plUrl, 2500);
    for (const p of pData?.player || []) {
      const img = p.strCutout || p.strThumb;
      if (img && p.strPlayer) {
        out.set(normalizePersonName(p.strPlayer), img);
      }
    }
  } catch {
    // Ignore optional provider errors
  }
  return out;
}

async function enrichSquadPhotos(squad, teamName) {
  if (!Array.isArray(squad) || !squad.length) return squad;
  const now = Date.now();
  const missing = [];

  for (const p of squad) {
    if (p.photo) {
      playerPhotoCache.set(normalizePersonName(p.name), { url: p.photo, expiresAt: now + PHOTO_TTL_MS });
      continue;
    }
    const key = normalizePersonName(p.name);
    const cached = playerPhotoCache.get(key);
    if (cached && cached.expiresAt > now) {
      p.photo = cached.url;
    } else if (p.name) {
      missing.push(p);
    }
  }

  if (!missing.length) return squad;

  const missingNames = missing.map((p) => p.name);
  const [tsRes, wikiRes] = await Promise.allSettled([
    fetchTheSportsDbTeamPhotos(teamName),
    fetchWikipediaBatchPhotos(missingNames)
  ]);

  const tsMap = tsRes.status === 'fulfilled' ? tsRes.value : new Map();
  const wikiMap = wikiRes.status === 'fulfilled' ? wikiRes.value : new Map();

  const needTsdbLookup = [];
  const stillMissing = [];
  for (const p of missing) {
    const key = normalizePersonName(p.name);
    const tsPhoto = tsMap.get(key);
    if (tsPhoto) {
      p.photo = tsPhoto;
      playerPhotoCache.set(key, { url: tsPhoto, expiresAt: now + PHOTO_TTL_MS });
      continue;
    }
    const wikiInfo = wikiMap.get(p.name);
    if (wikiInfo?.url) {
      p.photo = wikiInfo.url;
      if (isRecentWikiPhoto(wikiInfo.filename)) {
        playerPhotoCache.set(key, { url: wikiInfo.url, expiresAt: now + PHOTO_TTL_MS });
      } else {
        needTsdbLookup.push(p);
      }
    } else {
      needTsdbLookup.push(p);
      stillMissing.push(p);
    }
  }

  if (needTsdbLookup.length) {
    const queue = needTsdbLookup.slice(0, 12);
    let qIdx = 0;
    const workers = Array.from({ length: 2 }, async () => {
      while (qIdx < queue.length) {
        const p = queue[qIdx++];
        const fresh = await fetchTheSportsDbPlayerPhoto(p.name, teamName);
        if (fresh) {
          p.photo = fresh;
          playerPhotoCache.set(normalizePersonName(p.name), { url: fresh, expiresAt: now + PHOTO_TTL_MS });
        } else if (p.photo) {
          playerPhotoCache.set(normalizePersonName(p.name), { url: p.photo, expiresAt: now + PHOTO_TTL_MS });
        }
        await new Promise((r) => setTimeout(r, 110));
      }
    });
    await Promise.allSettled(workers);
  }

  const finalMissing = stillMissing.filter((p) => !p.photo);
  if (finalMissing.length && finalMissing.length <= 20) {
    const disambigTitles = finalMissing.map((p) => `${p.name} (footballer)`);
    const wikiRes2 = await fetchWikipediaBatchPhotos(disambigTitles).catch(() => new Map());
    for (const p of finalMissing) {
      const info2 = wikiRes2.get(`${p.name} (footballer)`);
      if (info2?.url) {
        p.photo = info2.url;
        playerPhotoCache.set(normalizePersonName(p.name), { url: info2.url, expiresAt: now + PHOTO_TTL_MS });
      }
    }
  }

  return squad;
}

export async function getTeamDetail(id, leagueHint = 'eng.1') {
  const slugsToTry = [
    ...(leagueHint ? [leagueHint] : []),
    'all',
    ...LEAGUES.map((l) => l.slug).filter((s) => s !== leagueHint)
  ];

  let teamData = null;
  let rosterData = null;
  let scheduleData = null;
  let usedSlug = leagueHint || 'eng.1';

  for (const slug of slugsToTry) {
    try {
      const base = `${ESPN_SITE}/${encodeURIComponent(slug)}/teams/${encodeURIComponent(id)}`;
      const tRes = await fetchJsonCached(`${base}?enable=roster`, 600000).catch(() =>
        fetchJsonCached(base, 600000)
      );
      if (tRes?.team) {
        teamData = tRes.team;
        usedSlug = slug === 'all' ? (leagueHint || 'eng.1') : slug;
        const [rRes, sRes] = await Promise.allSettled([
          fetchJsonCached(`${base}/roster`, 600000),
          fetchJsonCached(`${base}/schedule`, 180000)
        ]);
        rosterData = rRes.status === 'fulfilled' ? rRes.value : null;
        scheduleData = sRes.status === 'fulfilled' ? sRes.value : null;
        break;
      }
    } catch {
      // Try next league slug
    }
  }

  if (!teamData) {
    const listRes = await getTeams({ league: leagueHint || 'all' }).catch(() => ({ teams: [] }));
    const hit = (listRes.teams || []).find((tm) => String(tm.id) === String(id));
    if (hit) {
      usedSlug = hit.league?.slug || leagueHint || 'eng.1';
      teamData = {
        id: hit.id,
        displayName: hit.name,
        shortDisplayName: hit.shortName,
        logo: hit.logo
      };
      const base = `${ESPN_SITE}/${encodeURIComponent(usedSlug)}/teams/${encodeURIComponent(id)}`;
      const [rRes, sRes] = await Promise.allSettled([
        fetchJsonCached(`${base}/roster`, 600000),
        fetchJsonCached(`${base}/schedule`, 180000)
      ]);
      rosterData = rRes.status === 'fulfilled' ? rRes.value : null;
      scheduleData = sRes.status === 'fulfilled' ? sRes.value : null;
    }
  }

  if (!teamData) {
    throw new Error('Team not found');
  }

  const meta = getLeagueMeta(usedSlug);
  const rawEvents = Array.isArray(scheduleData?.events) ? scheduleData.events : [];
  const events = rawEvents.map((ev) => normalizeEvent(ev, usedSlug, meta.name));
  const upcoming = events.filter((m) => m.status.isScheduled);
  const recent = events.filter((m) => m.status.isCompleted).reverse();

  const athletes = flattenAthletes(rosterData?.athletes || teamData.athletes);
  const squad = athletes.map((a) => ({
    id: String(a.id || ''),
    jersey: a.jersey || '',
    name: a.displayName || a.fullName || '',
    photo: a.headshot?.href || '',
    position: { name: a.position?.name || a.position?.abbreviation || '–' },
    age: a.age || '',
    height: a.displayHeight || '',
    citizenship: a.citizenship || '',
    flag: a.flag?.href || ''
  }));

  const teamFullName = teamData.displayName || teamData.name || '';
  const [, tsMeta] = await Promise.all([
    enrichSquadPhotos(squad, teamFullName),
    fetchTheSportsDbTeamMeta(teamFullName)
  ]);

  return {
    team: {
      id: String(teamData.id),
      name: teamFullName,
      shortName: teamData.shortDisplayName || teamData.abbreviation || '',
      logo: pickLogo(teamData),
      league: { slug: meta.slug, name: meta.name, country: meta.country },
      website: (tsMeta && tsMeta.website) || getKnownClubWebsite(teamFullName),
      stadium: (tsMeta && tsMeta.stadium) || '',
      foundedYear: (tsMeta && tsMeta.foundedYear) || '',
      standingSummary: teamData.standingSummary || '',
      record: teamData.record?.items?.[0]?.summary || '',
      upcoming,
      recent,
      squad
    }
  };
}

export async function getPlayerDetail(id) {
  const url = `${ESPN_CORE_PLAYER}/${encodeURIComponent(id)}/overview`;
  const data = await fetchJsonCached(url, 600000);
  const statsBlock = data?.statistics || {};
  const names = statsBlock.names || [];
  const splits = (statsBlock.splits || []).map((sp) => {
    const statObj = {};
    (sp.stats || []).forEach((val, idx) => {
      const key = names[idx];
      if (key) statObj[key] = { value: val };
    });
    return {
      displayName: sp.displayName || 'Season',
      stats: statObj
    };
  });

  return {
    player: {
      id: String(id),
      seasonStats: splits
    }
  };
}

async function searchSoccerPlayers(rawQuery) {
  const q = String(rawQuery || '').trim();
  if (q.length < 2) return [];

  function isSoccerItem(item) {
    const uid = String(item?.uid || '');
    const sport = String(item?.sport || '').toLowerCase();
    const linkStr = JSON.stringify(item?.links || item?.link || item?.url || '').toLowerCase();
    return sport === 'soccer' || uid.startsWith('s:600') || linkStr.includes('/soccer/');
  }

  try {
    const url = `https://site.web.api.espn.com/apis/common/v3/search?query=${encodeURIComponent(q)}&limit=10&mode=prefix&type=player`;
    const data = await fetchJsonCached(url, 300000);
    const items = Array.isArray(data?.items) ? data.items : [];
    const players = items
      .filter(isSoccerItem)
      .map((item) => {
        const coreTeam = item?.teamRelationships?.[0]?.core || item?.team || {};
        return {
          id: String(item.id || ''),
          name: item.displayName || item.name || '',
          teamId: String(coreTeam.id || item.teamId || ''),
          teamName: coreTeam.displayName || coreTeam.shortDisplayName || item.subtitle || item.league || 'Soccer',
          leagueSlug: item.defaultLeagueSlug || item.leagueSlug || '',
          headshot: item.headshot?.href || ''
        };
      })
      .filter((p) => p.id && p.name);
    if (players.length) return players.slice(0, 8);
  } catch {
    // Fallback to v2 search
  }

  try {
    const url2 = `https://site.web.api.espn.com/apis/search/v2?query=${encodeURIComponent(q)}&limit=10&type=player`;
    const data2 = await fetchJsonCached(url2, 300000);
    const groups = Array.isArray(data2?.results) ? data2.results : [];
    const out = [];
    for (const grp of groups) {
      const contents = Array.isArray(grp?.contents) ? grp.contents : [grp];
      for (const c of contents) {
        if (!isSoccerItem(c)) continue;
        const uidMatch = String(c?.uid || '').match(/~a:(\d+)/);
        const id = String(c?.id || (uidMatch ? uidMatch[1] : ''));
        const name = c?.displayName || c?.name || '';
        if (!id || !name) continue;
        out.push({
          id,
          name,
          teamId: String(c?.teamId || ''),
          teamName: c?.subtitle || c?.description || grp?.displayName || 'Soccer',
          leagueSlug: c?.league || '',
          headshot: c?.image?.default || ''
        });
      }
    }
    return out.slice(0, 8);
  } catch {
    return [];
  }
}

export async function globalSearch(q, lang = 'en') {
  const query = String(q || '').trim().toLowerCase();
  if (query.length < 2) {
    return { leagues: [], teams: [], players: [], matches: [], news: [] };
  }

  const leagues = LEAGUES.filter(
    (l) =>
      l.name.toLowerCase().includes(query) ||
      l.country.toLowerCase().includes(query) ||
      l.shortName.toLowerCase().includes(query)
  );

  const [teamsRes, playersRes, matchesRes, newsRes] = await Promise.allSettled([
    getTeams({ league: 'all', search: query }),
    searchSoccerPlayers(q),
    getMatches({ league: 'all', range: 'today' }),
    getNews({ search: query, lang, limit: 6 })
  ]);

  const teams =
    teamsRes.status === 'fulfilled' ? teamsRes.value.teams.slice(0, 8) : [];
  const players =
    playersRes.status === 'fulfilled' ? playersRes.value.slice(0, 8) : [];
  const matches =
    matchesRes.status === 'fulfilled'
      ? matchesRes.value.matches
          .filter(
            (m) =>
              m.homeTeam.name.toLowerCase().includes(query) ||
              m.awayTeam.name.toLowerCase().includes(query) ||
              m.league.name.toLowerCase().includes(query)
          )
          .slice(0, 8)
      : [];
  const news =
    newsRes.status === 'fulfilled' ? newsRes.value.articles.slice(0, 6) : [];

  return {
    leagues,
    teams,
    players,
    matches,
    news
  };
}

let feedbackMemoryStore = null;

function readFeedbackStore() {
  if (Array.isArray(feedbackMemoryStore)) return feedbackMemoryStore;
  for (const filePath of [LOCAL_FEEDBACK_FILE, TMP_FEEDBACK_FILE]) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          feedbackMemoryStore = parsed;
          return feedbackMemoryStore;
        }
      }
    } catch {
      // Try next storage path
    }
  }
  feedbackMemoryStore = [];
  return feedbackMemoryStore;
}

function writeFeedbackStore(items) {
  feedbackMemoryStore = items.slice(0, 200);
  for (const filePath of [LOCAL_FEEDBACK_FILE, TMP_FEEDBACK_FILE]) {
    try {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(feedbackMemoryStore, null, 2), 'utf8');
      return true;
    } catch {
      // Read-only filesystem (e.g. serverless), fall through to /tmp
    }
  }
  return false;
}

async function forwardFeedbackToTelegram(entry) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const rawChatIds = process.env.TELEGRAM_CHAT_ID || '';
  const chatIds = rawChatIds
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!token || !chatIds.length) return false;

  const catLabels = { bug: 'Xatolik (Bug)', suggestion: 'Taklif', comment: 'Izoh' };
  const stars = entry.rating ? `${entry.rating}/5` : '-';
  const text = [
    'SPORTZONE — Yangi fikr-mulohaza',
    `Turi: ${catLabels[entry.category] || entry.category}`,
    `Bo'lim: ${entry.section || 'general'}`,
    `Ism: ${entry.name}`,
    `Baho: ${stars}`,
    `Matn:\n${entry.message}`,
    entry.pageUrl ? `Sahifa: ${entry.pageUrl}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  let anySent = false;
  for (const chatId of chatIds) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        try {
          const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text }),
            signal: controller.signal
          });
          if (res.ok) {
            anySent = true;
            break;
          }
          const errBody = await res.text().catch(() => '');
          console.error(`[Telegram] HTTP ${res.status} (attempt ${attempt}):`, errBody);
        } finally {
          clearTimeout(timer);
        }
      } catch (err) {
        console.error(`[Telegram] Error (attempt ${attempt}):`, err?.message || err);
      }
    }
  }
  return anySent;
}

export async function getFeedback(query = {}) {
  const category = String(query.category || 'all').toLowerCase();
  let items = readFeedbackStore().slice();
  if (category && category !== 'all') {
    items = items.filter((item) => item.category === category);
  }
  return { items: items.slice(0, 100) };
}

export async function submitFeedback(payload = {}) {
  const name = String(payload.name || '').trim().slice(0, 60);
  const message = String(payload.message || '').trim().slice(0, 1000);
  const rawCategory = String(payload.category || 'comment').toLowerCase();
  const category = ['bug', 'suggestion', 'comment'].includes(rawCategory) ? rawCategory : 'comment';
  const section = String(payload.section || 'general').trim().slice(0, 50) || 'general';
  const ratingNum = Number(payload.rating);
  const rating = Number.isInteger(ratingNum) && ratingNum >= 1 && ratingNum <= 5 ? ratingNum : 0;
  const pageUrl = String(payload.pageUrl || '').trim().slice(0, 200);
  const lang = normalizeNewsLang(payload.lang || 'uz');

  if (name.length < 2) {
    return { status: 400, body: { error: 'Name must be at least 2 characters' } };
  }
  if (message.length < 5) {
    return { status: 400, body: { error: 'Message must be at least 5 characters' } };
  }

  const entry = {
    id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    category,
    section,
    message,
    rating,
    pageUrl,
    lang,
    status: 'received',
    createdAt: new Date().toISOString()
  };

  const store = readFeedbackStore();
  store.unshift(entry);
  writeFeedbackStore(store);

  const telegramSent = await forwardFeedbackToTelegram(entry);
  return {
    status: 201,
    body: { item: entry, telegramSent }
  };
}

function escapeTgHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function cleanChannelCaption(raw) {
  const lines = String(raw || '')
    .split(/\r?\n/)
    .map((ln) => ln.trim())
    .filter((ln) => {
      if (!ln) return false;
      if (/https?:\/\/t\.me\/|t\.me\/|@[a-z0-9_]{3,}/i.test(ln)) return false;
      if (/jonimfutbolim|obuna\s*bo['’]?ling|kanalimiz/i.test(ln)) return false;
      return true;
    });
  return lines.join('\n').trim();
}

async function callTelegramBot(token, method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await res.json();
}

const pendingAdminMedia = new Map();

function extractMediaFromMsg(msg) {
  if (!msg) return null;
  if (msg.video?.file_id) return { kind: 'video', fileId: msg.video.file_id };
  if (msg.animation?.file_id) return { kind: 'animation', fileId: msg.animation.file_id };
  if (Array.isArray(msg.photo) && msg.photo.length) {
    return { kind: 'photo', fileId: msg.photo[msg.photo.length - 1].file_id };
  }
  return null;
}

async function postMediaToChannel(token, channelId, media, rawCaption) {
  const footer = `📲 <a href="https://t.me/sportzone_futbol">SPORTZONE | Futbol</a> • <a href="https://sportzone.uz">Sayt</a>`;
  const cleanText = String(rawCaption || '').trim();
  const caption = cleanText ? `${escapeTgHtml(cleanText)}\n\n${footer}` : footer;

  if (media.kind === 'video') {
    return await callTelegramBot(token, 'sendVideo', {
      chat_id: channelId,
      video: media.fileId,
      caption,
      parse_mode: 'HTML',
      supports_streaming: true
    });
  }
  if (media.kind === 'animation') {
    return await callTelegramBot(token, 'sendAnimation', {
      chat_id: channelId,
      animation: media.fileId,
      caption,
      parse_mode: 'HTML'
    });
  }
  return await callTelegramBot(token, 'sendPhoto', {
    chat_id: channelId,
    photo: media.fileId,
    caption,
    parse_mode: 'HTML'
  });
}

async function handleTelegramWebhook(update) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { status: 200, body: { ok: false, error: 'Missing token' } };

  const adminIds = String(process.env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const channelId = process.env.TELEGRAM_CHANNEL_ID || '-1005721269092';

  if (update?.callback_query) {
    const cb = update.callback_query;
    const senderId = String(cb.from?.id || '');
    const chatId = cb.message?.chat?.id;
    await callTelegramBot(token, 'answerCallbackQuery', { callback_query_id: cb.id });
    if (!chatId || !adminIds.includes(senderId)) return { status: 200, body: { ok: true } };

    const media = extractMediaFromMsg(cb.message?.reply_to_message);
    if (!media) {
      await callTelegramBot(token, 'sendMessage', {
        chat_id: chatId,
        text: "⚠️ Rasm yoki video topilmadi. Iltimos, qaytadan yuboring."
      });
      return { status: 200, body: { ok: true } };
    }

    if (cb.data === 'cap_no') {
      const tgRes = await postMediaToChannel(token, channelId, media, '');
      await callTelegramBot(token, 'editMessageText', {
        chat_id: chatId,
        message_id: cb.message.message_id,
        text: tgRes?.ok ? '✅ Matnsiz kanalga joylandi!' : `❌ Xatolik: ${tgRes?.description || 'yuborib bo‘lmadi'}`
      });
      return { status: 200, body: { ok: true } };
    }

    if (cb.data === 'cap_yes') {
      pendingAdminMedia.set(String(chatId), media);
      await callTelegramBot(token, 'editMessageText', {
        chat_id: chatId,
        message_id: cb.message.message_id,
        text: '✍️ Endi matnni yozib yuboring (tashlang):'
      });
      return { status: 200, body: { ok: true } };
    }
    return { status: 200, body: { ok: true } };
  }

  const msg = update?.message;
  if (!msg || !msg.chat?.id) return { status: 200, body: { ok: true } };

  const senderId = String(msg.from?.id || msg.chat.id);
  const chatId = msg.chat.id;

  if (!adminIds.includes(senderId)) {
    if (msg.text === '/start') {
      await callTelegramBot(token, 'sendMessage', {
        chat_id: chatId,
        text: 'Salom! Bu SPORTZONE admin boti.'
      });
    }
    return { status: 200, body: { ok: true } };
  }

  const media = extractMediaFromMsg(msg);
  if (media) {
    const cleaned = cleanChannelCaption(msg.caption || '');
    if (cleaned) {
      const tgRes = await postMediaToChannel(token, channelId, media, cleaned);
      await callTelegramBot(token, 'sendMessage', {
        chat_id: chatId,
        text: tgRes?.ok ? '✅ Kanalga joylandi!' : `❌ Xatolik: ${tgRes?.description || 'yuborib bo‘lmadi'}`
      });
    } else {
      await callTelegramBot(token, 'sendMessage', {
        chat_id: chatId,
        reply_to_message_id: msg.message_id,
        text: '📝 Matn ham yuborasizmi?',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '✅ Ha, yuboraman', callback_data: 'cap_yes' },
              { text: "❌ Yo'q, yubormayman", callback_data: 'cap_no' }
            ]
          ]
        }
      });
    }
    return { status: 200, body: { ok: true } };
  }

  const pending = pendingAdminMedia.get(String(chatId));
  if (msg.text && !msg.text.startsWith('/') && pending) {
    pendingAdminMedia.delete(String(chatId));
    const tgRes = await postMediaToChannel(token, channelId, pending, msg.text);
    await callTelegramBot(token, 'sendMessage', {
      chat_id: chatId,
      text: tgRes?.ok ? '✅ Matn bilan kanalga joylandi!' : `❌ Xatolik: ${tgRes?.description || 'yuborib bo‘lmadi'}`
    });
    return { status: 200, body: { ok: true } };
  }

  await callTelegramBot(token, 'sendMessage', {
    chat_id: chatId,
    text: "Salom! Menga istalgan futbol rasm yoki video yuboring (yoki boshqa kanaldan Forward qiling) — so'rab, SPORTZONE | Futbol kanalingizga chiroyli qilib joylab beraman!"
  });
  return { status: 200, body: { ok: true } };
}

export async function dispatchApiRequest(rawPath, query = {}, options = {}) {
  const reqPath = rawPath.replace(/^\/+|\/+$/g, '');
  const parts = reqPath ? reqPath.split('/') : [];
  const method = String(options.method || 'GET').toUpperCase();

  if (parts[0] === 'leagues' && parts.length === 1) {
    return { status: 200, body: { leagues: LEAGUES, internationalLeagues: INTERNATIONAL_LEAGUES } };
  }
  if (parts[0] === 'matches' && parts.length === 1) {
    return { status: 200, body: await getMatches(query) };
  }
  if (parts[0] === 'matches' && parts.length === 2) {
    return { status: 200, body: await getMatchDetail(parts[1], query.league) };
  }
  if (parts[0] === 'standings' && parts.length === 1) {
    return { status: 200, body: await getStandings(query.league || 'eng.1') };
  }
  if (parts[0] === 'leaders' && parts.length === 1) {
    return { status: 200, body: await getLeaders(query.league || 'eng.1', query.season || '', query.force === '1') };
  }
  if (parts[0] === 'news' && parts.length === 1) {
    return { status: 200, body: await getNews(query) };
  }
  if (parts[0] === 'teams' && parts.length === 1) {
    return { status: 200, body: await getTeams(query) };
  }
  if (parts[0] === 'teams' && parts.length === 2) {
    return { status: 200, body: await getTeamDetail(parts[1], query.league) };
  }
  if (parts[0] === 'players' && parts.length === 2) {
    return { status: 200, body: await getPlayerDetail(parts[1]) };
  }
  if (parts[0] === 'search' && parts.length === 1) {
    return { status: 200, body: await globalSearch(query.q || '', query.lang || 'en') };
  }
  if (parts[0] === 'feedback' && parts.length === 1) {
    if (method === 'POST') {
      return await submitFeedback(options.body || {});
    }
    return { status: 200, body: await getFeedback(query) };
  }
  if (parts[0] === 'telegram-webhook' && parts.length === 1 && method === 'POST') {
    return await handleTelegramWebhook(options.body || {});
  }

  return { status: 404, body: { error: 'Not found' } };
}
