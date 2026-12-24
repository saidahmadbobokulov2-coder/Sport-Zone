(function () {
  'use strict';

  var isLocalStaticPreview =
    window.location.protocol === 'file:' ||
    ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      window.location.port !== '3001' &&
      window.location.port !== '8888');

  var API_BASE = isLocalStaticPreview ? 'http://localhost:3001/api' : '/api';

  var DEFAULT_LEAGUES = [
    { slug: 'eng.1', name: 'Premier League', shortName: 'EPL', country: 'England', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/23.png' },
    { slug: 'esp.1', name: 'La Liga', shortName: 'LAL', country: 'Spain', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/15.png' },
    { slug: 'ita.1', name: 'Serie A', shortName: 'SER', country: 'Italy', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/12.png' },
    { slug: 'ger.1', name: 'Bundesliga', shortName: 'BUN', country: 'Germany', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/10.png' },
    { slug: 'fra.1', name: 'Ligue 1', shortName: 'L1', country: 'France', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/9.png' },
    { slug: 'uefa.champions', name: 'UEFA Champions League', shortName: 'UCL', country: 'Europe', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2.png' },
    { slug: 'uefa.europa', name: 'UEFA Europa League', shortName: 'UEL', country: 'Europe', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png' },
    { slug: 'por.1', name: 'Primeira Liga', shortName: 'POR', country: 'Portugal', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/14.png' },
    { slug: 'ksa.1', name: 'Saudi Pro League', shortName: 'SPL', country: 'Saudi Arabia', logo: 'ksa-logo.svg' },
    { slug: 'usa.1', name: 'MLS', shortName: 'MLS', country: 'USA', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/19.png' }
  ];

  var CUP_COMPETITIONS = [
    { slug: 'uefa.europa.conf', name: 'UEFA Conference League', shortName: 'UECL', country: 'Europe', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/20296.png' },
    { slug: 'uefa.super_cup', name: 'UEFA Super Cup', shortName: 'USC', country: 'Europe', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/1746.png' },
    { slug: 'esp.copa_del_rey', name: 'Copa del Rey', shortName: 'CDR', country: 'Spain', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/80.png' },
    { slug: 'esp.super_cup', name: 'Spanish Super Cup', shortName: 'SSC', country: 'Spain', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/431.png' },
    { slug: 'eng.league_cup', name: 'Carabao Cup', shortName: 'EFL', country: 'England', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/41.png' },
    { slug: 'eng.fa', name: 'FA Cup', shortName: 'FAC', country: 'England', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/40.png' },
    { slug: 'eng.charity', name: 'Community Shield', shortName: 'CSH', country: 'England', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/42.png' },
    { slug: 'ita.coppa_italia', name: 'Coppa Italia', shortName: 'COP', country: 'Italy', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2192.png' },
    { slug: 'ita.super_cup', name: 'Supercoppa Italiana', shortName: 'SCI', country: 'Italy', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2193.png' },
    { slug: 'ger.dfb_pokal', name: 'DFB Pokal', shortName: 'DFB', country: 'Germany', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2061.png' },
    { slug: 'ger.super_cup', name: 'DFL-Supercup', shortName: 'DSC', country: 'Germany', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2062.png' },
    { slug: 'fra.coupe_de_france', name: 'Coupe de France', shortName: 'CDF', country: 'France', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/182.png' },
    { slug: 'fra.super_cup', name: 'Trophée des Champions', shortName: 'TDC', country: 'France', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/183.png' },
    { slug: 'por.taca.portugal', name: 'Taça de Portugal', shortName: 'TDP', country: 'Portugal', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/14.png' },
    { slug: 'por.league_cup', name: 'Taça da Liga', shortName: 'TDL', country: 'Portugal', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/14.png' },
    { slug: 'por.super_cup', name: 'Supertaça Cândido de Oliveira', shortName: 'STP', country: 'Portugal', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/14.png' },
    { slug: 'ksa.kings.cup', name: "King's Cup", shortName: 'KKC', country: 'Saudi Arabia', logo: 'ksa-logo.svg' },
    { slug: 'ksa.super_cup', name: 'Saudi Super Cup', shortName: 'SSC', country: 'Saudi Arabia', logo: 'ksa-logo.svg' },
    { slug: 'usa.open', name: 'US Open Cup', shortName: 'USO', country: 'USA', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/19.png' }
  ];
  function makeIntlBadge(code, bg1, bg2, accent, shape) {
    var safeCode = String(code || 'INTL').slice(0, 5);
    var fs = safeCode.length >= 5 ? 11 : safeCode.length === 4 ? 12.5 : 14;
    var motif = '';
    if (shape === 'trophy') {
      motif = '<path d="M22 14h20v8c0 6-4.5 11-10 11s-10-5-10-11v-8z" fill="' + accent + '"/>' +
        '<path d="M18 16h4v6c-2.5 0-4-1.8-4-4v-2zm24 0h4v2c0 2.2-1.5 4-4 4v-6z" fill="' + accent + '" opacity="0.85"/>' +
        '<rect x="29.5" y="32" width="5" height="6" fill="' + accent + '"/>' +
        '<rect x="25" y="38" width="14" height="3.5" rx="1.5" fill="' + accent + '"/>';
    } else if (shape === 'stars') {
      motif = '<circle cx="32" cy="24" r="10.5" fill="none" stroke="' + accent + '" stroke-width="2" stroke-dasharray="3.2 3.5"/>' +
        '<circle cx="32" cy="24" r="5" fill="' + accent + '" opacity="0.9"/>';
    } else if (shape === 'ribbon') {
      motif = '<path d="M16 18l16-6 16 6v9c0 8-16 13-16 13s-16-5-16-13v-9z" fill="none" stroke="' + accent + '" stroke-width="2.5"/>' +
        '<path d="M20 21l24 8M20 29l24-8" stroke="#ffffff" stroke-width="2.2" opacity="0.85"/>';
    } else {
      motif = '<circle cx="32" cy="24" r="10.5" fill="none" stroke="' + accent + '" stroke-width="2.2"/>' +
        '<ellipse cx="32" cy="24" rx="5" ry="10.5" fill="none" stroke="' + accent + '" stroke-width="1.6"/>' +
        '<line x1="21.5" y1="24" x2="42.5" y2="24" stroke="' + accent + '" stroke-width="1.6"/>';
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + bg1 + '"/><stop offset="100%" stop-color="' + bg2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="64" height="64" rx="16" fill="url(#g)"/>' +
      '<rect x="2" y="2" width="60" height="60" rx="14" fill="none" stroke="' + accent + '" stroke-opacity="0.45" stroke-width="1.5"/>' +
      motif +
      '<text x="32" y="54" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="' + fs + '" font-weight="800" letter-spacing="0.4">' + safeCode + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  var INTERNATIONAL_LEAGUES = [
    { slug: 'uefa.nations', name: 'UEFA Nations League', uzName: 'UEFA Millatlar Ligasi', shortName: 'UNL', country: 'Europe', logo: makeIntlBadge('UNL', '#0b2239', '#064e3b', '#38bdf8', 'ribbon') },
    { slug: 'fifa.world', name: 'FIFA World Cup', uzName: 'FIFA Jahon Chempionati', shortName: 'WC', country: 'World', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/4.png' },
    { slug: 'fifa.worldq.afc', name: 'WCQ Asia (AFC)', uzName: 'JCh Saralash — Osiyo', shortName: 'WCQ AFC', country: 'Asia', logo: makeIntlBadge('AFC', '#1e293b', '#065f46', '#fbbf24', 'globe') },
    { slug: 'fifa.worldq.uefa', name: 'WCQ Europe (UEFA)', uzName: 'JCh Saralash — Yevropa', shortName: 'WCQ UEFA', country: 'Europe', logo: makeIntlBadge('UEFA', '#0f172a', '#1e3a8a', '#60a5fa', 'stars') },
    { slug: 'fifa.worldq.conmebol', name: 'WCQ South America', uzName: 'JCh Saralash — CONMEBOL', shortName: 'WCQ SA', country: 'South America', logo: makeIntlBadge('SA', '#064e3b', '#14532d', '#facc15', 'globe') },
    { slug: 'fifa.worldq.caf', name: 'WCQ Africa (CAF)', uzName: 'JCh Saralash — Afrika', shortName: 'WCQ CAF', country: 'Africa', logo: makeIntlBadge('CAF', '#14532d', '#7c2d12', '#fbbf24', 'globe') },
    { slug: 'fifa.worldq.concacaf', name: 'WCQ CONCACAF', uzName: 'JCh Saralash — CONCACAF', shortName: 'WCQ NA', country: 'North America', logo: makeIntlBadge('NA', '#0c4a6e', '#1e293b', '#34d399', 'globe') },
    { slug: 'uefa.euro', name: 'UEFA Euro', uzName: 'UEFA EURO', shortName: 'EURO', country: 'Europe', logo: makeIntlBadge('EURO', '#172554', '#0284c7', '#e2e8f0', 'trophy') },
    { slug: 'conmebol.america', name: 'Copa América', uzName: 'Copa América', shortName: 'COPA', country: 'South America', logo: makeIntlBadge('COPA', '#0c4a6e', '#1d4ed8', '#fbbf24', 'trophy') },
    { slug: 'afc.asian.cup', name: 'AFC Asian Cup', uzName: 'AFC Osiyo Kubogi', shortName: 'ACUP', country: 'Asia', logo: makeIntlBadge('ASIA', '#4c1d95', '#9d174d', '#fbbf24', 'trophy') },
    { slug: 'caf.nations', name: 'Africa Cup of Nations', uzName: 'Afrika Kubogi (AFCON)', shortName: 'AFCON', country: 'Africa', logo: makeIntlBadge('AFCON', '#064e3b', '#991b1b', '#fbbf24', 'trophy') },
    { slug: 'concacaf.nations.league', name: 'CONCACAF Nations League', uzName: 'CONCACAF Millatlar Ligasi', shortName: 'CNL', country: 'North America', logo: makeIntlBadge('CNL', '#0f172a', '#0369a1', '#facc15', 'ribbon') },
    { slug: 'fifa.friendly', name: 'International Friendly', uzName: "Xalqaro o'rtoqlik", shortName: 'INTL', country: 'World', logo: makeIntlBadge('INTL', '#0f172a', '#115e59', '#34d399', 'globe') }
  ];
  var INTL_SLUG_SET = {};
  INTERNATIONAL_LEAGUES.forEach(function (l) { INTL_SLUG_SET[l.slug] = true; });
  function getCompDisplayName(comp) {
    if (!comp) return '';
    return state.lang === 'uz' && comp.uzName ? comp.uzName : comp.name;
  }
  var ALL_MATCH_COMPETITIONS = DEFAULT_LEAGUES.concat(CUP_COMPETITIONS, INTERNATIONAL_LEAGUES);

  var STORAGE = {
    lang: 'sportzone_lang',
    theme: 'sportzone_theme',
    tz: 'sportzone_timezone',
    favs: 'sportzone_favorites',
    recent: 'sportzone_recent_matches',
    subs: 'sportzone_match_subs',
    notifs: 'sportzone_notifications',
    votes: 'sportzone_match_votes',
    feedback: 'sportzone_feedback_items',
    feedbackAuthor: 'sportzone_feedback_author'
  };

  var TIMEZONES = [
    { id: 'Asia/Tashkent', short: 'UZT +5', label: 'Tashkent (UTC+5)' },
    { id: 'Europe/London', short: 'London', label: 'London (GMT/BST)' },
    { id: 'Europe/Madrid', short: 'Madrid', label: 'Madrid / CET' },
    { id: 'Europe/Moscow', short: 'MSK +3', label: 'Moscow (UTC+3)' },
    { id: 'Asia/Dubai', short: 'DXB +4', label: 'Dubai (UTC+4)' },
    { id: 'America/New_York', short: 'NY ET', label: 'New York (ET)' }
  ];

  var LOCALE_MAP = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' };
  var FLAG_SVGS = {
    uz: '<svg class="flag-svg" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.33" fill="#0099B5"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#1EB53A"/><rect y="5.1" width="24" height="0.7" fill="#CE1126"/><rect y="10.2" width="24" height="0.7" fill="#CE1126"/><circle cx="4.2" cy="2.7" r="1.4" fill="#FFFFFF"/><circle cx="4.8" cy="2.7" r="1.15" fill="#0099B5"/></svg>',
    ru: '<svg class="flag-svg" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="5.33" width="24" height="5.34" fill="#0039A6"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/></svg>',
    en: '<svg class="flag-svg" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#012169"/><path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" stroke-width="3"/><path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" stroke-width="1.4"/><path d="M12 0V16M0 8H24" stroke="#FFFFFF" stroke-width="4.8"/><path d="M12 0V16M0 8H24" stroke="#C8102E" stroke-width="2.6"/></svg>'
  };

  var ICON_PATHS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    bellOff: '<path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    starFilled: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>',
    ball: '<circle cx="12" cy="12" r="9"/><polygon points="12 7.5 15.8 10.3 14.3 14.8 9.7 14.8 8.2 10.3"/><path d="M12 3v4.5M20.5 9.2 15.8 10.3M17.3 19.2 14.3 14.8M6.7 19.2 9.7 14.8M3.5 9.2 8.2 10.3"/>',
    swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    whistle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5"/>',
    theme: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" opacity="0.25"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    telegram: '<path d="m22 3-9.3 18.5-3.2-6.5L3 11.8 22 3Z"/><path d="M9.5 15 22 3"/>',
    xBrand: '<path d="M4 4l16 16"/><path d="M20 4 4 20"/>',
    instagram: '<rect width="18" height="18" x="3" y="3" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.7" fill="currentColor"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
    sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/>'
  };

  function svgIcon(name, extraClass) {
    var body = ICON_PATHS[name] || '';
    var cls = 'ui-icon' + (extraClass ? ' ' + extraClass : '');
    return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  var FALLBACK_TEAM_LOGO_URI = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
      '<rect x="3" y="3" width="42" height="42" rx="12" fill="#111d27" stroke="#10b981" stroke-opacity="0.45" stroke-width="2"/>' +
      '<path d="M24 10 12 14.8v8.4c0 7.4 5.1 13.1 12 14.8 6.9-1.7 12-7.4 12-14.8v-8.4L24 10Z" fill="#0d221c" stroke="#34d399" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="24" cy="23.5" r="4.5" fill="none" stroke="#34d399" stroke-width="2"/>' +
    '</svg>'
  );
  window.__SZ_TEAM_FALLBACK = FALLBACK_TEAM_LOGO_URI;

  function buildTeamLogoImg(logoUrl, cls, styleAttr) {
    var bad = !logoUrl || /default[-_]?team|default\.png|no[-_]?logo|placeholder|blank/i.test(String(logoUrl));
    var src = bad ? FALLBACK_TEAM_LOGO_URI : logoUrl;
    return '<img' +
      (cls ? ' class="' + cls + '"' : '') +
      (styleAttr ? ' style="' + styleAttr + '"' : '') +
      ' src="' + esc(src) + '" alt="" loading="lazy" onload="if(this.naturalWidth&&this.naturalWidth<=2){this.onload=null;this.src=window.__SZ_TEAM_FALLBACK;}" onerror="this.onerror=null;this.src=window.__SZ_TEAM_FALLBACK;" />';
  }

  var LANG_META = {
    uz: { flag: FLAG_SVGS.uz, code: 'UZ' },
    ru: { flag: FLAG_SVGS.ru, code: 'RU' },
    en: { flag: FLAG_SVGS.en, code: 'EN' }
  };

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  var state = {
    user: null,
    lang: ['uz', 'ru', 'en'].indexOf(localStorage.getItem(STORAGE.lang)) !== -1
      ? localStorage.getItem(STORAGE.lang)
      : 'uz',
    theme: localStorage.getItem(STORAGE.theme) === 'light' ? 'light' : 'dark',
    timeZone: localStorage.getItem(STORAGE.tz) || 'Asia/Tashkent',
    favorites: readJson(STORAGE.favs, { teams: [], leagues: [] }),
    recentMatches: readJson(STORAGE.recent, []),
    subscribedMatches: readJson(STORAGE.subs, []),
    notifications: readJson(STORAGE.notifs, []),
    matchVotes: readJson(STORAGE.votes, {}),
    leagues: DEFAULT_LEAGUES.slice(),
    prevScores: {},
    pollTimer: null,
    countdownTimer: null,
    deferredInstallPrompt: null,
    // View-specific filters
    homeStandingsLeague: 'eng.1',
    liveFilter: { league: 'all', status: 'all', date: '', autoRefresh: true },
    matchesFilter: { range: 'today', date: '', league: 'all' },
    standingsLeague: 'eng.1',
    nationalLeague: 'uefa.nations',
    leadersTab: 'scorers',
    leadersSeason: '',
    newsFilter: { category: 'all', search: '' },
    teamsFilter: { league: 'all', search: '' },
    matchDetailTab: 'events',
    feedbackFilter: 'all',
    feedbackForm: {
      type: 'bug',
      section: 'general',
      rating: 0
    }
  };

  // --- Helpers ---
  function decodeHtmlEntities(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&quot;/gi, '"')
      .replace(/&apos;|&#39;|&#x27;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n)); })
      .replace(/&amp;/gi, '&');
  }

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function t(key, vars) {
    var dict = window.SPORTZONE_TRANSLATIONS[state.lang] || window.SPORTZONE_TRANSLATIONS.uz;
    var parts = key.split('.');
    var cur = dict;
    for (var i = 0; i < parts.length; i++) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, parts[i])) {
        cur = cur[parts[i]];
      } else {
        cur = null;
        break;
      }
    }
    if (typeof cur !== 'string') return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        cur = cur.replace(new RegExp('\\{\\{' + k + '\\}\\}', 'g'), String(vars[k]));
      });
    }
    return cur;
  }

  function buildApiUrl(path, params) {
    var base = API_BASE.indexOf('http') === 0
      ? API_BASE
      : (window.location.origin && window.location.origin !== 'null' ? window.location.origin : '') + API_BASE;
    var url = new URL(base + path);
    if (params) {
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
          url.searchParams.set(k, String(params[k]));
        }
      });
    }
    return url.toString();
  }

  function fetchWithTimeout(url, timeoutMs) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs || 10000) : null;
    return fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller ? controller.signal : undefined
    }).finally(function () {
      if (timer) clearTimeout(timer);
    });
  }

  var localBackendUnavailable = false;
  var clientTeamsCache = {};
  var clientTransCache = {};
  var TRANS_STORAGE_KEY = 'sportzone_news_trans_v2';

  (function loadClientTransCache() {
    try {
      var raw = sessionStorage.getItem(TRANS_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') clientTransCache = parsed;
      }
    } catch (e) {}
  })();

  function saveClientTransCache() {
    try {
      var keys = Object.keys(clientTransCache);
      if (keys.length > 600) {
        keys.slice(0, keys.length - 500).forEach(function (k) { delete clientTransCache[k]; });
      }
      sessionStorage.setItem(TRANS_STORAGE_KEY, JSON.stringify(clientTransCache));
    } catch (e) {}
  }

  function normalizeClientLang(lang) {
    var c = String(lang || 'en').toLowerCase().trim();
    return (c === 'uz' || c === 'ru' || c === 'en') ? c : 'en';
  }

  function fetchGoogleTranslateClient(text, targetLang) {
    var url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' +
      encodeURIComponent(targetLang) + '&dt=t&q=' + encodeURIComponent(text);
    return fetchWithTimeout(url, 6000).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      if (!data || !Array.isArray(data[0])) throw new Error('Bad translate response');
      return decodeHtmlEntities(data[0].map(function (seg) { return Array.isArray(seg) ? (seg[0] || '') : ''; }).join(''));
    });
  }

  function fetchMyMemoryClient(text, targetLang) {
    var url = 'https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(text) + '&langpair=en|' + encodeURIComponent(targetLang);
    return fetchWithTimeout(url, 6000).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      var out = (data && data.responseData && data.responseData.translatedText) || '';
      if (!out || /MYMEMORY WARNING/i.test(out)) throw new Error('MyMemory unavailable');
      return decodeHtmlEntities(out);
    });
  }

  function translateSingleClient(text, targetLang) {
    var key = targetLang + ':' + text;
    if (clientTransCache[key]) return Promise.resolve(clientTransCache[key]);
    return fetchGoogleTranslateClient(text, targetLang).then(function (out) {
      var trimmed = String(out || '').trim();
      if (trimmed) {
        clientTransCache[key] = trimmed;
        return trimmed;
      }
      throw new Error('empty');
    }).catch(function () {
      return fetchMyMemoryClient(text, targetLang).then(function (out2) {
        var trimmed2 = String(out2 || '').trim();
        if (trimmed2) {
          clientTransCache[key] = trimmed2;
          return trimmed2;
        }
        return text;
      }).catch(function () {
        return text;
      });
    });
  }

  function translateBatchClient(texts, targetLang) {
    var lang = normalizeClientLang(targetLang);
    if (lang === 'en' || !texts.length) return Promise.resolve(texts);

    var cleanInputs = texts.map(function (txt) { return String(txt || '').replace(/\r?\n+/g, ' ').trim(); });
    var results = cleanInputs.slice();
    var pendingMap = {};
    var uniqueTexts = [];

    cleanInputs.forEach(function (txt, idx) {
      if (!txt) return;
      var key = lang + ':' + txt;
      if (clientTransCache[key]) {
        results[idx] = clientTransCache[key];
      } else {
        if (!pendingMap[txt]) {
          pendingMap[txt] = [];
          uniqueTexts.push(txt);
        }
        pendingMap[txt].push(idx);
      }
    });

    if (!uniqueTexts.length) return Promise.resolve(results);

    var chunks = [];
    var current = [];
    var currentLen = 0;
    uniqueTexts.forEach(function (txt) {
      var est = encodeURIComponent(txt).length + 6;
      if (current.length && (current.length >= 10 || currentLen + est > 1800)) {
        chunks.push(current);
        current = [];
        currentLen = 0;
      }
      current.push(txt);
      currentLen += est;
    });
    if (current.length) chunks.push(current);

    return Promise.allSettled(chunks.map(function (chunk) {
      return fetchGoogleTranslateClient(chunk.join('\n'), lang).then(function (translated) {
        var lines = String(translated || '').split(/\r?\n/);
        if (lines.length === chunk.length) {
          chunk.forEach(function (orig, i) {
            var val = String(lines[i] || '').trim() || orig;
            clientTransCache[lang + ':' + orig] = val;
            (pendingMap[orig] || []).forEach(function (targetIdx) {
              results[targetIdx] = val;
            });
          });
          return;
        }
        throw new Error('line mismatch');
      }).catch(function () {
        return Promise.allSettled(chunk.map(function (orig) {
          return translateSingleClient(orig, lang).then(function (val) {
            (pendingMap[orig] || []).forEach(function (targetIdx) {
              results[targetIdx] = val;
            });
          });
        }));
      });
    })).then(function () {
      saveClientTransCache();
      return results;
    });
  }

  function translateArticlesClient(articles, lang) {
    var targetLang = normalizeClientLang(lang);
    if (targetLang === 'en' || !articles || !articles.length) {
      return Promise.resolve(articles || []);
    }
    var texts = [];
    articles.forEach(function (a) {
      texts.push(a.headline || '');
      texts.push(a.description || '');
    });
    return translateBatchClient(texts, targetLang).then(function (translated) {
      return articles.map(function (a, idx) {
        return Object.assign({}, a, {
          headline: translated[idx * 2] || a.headline,
          description: translated[idx * 2 + 1] || a.description,
          lang: targetLang
        });
      });
    });
  }

  function ensureNewsTranslated(res, lang) {
    var targetLang = normalizeClientLang(lang);
    var items = (res && res.articles) || [];
    if (targetLang === 'en' || !items.length || (res && res.lang === targetLang)) {
      return Promise.resolve(res);
    }
    return translateArticlesClient(items, targetLang).then(function (translated) {
      return Object.assign({}, res, { articles: translated, lang: targetLang });
    });
  }

  var clientLeadersCache = {};

  function directEspnFallback(path, params) {
    var ESPN_SITE = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
    var ESPN_V2 = 'https://site.api.espn.com/apis/v2/sports/soccer';
    var ESPN_V2_ALT = 'https://site.web.api.espn.com/apis/v2/sports/soccer';
    var ESPN_PLAYER = 'https://site.web.api.espn.com/apis/common/v3/sports/soccer/athletes';

    function fetchJson(url) {
      return fetchWithTimeout(url, 10000).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }

    function leagueMeta(slug, fallbackName) {
      return ALL_MATCH_COMPETITIONS.find(function (l) { return l.slug === slug; }) || {
        slug: slug, name: fallbackName || slug, shortName: slug.toUpperCase(), country: '', logo: ''
      };
    }

    function shiftYmd(ymd, deltaDays) {
      var parts = ymd.split('-').map(Number);
      var dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
      return dt.toISOString().slice(0, 10);
    }

    function buildDatesParam(p) {
      var today = getYmdInZone(new Date(), (p && p.tz) || state.timeZone);
      if (p && p.date) return p.date.replace(/-/g, '');
      var rng = (p && p.range) || 'today';
      if (rng === 'yesterday') return shiftYmd(today, -1).replace(/-/g, '');
      if (rng === 'tomorrow') return shiftYmd(today, 1).replace(/-/g, '');
      if (rng === 'upcoming') return today.replace(/-/g, '') + '-' + shiftYmd(today, 7).replace(/-/g, '');
      if (rng === 'results') return shiftYmd(today, -7).replace(/-/g, '') + '-' + today.replace(/-/g, '');
      return today.replace(/-/g, '');
    }

    function mapEvStatus(st) {
      var tp = (st && st.type) || {};
      var s = tp.state || '';
      var n = String(tp.name || '').toUpperCase();
      var d = String(tp.shortDetail || tp.detail || '').toUpperCase();
      var isLive = s === 'in';
      var isCompleted = s === 'post';
      var isScheduled = s === 'pre';
      var code = isLive ? 'live' : n.indexOf('POSTPONED') !== -1 ? 'postponed' : n.indexOf('CANCEL') !== -1 ? 'cancelled' : isCompleted ? (n.indexOf('PEN') !== -1 ? 'ft_pen' : n.indexOf('AET') !== -1 ? 'ft_aet' : 'finished') : isScheduled ? 'scheduled' : 'unknown';
      return {
        isLive: isLive,
        isHalftime: isLive && (n.indexOf('HALFTIME') !== -1 || d === 'HT'),
        isScheduled: isScheduled,
        isCompleted: isCompleted,
        displayClock: (st && st.displayClock) || tp.shortDetail || '',
        code: code
      };
    }

    function pickLogo(tm) {
      if (!tm) return '';
      var isBad = function (u) {
        return !u || /default[-_]?team|default\.png|no[-_]?logo|placeholder|blank/i.test(String(u));
      };
      if (tm.logo && !isBad(tm.logo)) return tm.logo;
      if (Array.isArray(tm.logos)) {
        for (var i = 0; i < tm.logos.length; i++) {
          if (tm.logos[i] && tm.logos[i].href && !isBad(tm.logos[i].href)) return tm.logos[i].href;
        }
      }
      return '';
    }

    function normComp(c, isSched) {
      var tm = (c && c.team) || {};
      var rawVal = c && c.score;
      if (rawVal && typeof rawVal === 'object') {
        rawVal = rawVal.value != null ? rawVal.value : rawVal.displayValue;
      }
      var sc = (!isSched && rawVal !== undefined && rawVal !== null && rawVal !== '') ? Number(rawVal) : null;
      return {
        id: String(tm.id || (c && c.id) || ''),
        name: tm.displayName || tm.name || 'Team',
        shortName: tm.shortDisplayName || tm.abbreviation || tm.name || 'Team',
        logo: pickLogo(tm),
        score: isNaN(sc) ? null : sc,
        winner: Boolean(c && c.winner)
      };
    }

    function normEvent(ev, slug, lName) {
      var comp = (ev.competitions && ev.competitions[0]) || {};
      var comps = comp.competitors || [];
      var h = comps.find(function (c) { return c.homeAway === 'home'; }) || comps[0] || {};
      var a = comps.find(function (c) { return c.homeAway === 'away'; }) || comps[1] || {};
      var st = mapEvStatus(comp.status || ev.status);
      var meta = leagueMeta(slug, lName);
      return {
        id: String(ev.id),
        date: ev.date || comp.date || '',
        league: { slug: meta.slug, name: meta.name, shortName: meta.shortName, logo: meta.logo },
        venue: comp.venue ? { name: comp.venue.fullName || '', city: (comp.venue.address && comp.venue.address.city) || '' } : null,
        status: st,
        homeTeam: normComp(h, st.isScheduled),
        awayTeam: normComp(a, st.isScheduled)
      };
    }

    function format365Date(ymd) {
      var pts = ymd.split('-');
      return pts[2] + '/' + pts[1] + '/' + pts[0];
    }

    function map365Competition(comp) {
      if (!comp) return null;
      var id = Number(comp.id);
      var cid = Number(comp.countryId);
      var nm = String(comp.name || '');
      var lower = nm.toLowerCase();
      var byId = {
        7: 'eng.1',
        11: 'esp.1',
        17: 'ita.1',
        25: 'ger.1',
        35: 'fra.1',
        572: 'uefa.champions',
        573: 'uefa.europa',
        7082: 'uefa.europa.conf',
        104: 'usa.1',
        73: 'por.1',
        75: 'por.taca.portugal',
        37: 'fra.coupe_de_france',
        10: 'eng.fa',
        14: 'eng.league_cup',
        13: 'esp.copa_del_rey',
        20: 'ita.coppa_italia',
        28: 'ger.dfb_pokal',
        649: 'ksa.1',
        6164: 'ksa.super_cup',
        650: 'ksa.kings.cup',
        7016: 'uefa.nations',
        571: 'fifa.world',
        570: 'fifa.friendly',
        681: 'fifa.friendly',
        132: 'conmebol.america',
        167: 'caf.nations'
      };
      var slug = byId[id] || null;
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
      if (!slug && /concacaf nations league/i.test(lower)) slug = 'concacaf.nations.league';
      if (!slug && /nations league/i.test(lower)) slug = 'uefa.nations';
      if (!slug && /world cup.*qualif|wc.*qualif/i.test(lower)) {
        slug = /asia|afc/i.test(lower) ? 'fifa.worldq.afc'
          : /south america|conmebol/i.test(lower) ? 'fifa.worldq.conmebol'
          : /africa|caf/i.test(lower) ? 'fifa.worldq.caf'
          : /concacaf|north/i.test(lower) ? 'fifa.worldq.concacaf'
          : 'fifa.worldq.uefa';
      }
      if (!slug && /world cup/i.test(lower)) slug = 'fifa.world';
      if (!slug && /asian cup/i.test(lower)) slug = 'afc.asian.cup';
      if (!slug && /copa america/i.test(lower)) slug = 'conmebol.america';
      if (!slug && /africa cup|afcon/i.test(lower)) slug = 'caf.nations';
      if (!slug && /\beuro\b|european championship/i.test(lower)) slug = 'uefa.euro';
      if (!slug && /friendl/i.test(lower)) slug = 'fifa.friendly';
      if (!slug) return null;
      var meta = leagueMeta(slug, nm);
      var displayName = (slug === 'ksa.1' && id === 6164) ? 'Saudi Super Cup' : meta.name;
      return { slug: slug, name: displayName, shortName: meta.shortName, logo: meta.logo };
    }

    function map365Logo(compObj) {
      if (!compObj || !compObj.id) return '';
      var v = compObj.imageVersion || 1;
      return 'https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v' + v + '/Competitors/' + compObj.id;
    }

    function map365Status(g) {
      var sg = Number(g.statusGroup);
      var stTxt = String(g.statusText || '').toLowerCase();
      var isLive = sg === 3;
      var isCompleted = sg === 4;
      var isScheduled = sg === 2 || (!isLive && !isCompleted);
      var isHalftime = isLive && (stTxt.indexOf('half') !== -1 || stTxt === 'ht');
      var code = isLive ? (isHalftime ? 'halftime' : 'live')
        : stTxt.indexOf('postponed') !== -1 ? 'postponed'
        : stTxt.indexOf('cancel') !== -1 ? 'cancelled'
        : isCompleted ? (stTxt.indexOf('pen') !== -1 ? 'ft_pen' : stTxt.indexOf('aet') !== -1 ? 'ft_aet' : 'finished')
        : 'scheduled';
      return {
        isLive: isLive,
        isHalftime: isHalftime,
        isScheduled: isScheduled,
        isCompleted: isCompleted,
        displayClock: g.gameTimeDisplay || (isLive && g.gameTime > 0 ? (g.gameTime + "'") : (isCompleted ? 'FT' : '')),
        code: code
      };
    }

    function norm365Game(g, compInfo) {
      var st = map365Status(g);
      var h = g.homeCompetitor || {};
      var a = g.awayCompetitor || {};
      var hs = (!st.isScheduled && h.score != null && Number(h.score) >= 0) ? Number(h.score) : null;
      var as = (!st.isScheduled && a.score != null && Number(a.score) >= 0) ? Number(a.score) : null;
      return {
        id: '365_' + g.id,
        date: g.startTime || '',
        league: compInfo,
        venue: g.venue ? { name: g.venue.name || '', city: '' } : null,
        status: st,
        homeTeam: {
          id: String(h.id || ''),
          name: h.name || h.longName || 'Home',
          shortName: h.shortName || h.symbolicName || h.name || 'Home',
          logo: map365Logo(h),
          score: hs,
          winner: Boolean(h.isWinner)
        },
        awayTeam: {
          id: String(a.id || ''),
          name: a.name || a.longName || 'Away',
          shortName: a.shortName || a.symbolicName || a.name || 'Away',
          logo: map365Logo(a),
          score: as,
          winner: Boolean(a.isWinner)
        }
      };
    }

    function normTeamKey(name) {
      return String(name || '')
        .toLowerCase()
        .replace(/\b(fc|cf|sc|ac|afc|club|jeddah|riyadh|al)\b/g, '')
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 8);
    }

    var RELATED_CUP_SLUGS = {
      'eng.1': ['eng.1', 'eng.fa', 'eng.league_cup', 'eng.charity'],
      'esp.1': ['esp.1', 'esp.copa_del_rey', 'esp.super_cup'],
      'ita.1': ['ita.1', 'ita.coppa_italia', 'ita.super_cup'],
      'ger.1': ['ger.1', 'ger.dfb_pokal', 'ger.super_cup'],
      'fra.1': ['fra.1', 'fra.coupe_de_france', 'fra.super_cup'],
      'por.1': ['por.1', 'por.taca.portugal'],
      'ksa.1': ['ksa.1', 'ksa.kings.cup'],
      'usa.1': ['usa.1', 'usa.open'],
      'uefa.champions': ['uefa.champions', 'uefa.champions_qual', 'uefa.super_cup'],
      'uefa.europa': ['uefa.europa', 'uefa.europa_qual']
    };

    function expandLeagueSlugs(leagueFilter) {
      if (!leagueFilter || leagueFilter === 'all') {
        return ALL_MATCH_COMPETITIONS.map(function (l) { return l.slug; });
      }
      return RELATED_CUP_SLUGS[leagueFilter] || [leagueFilter];
    }

    function fetch365Matches(startYmd, endYmd, allowedSlugs, tz) {
      var url = 'https://webws.365scores.com/web/games/allscores/?appTypeId=5&langId=1&timezoneName=' +
        encodeURIComponent(tz || 'Asia/Tashkent') +
        '&userCountryId=1&sports=1&startDate=' + encodeURIComponent(format365Date(startYmd)) +
        '&endDate=' + encodeURIComponent(format365Date(endYmd));
      return fetchJson(url).then(function (data) {
        var compMap = {};
        (data.competitions || []).forEach(function (c) { compMap[c.id] = c; });
        var list = [];
        (data.games || []).forEach(function (g) {
          var mappedComp = map365Competition(compMap[g.competitionId]);
          if (!mappedComp) return;
          if (allowedSlugs && allowedSlugs.indexOf(mappedComp.slug) === -1) return;
          list.push(norm365Game(g, mappedComp));
        });
        return list;
      }).catch(function () { return []; });
    }

    function buildDateRangeWindow(p) {
      var tz = (p && p.tz) || state.timeZone;
      var today = getYmdInZone(new Date(), tz);
      var wideSingle = Boolean((!p || !p.date) && p && p.league && p.league !== 'all');
      var startYmd = (p && p.date) || today;
      var endYmd = (p && p.date) || today;
      var rng = (p && p.range) || 'today';
      if (!p || !p.date) {
        if (rng === 'yesterday') { startYmd = shiftYmd(today, -1); endYmd = startYmd; }
        else if (rng === 'tomorrow') { startYmd = shiftYmd(today, 1); endYmd = startYmd; }
        else if (rng === 'upcoming') { startYmd = today; endYmd = shiftYmd(today, wideSingle ? 90 : 7); }
        else if (rng === 'results') { startYmd = shiftYmd(today, wideSingle ? -45 : -7); endYmd = today; }
        else if (rng === 'intl') { startYmd = shiftYmd(today, -90); endYmd = shiftYmd(today, 270); }
      }
      var days = [];
      if (rng === 'intl') {
        days.push('');
        days.push(shiftYmd(today, -40).replace(/-/g, '') + '-' + today.replace(/-/g, ''));
        days.push(today.replace(/-/g, '') + '-' + shiftYmd(today, 40).replace(/-/g, ''));
        days.push('20261006-20261016');
        days.push('20261110-20261120');
        days.push('20261215-20261231');
        days.push('20270101-20270131');
        days.push('20270320-20270403');
        days.push('20270604-20270618');
      } else if (wideSingle && rng === 'upcoming') {
        days.push('');
        days.push(today.replace(/-/g, '') + '-' + shiftYmd(today, 45).replace(/-/g, ''));
        days.push('20270320-20270403');
        days.push('20270604-20270618');
      } else if (wideSingle && rng === 'results') {
        days.push('');
        days.push(startYmd.replace(/-/g, '') + '-' + endYmd.replace(/-/g, ''));
        days.push('20261110-20261120');
      } else {
        var cur = shiftYmd(startYmd, -1);
        while (cur <= endYmd && days.length < 10) {
          days.push(cur.replace(/-/g, ''));
          cur = shiftYmd(cur, 1);
        }
      }
      return { tz: tz, startYmd: startYmd, endYmd: endYmd, espnDays: days, skipDateCrop: Boolean(rng === 'intl' || (wideSingle && (rng === 'upcoming' || rng === 'results'))) };
    }

    if (path === '/leagues') {
      return Promise.resolve({ leagues: DEFAULT_LEAGUES.slice(), internationalLeagues: INTERNATIONAL_LEAGUES.slice() });
    }

    if (path === '/matches') {
      var p = params || {};
      var win = buildDateRangeWindow(p);
      var isAllLeagues = !p.league || p.league === 'all';
      var slugs = expandLeagueSlugs(p.league);

      var espnTasks = [];
      slugs.forEach(function (slug) {
        win.espnDays.forEach(function (dq) {
          var qUrl = dq
            ? (ESPN_SITE + '/' + encodeURIComponent(slug) + '/scoreboard?dates=' + dq + '&limit=200')
            : (ESPN_SITE + '/' + encodeURIComponent(slug) + '/scoreboard?limit=200');
          espnTasks.push(
            fetchJson(qUrl)
              .then(function (d) {
                var ln = (d.leagues && d.leagues[0] && d.leagues[0].name) || slug;
                return (d.events || []).map(function (ev) { return normEvent(ev, slug, ln); });
              })
          );
        });
      });

      var intl365Ids = { 'uefa.nations': '7016', 'fifa.world': '571', 'fifa.friendly': '570,681', 'conmebol.america': '132', 'caf.nations': '167' };
      var fxCompIds = slugs.map(function (s) { return intl365Ids[s] || ''; }).filter(Boolean).join(',');
      var fxEndpoints = [];
      if (fxCompIds && !p.date) {
        if (p.range === 'intl' || p.range === 'upcoming') {
          fxEndpoints.push('https://webws.365scores.com/web/games/fixtures/?appTypeId=5&langId=1&timezoneName=' + encodeURIComponent(win.tz) + '&userCountryId=1&competitions=' + fxCompIds);
        }
        if (p.range === 'intl' || p.range === 'results') {
          fxEndpoints.push('https://webws.365scores.com/web/games/results/?appTypeId=5&langId=1&timezoneName=' + encodeURIComponent(win.tz) + '&userCountryId=1&competitions=' + fxCompIds);
        }
      }
      var fx365Promise = fxEndpoints.length
        ? Promise.allSettled(fxEndpoints.map(fetchJson)).then(function (rList) {
            var games = [];
            rList.forEach(function (res) {
              if (res.status !== 'fulfilled' || !res.value || !Array.isArray(res.value.games)) return;
              res.value.games.forEach(function (g) {
                var mc = map365Competition({ id: g.competitionId, name: g.competitionDisplayName }) || leagueMeta(slugs[0], g.competitionDisplayName);
                games.push(norm365Game(g, mc));
              });
            });
            return games;
          }).catch(function () { return []; })
        : Promise.resolve([]);

      var uefaFxPromise = (slugs.indexOf('uefa.nations') !== -1 && !p.date && (p.range === 'intl' || p.range === 'upcoming'))
        ? fetchJson('https://match.uefa.com/v5/matches?competitionId=2014&seasonYear=2027&status=UPCOMING&offset=0&limit=60&order=ASC')
            .then(function (raw) {
              var arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.matches) ? raw.matches : []);
              var meta = leagueMeta('uefa.nations', 'UEFA Nations League');
              return arr.filter(function (m) { return m && m.homeTeam && m.awayTeam && m.kickOffTime && m.kickOffTime.dateTime; }).map(function (m) {
                var hN = m.homeTeam.internationalName || m.homeTeam.mediumName || 'Home';
                var aN = m.awayTeam.internationalName || m.awayTeam.mediumName || 'Away';
                var hCc = String(m.homeTeam.countryCode || '').toLowerCase();
                var aCc = String(m.awayTeam.countryCode || '').toLowerCase();
                var stUp = String(m.status || 'UPCOMING').toUpperCase();
                var isLive = stUp === 'LIVE';
                var isDone = stUp === 'FINISHED';
                var isSched = !isLive && !isDone;
                return {
                  id: 'uefa_' + m.id,
                  date: m.kickOffTime.dateTime,
                  league: { slug: meta.slug, name: meta.name, shortName: meta.shortName, logo: meta.logo },
                  venue: null,
                  status: { isLive: isLive, isHalftime: false, isScheduled: isSched, isCompleted: isDone, displayClock: isDone ? 'FT' : '', code: isLive ? 'live' : isDone ? 'finished' : 'scheduled' },
                  homeTeam: { id: String(m.homeTeam.id || ''), name: hN, shortName: hN, logo: m.homeTeam.logoUrl || (hCc.length === 2 ? ('https://flagcdn.com/w80/' + hCc + '.png') : ''), score: !isSched && m.score && m.score.total && m.score.total.home != null ? Number(m.score.total.home) : null, winner: false },
                  awayTeam: { id: String(m.awayTeam.id || ''), name: aN, shortName: aN, logo: m.awayTeam.logoUrl || (aCc.length === 2 ? ('https://flagcdn.com/w80/' + aCc + '.png') : ''), score: !isSched && m.score && m.score.total && m.score.total.away != null ? Number(m.score.total.away) : null, winner: false }
                };
              });
            }).catch(function () { return []; })
        : Promise.resolve([]);

      return Promise.all([
        Promise.allSettled(espnTasks),
        fetch365Matches(win.startYmd, win.endYmd, isAllLeagues ? null : slugs, win.tz),
        fx365Promise,
        uefaFxPromise
      ]).then(function (quad) {
        var espnResults = quad[0];
        var extra365 = (quad[1] || []).concat(quad[2] || []).concat(quad[3] || []);
        var seenIds = {};
        var seenMatchKeys = {};
        var out = [];
        var ok = 0;

        espnResults.forEach(function (r) {
          if (r.status === 'fulfilled') {
            ok++;
            r.value.forEach(function (m) {
              if (seenIds[m.id]) return;
              seenIds[m.id] = true;
              var dayKey = getYmdInZone(new Date(m.date), win.tz);
              var mKey = dayKey + ':' + normTeamKey(m.homeTeam.name) + ':' + normTeamKey(m.awayTeam.name);
              seenMatchKeys[mKey] = true;
              out.push(m);
            });
          }
        });

        extra365.forEach(function (m) {
          ok++;
          var dayKey = getYmdInZone(new Date(m.date), win.tz);
          var mKey = dayKey + ':' + normTeamKey(m.homeTeam.name) + ':' + normTeamKey(m.awayTeam.name);
          if (!seenIds[m.id] && !seenMatchKeys[mKey]) {
            seenIds[m.id] = true;
            seenMatchKeys[mKey] = true;
            out.push(m);
          }
        });

        if (!ok && isAllLeagues) throw new Error('Failed to fetch');

        if (!win.skipDateCrop) {
          out = out.filter(function (m) {
            if (p.status === 'live' && m.status.isLive) return true;
            var localDay = getYmdInZone(new Date(m.date), win.tz);
            return localDay >= win.startYmd && localDay <= win.endYmd;
          });
        }

        if (p.status === 'live') out = out.filter(function (m) { return m.status.isLive; });
        else if (p.status === 'scheduled') out = out.filter(function (m) { return m.status.isScheduled; });
        else if (p.status === 'finished') out = out.filter(function (m) { return m.status.isCompleted; });

        if (p.range === 'results' && !p.date) {
          var finished = out.filter(function (m) { return m.status.isCompleted; });
          if (finished.length) out = finished;
          out.sort(function (a, b) { return new Date(b.date).getTime() - new Date(a.date).getTime(); });
        } else {
          out.sort(function (a, b) {
            var liveDiff = Number(b.status.isLive) - Number(a.status.isLive);
            if (liveDiff !== 0) return liveDiff;
            return new Date(a.date).getTime() - new Date(b.date).getTime();
          });
        }
        return { matches: out, updatedAt: new Date().toISOString() };
      });
    }

    var matchDetailMatch = path.match(/^\/matches\/([^/]+)$/);
    if (matchDetailMatch) {
      var matchId = decodeURIComponent(matchDetailMatch[1]);
      if (matchId.indexOf('365_') === 0) {
        var raw365Id = matchId.slice(4);
        var url365 = 'https://webws.365scores.com/web/game/?appTypeId=5&langId=1&timezoneName=' +
          encodeURIComponent(state.timeZone || 'Asia/Tashkent') + '&gameId=' + encodeURIComponent(raw365Id);
        return fetchJson(url365).then(function (resp) {
          var g = resp.game;
          if (!g) throw new Error('Match not found');
          var compObj = (resp.competitions && resp.competitions[0]) || { id: g.competitionId, name: g.competitionDisplayName || 'Football' };
          var compInfo = map365Competition(compObj) || { slug: 'ksa.1', name: compObj.name || 'Football', shortName: 'FTB', logo: '' };
          var baseMatch = norm365Game(g, compInfo);
          var membersMap = {};
          [g.homeCompetitor, g.awayCompetitor].forEach(function (tm) {
            ((tm && tm.lineups && tm.lineups.members) || []).forEach(function (mb) {
              membersMap[mb.id] = mb.name || '';
            });
          });
          var events = (g.events || []).map(function (ev) {
            var en = String((ev.eventType && ev.eventType.name) || '').toLowerCase();
            var cat = en.indexOf('goal') !== -1 ? 'goal'
              : en.indexOf('red') !== -1 ? 'red_card'
              : en.indexOf('yellow') !== -1 ? 'yellow_card'
              : en.indexOf('sub') !== -1 ? 'substitution' : null;
            if (!cat) return null;
            var pName = membersMap[ev.playerId] || '';
            var extraName = (ev.extraPlayers && ev.extraPlayers[0] && membersMap[ev.extraPlayers[0]]) || '';
            return {
              category: cat,
              teamId: String(ev.competitorId || ''),
              teamName: String(ev.competitorId) === baseMatch.homeTeam.id ? baseMatch.homeTeam.name : baseMatch.awayTeam.name,
              clock: ev.gameTimeDisplay || (ev.gameTime ? ev.gameTime + "'" : ''),
              period: ev.stageId || 1,
              player: pName,
              isPenalty: en.indexOf('pen') !== -1,
              isOwnGoal: en.indexOf('own') !== -1,
              assist: cat === 'goal' ? extraName : '',
              playerIn: cat === 'substitution' ? pName : '',
              playerOut: cat === 'substitution' ? extraName : ''
            };
          }).filter(Boolean);
          var lineups = [g.homeCompetitor, g.awayCompetitor].map(function (tm) {
            var mbs = (tm && tm.lineups && tm.lineups.members) || [];
            if (!mbs.length) return null;
            var starters = [];
            var subs = [];
            mbs.forEach(function (mb) {
              var item = { jersey: mb.jerseyNumber || '–', name: mb.name || '', position: (mb.position && mb.position.shortName) || '' };
              if (mb.status === 1) starters.push(item);
              else subs.push(item);
            });
            return { teamName: (tm && tm.name) || '', formation: (tm && tm.lineups && tm.lineups.formation) || '', starters: starters, substitutes: subs };
          }).filter(Boolean);
          var statistics = (g.statistics || []).map(function (st) {
            return { name: st.name || '', label: st.name || '', home: st.homeValue != null ? String(st.homeValue) : '0', away: st.awayValue != null ? String(st.awayValue) : '0' };
          });
          var h2hUrl = 'https://webws.365scores.com/web/games/h2h/?appTypeId=5&langId=1&timezoneName=' +
            encodeURIComponent(state.timeZone || 'Asia/Tashkent') + '&gameId=' + encodeURIComponent(raw365Id);
          var formUrlH = baseMatch.homeTeam.id
            ? 'https://webws.365scores.com/web/games/results/?appTypeId=5&langId=1&competitors=' + encodeURIComponent(baseMatch.homeTeam.id) + '&topBookmaker=0'
            : '';
          var formUrlA = baseMatch.awayTeam.id
            ? 'https://webws.365scores.com/web/games/results/?appTypeId=5&langId=1&competitors=' + encodeURIComponent(baseMatch.awayTeam.id) + '&topBookmaker=0'
            : '';

          function build365TeamForm(games, teamObj) {
            var list = (games || []).filter(function (gm) {
              return Number(gm.statusGroup) === 4;
            }).slice(0, 5);
            return {
              teamName: teamObj.name,
              teamLogo: teamObj.logo,
              events: list.map(function (gm) {
                var hc = gm.homeCompetitor || {};
                var ac = gm.awayCompetitor || {};
                var isH = String(hc.id) === String(teamObj.id);
                var mySc = Number(isH ? hc.score : ac.score);
                var oppSc = Number(isH ? ac.score : hc.score);
                var opp = isH ? ac : hc;
                var resCode = mySc > oppSc ? 'W' : mySc < oppSc ? 'L' : 'D';
                return {
                  atVs: isH ? 'vs' : '@',
                  opponent: opp.shortName || opp.name || 'Team',
                  score: (!isNaN(mySc) && !isNaN(oppSc)) ? (mySc + ' - ' + oppSc) : '–',
                  result: resCode
                };
              })
            };
          }

          return Promise.allSettled([
            fetchJson(h2hUrl),
            formUrlH ? fetchJson(formUrlH) : Promise.resolve(null),
            formUrlA ? fetchJson(formUrlA) : Promise.resolve(null)
          ]).then(function (extras) {
            var h2hRes = extras[0].status === 'fulfilled' ? extras[0].value : null;
            var resH = extras[1].status === 'fulfilled' ? extras[1].value : null;
            var resA = extras[2].status === 'fulfilled' ? extras[2].value : null;

            var rawH2h = (h2hRes && h2hRes.game && Array.isArray(h2hRes.game.headToHeadGames) && h2hRes.game.headToHeadGames) ||
              (h2hRes && Array.isArray(h2hRes.games) && h2hRes.games) || [];
            var h2hMatches = rawH2h.filter(function (hg) { return Number(hg.statusGroup) === 4; }).slice(0, 6).map(function (hg) {
              return norm365Game(hg, compInfo);
            });

            var formList = [];
            if (resH && Array.isArray(resH.games) && resH.games.length) {
              formList.push(build365TeamForm(resH.games, baseMatch.homeTeam));
            }
            if (resA && Array.isArray(resA.games) && resA.games.length) {
              formList.push(build365TeamForm(resA.games, baseMatch.awayTeam));
            }

            return {
              match: Object.assign({}, baseMatch, {
                referee: (g.officials && g.officials[0] && g.officials[0].name) || '',
                attendance: g.attendance || null,
                events: events,
                statistics: statistics,
                lineups: lineups,
                recentForm: formList,
                headToHead: h2hMatches
              })
            };
          });
        });
      }
      var hint = (params && params.league) || '';
      var trySlugs = hint
        ? [hint].concat(ALL_MATCH_COMPETITIONS.map(function (l) { return l.slug; }).filter(function (s) { return s !== hint; }))
        : ALL_MATCH_COMPETITIONS.map(function (l) { return l.slug; });

      var idx = 0;
      function tryNextMatch() {
        if (idx >= trySlugs.length) return Promise.reject(new Error('Match not found'));
        var slug = trySlugs[idx++];
        return fetchJson(ESPN_SITE + '/' + encodeURIComponent(slug) + '/summary?event=' + encodeURIComponent(matchId))
          .then(function (summary) {
            if (!summary || !summary.header || !summary.header.competitions || !summary.header.competitions[0]) {
              return tryNextMatch();
            }
            var comp = summary.header.competitions[0];
            var comps = comp.competitors || [];
            var h = comps.find(function (c) { return c.homeAway === 'home'; }) || comps[0] || {};
            var a = comps.find(function (c) { return c.homeAway === 'away'; }) || comps[1] || {};
            var st = mapEvStatus(comp.status);
            var meta = leagueMeta(slug, summary.header.league && summary.header.league.name);
            var gi = summary.gameInfo || {};

            var rawEvents = (summary.keyEvents && summary.keyEvents.length) ? summary.keyEvents : (comp.details || []);
            var events = [];
            rawEvents.forEach(function (ev) {
              var txt = String((ev.type && ev.type.text) || ev.text || '').toLowerCase();
              var cat = (ev.scoringPlay || txt.indexOf('goal') !== -1) ? 'goal'
                : (ev.redCard || txt.indexOf('red') !== -1) ? 'red_card'
                : (ev.yellowCard || txt.indexOf('yellow') !== -1) ? 'yellow_card'
                : (txt.indexOf('substitution') !== -1 || txt.indexOf('sub') !== -1) ? 'substitution' : null;
              if (!cat) return;
              var parts = ev.participants || ev.athletesInvolved || [];
              var p1 = (parts[0] && ((parts[0].athlete && parts[0].athlete.displayName) || parts[0].displayName)) || ev.shortText || ev.text || '';
              var p2 = (parts[1] && ((parts[1].athlete && parts[1].athlete.displayName) || parts[1].displayName)) || '';
              events.push({
                category: cat,
                teamId: String((ev.team && ev.team.id) || ''),
                teamName: (ev.team && (ev.team.displayName || ev.team.shortDisplayName)) || '',
                clock: (ev.clock && ev.clock.displayValue) || '',
                period: (ev.period && ev.period.number) || 1,
                player: p1,
                isPenalty: Boolean(ev.penaltyKick) || txt.indexOf('penalty') !== -1,
                isOwnGoal: Boolean(ev.ownGoal) || txt.indexOf('own goal') !== -1,
                assist: cat === 'goal' ? p2 : '',
                playerIn: cat === 'substitution' ? p1 : '',
                playerOut: cat === 'substitution' ? p2 : ''
              });
            });

            var boxTeams = (summary.boxscore && summary.boxscore.teams) || [];
            var statistics = [];
            if (boxTeams.length >= 2) {
              var hBox = boxTeams.find(function (t) { return t.team && String(t.team.id) === String(h.id); }) || boxTeams[0];
              var aBox = boxTeams.find(function (t) { return t !== hBox; }) || boxTeams[1];
              (hBox.statistics || []).forEach(function (hs) {
                var as = (aBox.statistics || []).find(function (x) { return x.name === hs.name; });
                statistics.push({
                  name: hs.name,
                  label: hs.label || hs.displayName || hs.name,
                  home: hs.displayValue != null ? hs.displayValue : '0',
                  away: (as && as.displayValue != null) ? as.displayValue : '0'
                });
              });
            }

            var lineups = (summary.rosters || []).map(function (r) {
              var starters = [];
              var substitutes = [];
              (r.roster || []).forEach(function (pl) {
                var item = {
                  jersey: pl.jersey || (pl.athlete && pl.athlete.jersey) || '–',
                  name: (pl.athlete && (pl.athlete.displayName || pl.athlete.shortName)) || '',
                  position: (pl.position && (pl.position.abbreviation || pl.position.name)) || ''
                };
                if (pl.starter) starters.push(item);
                else substitutes.push(item);
              });
              return {
                teamName: (r.team && (r.team.displayName || r.team.name)) || '',
                formation: r.formation || '',
                starters: starters,
                substitutes: substitutes
              };
            });

            var recentForm = ((summary.boxscore && summary.boxscore.form) || []).map(function (f) {
              return {
                teamName: (f.team && (f.team.displayName || f.team.shortDisplayName)) || '',
                teamLogo: pickLogo(f.team),
                events: (f.events || []).slice(0, 5).map(function (ev) {
                  return {
                    atVs: ev.atVs || 'vs',
                    opponent: (ev.opponent && (ev.opponent.shortDisplayName || ev.opponent.displayName)) || '',
                    score: ev.score || '',
                    result: ev.gameResult || 'D'
                  };
                })
              };
            });

            var headToHead = [];
            (summary.headToHeadGames || []).forEach(function (grp) {
              (grp.events || []).forEach(function (ev) {
                headToHead.push({
                  id: String(ev.id || ''),
                  date: ev.date || '',
                  league: { slug: meta.slug, name: ev.leagueName || meta.name, shortName: meta.shortName, logo: meta.logo },
                  venue: null,
                  status: { isLive: false, isHalftime: false, isScheduled: false, isCompleted: true, displayClock: 'FT', code: 'finished' },
                  homeTeam: { id: String(ev.homeTeamId || ''), name: ev.homeTeamName || 'Home', shortName: ev.homeTeamName || 'Home', logo: ev.homeTeamLogo || '', score: ev.homeScore != null ? ev.homeScore : null, winner: false },
                  awayTeam: { id: String(ev.awayTeamId || ''), name: ev.awayTeamName || 'Away', shortName: ev.awayTeamName || 'Away', logo: ev.awayTeamLogo || '', score: ev.awayScore != null ? ev.awayScore : null, winner: false }
                });
              });
            });

            var matchObj = {
              id: String((summary.header && summary.header.id) || matchId),
              date: comp.date || '',
              league: { slug: meta.slug, name: (summary.header.league && summary.header.league.name) || meta.name, shortName: meta.shortName, logo: meta.logo },
              venue: gi.venue ? { name: gi.venue.fullName || '', city: (gi.venue.address && gi.venue.address.city) || '' } : null,
              referee: (gi.officials && gi.officials[0] && gi.officials[0].displayName) || '',
              attendance: gi.attendance || null,
              status: st,
              homeTeam: normComp(h, st.isScheduled),
              awayTeam: normComp(a, st.isScheduled),
              events: events,
              statistics: statistics,
              lineups: lineups,
              recentForm: recentForm,
              headToHead: headToHead.slice(0, 6)
            };

            if (matchObj.recentForm.length >= 2 && matchObj.headToHead.length > 0) {
              return { match: matchObj };
            }

            var hSchedUrl = matchObj.homeTeam.id ? (ESPN_SITE + '/' + encodeURIComponent(slug) + '/teams/' + encodeURIComponent(matchObj.homeTeam.id) + '/schedule') : '';
            var aSchedUrl = matchObj.awayTeam.id ? (ESPN_SITE + '/' + encodeURIComponent(slug) + '/teams/' + encodeURIComponent(matchObj.awayTeam.id) + '/schedule') : '';

            function buildEspnTeamForm(schedData, teamObj) {
              var evs = (schedData && Array.isArray(schedData.events)) ? schedData.events : [];
              var completed = evs.map(function (ev) { return normEvent(ev, slug, meta.name); })
                .filter(function (em) { return em.status && em.status.isCompleted; })
                .sort(function (x, y) { return new Date(y.date).getTime() - new Date(x.date).getTime(); });
              var last5 = completed.slice(0, 5).map(function (em) {
                var isHome = String(em.homeTeam.id) === String(teamObj.id);
                var myT = isHome ? em.homeTeam : em.awayTeam;
                var oppT = isHome ? em.awayTeam : em.homeTeam;
                var myS = myT.score != null ? Number(myT.score) : null;
                var oppS = oppT.score != null ? Number(oppT.score) : null;
                var resCode = (myS !== null && oppS !== null) ? (myS > oppS ? 'W' : myS < oppS ? 'L' : 'D') : 'D';
                return {
                  atVs: isHome ? 'vs' : '@',
                  opponent: oppT.shortName || oppT.name || 'Team',
                  score: (myS !== null && oppS !== null) ? (myS + ' - ' + oppS) : '–',
                  result: resCode
                };
              });
              return { teamName: teamObj.name, teamLogo: teamObj.logo, events: last5, allCompleted: completed };
            }

            return Promise.allSettled([
              hSchedUrl ? fetchJson(hSchedUrl) : Promise.resolve(null),
              aSchedUrl ? fetchJson(aSchedUrl) : Promise.resolve(null)
            ]).then(function (sRes) {
              var hFormObj = (sRes[0].status === 'fulfilled' && sRes[0].value) ? buildEspnTeamForm(sRes[0].value, matchObj.homeTeam) : null;
              var aFormObj = (sRes[1].status === 'fulfilled' && sRes[1].value) ? buildEspnTeamForm(sRes[1].value, matchObj.awayTeam) : null;

              if (!matchObj.recentForm.length) {
                var builtForm = [];
                if (hFormObj && hFormObj.events.length) builtForm.push({ teamName: hFormObj.teamName, teamLogo: hFormObj.teamLogo, events: hFormObj.events });
                if (aFormObj && aFormObj.events.length) builtForm.push({ teamName: aFormObj.teamName, teamLogo: aFormObj.teamLogo, events: aFormObj.events });
                matchObj.recentForm = builtForm;
              }

              if (!matchObj.headToHead.length && hFormObj && hFormObj.allCompleted.length) {
                var h2hFromSched = hFormObj.allCompleted.filter(function (cm) {
                  return (String(cm.homeTeam.id) === String(matchObj.homeTeam.id) && String(cm.awayTeam.id) === String(matchObj.awayTeam.id)) ||
                         (String(cm.homeTeam.id) === String(matchObj.awayTeam.id) && String(cm.awayTeam.id) === String(matchObj.homeTeam.id));
                });
                matchObj.headToHead = h2hFromSched.slice(0, 6);
              }
              return { match: matchObj };
            });
          })
          .catch(tryNextMatch);
      }
      return tryNextMatch();
    }

    if (path === '/standings') {
      var lg = (params && params.league) || 'eng.1';
      return fetchJson(ESPN_V2 + '/' + encodeURIComponent(lg) + '/standings')
        .catch(function () { return fetchJson(ESPN_V2_ALT + '/' + encodeURIComponent(lg) + '/standings'); })
        .then(function (data) {
          var meta = leagueMeta(lg, data.name);
          var groups = data.children || (data.standings ? [data] : []);
          var tables = groups.map(function (g) {
            var rows = ((g.standings && g.standings.entries) || []).map(function (e, i) {
              var st = e.stats || [];
              function fv(name, abbr) {
                var x = st.find(function (z) { return z.name === name || z.abbreviation === abbr; });
                return x ? Number(x.value != null ? x.value : (x.displayValue || 0)) : 0;
              }
              var gd = fv('pointDifferential', 'GD');
              var gdObj = st.find(function (z) { return z.name === 'pointDifferential' || z.abbreviation === 'GD'; });
              return {
                position: fv('rank', 'RK') || (i + 1),
                note: e.note ? { color: e.note.color || '', description: e.note.description || '' } : null,
                team: {
                  id: String((e.team && e.team.id) || ''),
                  name: (e.team && (e.team.displayName || e.team.name)) || 'Team',
                  shortName: (e.team && (e.team.shortDisplayName || e.team.abbreviation)) || 'Team',
                  logo: pickLogo(e.team)
                },
                played: fv('gamesPlayed', 'GP'),
                won: fv('wins', 'W'),
                drawn: fv('ties', 'D'),
                lost: fv('losses', 'L'),
                goalsFor: fv('pointsFor', 'GF'),
                goalsAgainst: fv('pointsAgainst', 'GA'),
                goalDifference: gd,
                goalDifferenceDisplay: (gdObj && gdObj.displayValue) || (gd > 0 ? '+' + gd : String(gd)),
                points: fv('points', 'P')
              };
            });
            rows.sort(function (a, b) {
              var posDiff = (Number(a.position) || 999) - (Number(b.position) || 999);
              if (posDiff !== 0) return posDiff;
              var ptsDiff = (Number(b.points) || 0) - (Number(a.points) || 0);
              if (ptsDiff !== 0) return ptsDiff;
              return (Number(b.goalDifference) || 0) - (Number(a.goalDifference) || 0);
            });
            return { name: g.name || meta.name, rows: rows };
          });
          return { league: { slug: meta.slug, name: meta.name }, season: (data.seasons && data.seasons[0] && data.seasons[0].displayName) || '', updatedAt: new Date().toISOString(), tables: tables };
        });
    }

    if (path === '/leaders') {
      var lSlug = (params && params.league) || 'eng.1';
      var lSeason = (params && params.season) || '';
      var cacheKeyL = lSlug + ':' + (lSeason || 'current');
      var cachedL = clientLeadersCache[cacheKeyL];
      if (cachedL && cachedL.expiresAt > Date.now() && !(params && params.force)) {
        return Promise.resolve(cachedL.data);
      }
      var espnYr = (String(lSeason).match(/\b((?:19|20)\d{2})\b/) || [])[1]
        || (String(lSeason).match(/\b(\d{2})\/\d{2}\b/) ? ('20' + String(lSeason).match(/\b(\d{2})\/\d{2}\b/)[1]) : '');
      var COMP_365_MAP = {
        'eng.1': 7, 'esp.1': 11, 'ita.1': 17, 'ger.1': 25, 'fra.1': 35,
        'uefa.champions': 572, 'uefa.europa': 573, 'por.1': 73, 'ksa.1': 649, 'usa.1': 104,
        'uefa.nations': 7016
      };
      var SOFASCORE_UT_MAP = {
        'eng.1': 17, 'esp.1': 8, 'ita.1': 23, 'ger.1': 35, 'fra.1': 34,
        'uefa.champions': 7, 'uefa.europa': 679, 'por.1': 238, 'ksa.1': 955, 'usa.1': 242,
        'uefa.nations': 10783, 'concacaf.nations.league': 14100, 'concacaf.nations': 14100, 'fifa.worldq.concacaf': 14,
        'fifa.world': 16, 'uefa.euro': 1, 'conmebol.america': 133,
        'afc.asian.cup': 246, 'caf.nations': 270
      };
      var comp365Id = COMP_365_MAP[lSlug];

      function parseEspnLeaders(data) {
        var cats = (data && (data.leaders || data.categories)) || [];
        var scorers = [];
        var assists = [];
        cats.forEach(function (cat) {
          var cname = String((cat && (cat.name || cat.shortDisplayName || cat.displayName)) || '').toLowerCase();
          var isGoal = (cname === 'goals' || cname === 'scoring' || (cname.indexOf('goal') !== -1 && cname.indexOf('against') === -1 && cname.indexOf('own') === -1));
          var isAssist = cname.indexOf('assist') !== -1;
          if (!isGoal && !isAssist) return;
          var entries = Array.isArray(cat.leaders) ? cat.leaders : [];
          var mapped = entries.slice(0, 12).map(function (en) {
            var ath = en.athlete || {};
            var tm = en.team || (ath.team) || {};
            var val = Number(en.value != null ? en.value : en.displayValue);
            return {
              id: String(ath.id || ''),
              name: ath.displayName || ath.shortName || 'Player',
              photo: (ath.headshot && ath.headshot.href) || '',
              teamId: String(tm.id || ''),
              teamName: tm.shortDisplayName || tm.abbreviation || tm.displayName || tm.name || '',
              teamLogo: pickLogo(tm),
              value: isNaN(val) ? (en.displayValue || 0) : Math.round(val),
              leagueSlug: lSlug
            };
          }).filter(function (x) { return x.name && Number(x.value) > 0; });
          if (isGoal && !scorers.length && mapped.length) scorers = mapped;
          if (isAssist && !assists.length && mapped.length) assists = mapped;
        });
        return { scorers: scorers, assists: assists };
      }

      function parse365Leaders(data) {
        var scorers = [];
        var assists = [];
        var compById = {};
        (data && data.competitors || []).forEach(function (c) {
          compById[String(c.id)] = {
            name: c.shortName || c.name || '',
            logo: map365Logo(c)
          };
        });
        var rawStats = (data && data.stats && data.stats.athletesStats) || (data && data.athletesStats) || [];
        rawStats.forEach(function (cat) {
          var cname = String((cat && (cat.name || cat.shortName)) || '').toLowerCase();
          var isGoal = cname === 'goals' || (cname.indexOf('goal') !== -1 && cname.indexOf('against') === -1 && cname.indexOf('conceded') === -1);
          var isAssist = cname.indexOf('assist') !== -1;
          if (!isGoal && !isAssist) return;
          var rows = Array.isArray(cat.rows) ? cat.rows : [];
          var mapped = rows.slice(0, 12).map(function (row) {
            var ent = row.entity || row.athlete || {};
            var stArr = Array.isArray(row.stats) ? row.stats : [];
            var mainSt = stArr[0] || {};
            var rawVal = row.value != null ? row.value : (mainSt.value != null ? mainSt.value : mainSt.displayValue);
            var numVal = parseInt(String(rawVal || '0'), 10);
            var cid = String(ent.competitorId || row.competitorId || '');
            var cInfo = compById[cid] || {};
            var ver = ent.imageVersion || 1;
            var photo = ent.id
              ? ('https://imagecache.365scores.com/image/upload/f_png,w_128,h_128,c_thumb,g_face,q_auto:eco/v' + ver + '/Athletes/' + ent.id)
              : '';
            return {
              id: String(ent.id || ''),
              name: ent.fullName || ent.longName || ent.name || ent.shortName || 'Player',
              photo: photo,
              teamId: cid,
              teamName: cInfo.name || '',
              teamLogo: cInfo.logo || '',
              value: isNaN(numVal) ? 0 : numVal,
              leagueSlug: lSlug
            };
          }).filter(function (x) { return x.name && Number(x.value) > 0; });
          if (isGoal && !scorers.length && mapped.length) scorers = mapped;
          if (isAssist && !assists.length && mapped.length) assists = mapped;
        });
        return { scorers: scorers, assists: assists };
      }

      var espnPromise = fetchJson('https://site.web.api.espn.com/apis/common/v3/sports/soccer/' + encodeURIComponent(lSlug) + '/statistics/leaders' + (espnYr ? ('?season=' + espnYr) : ''))
        .catch(function () { return fetchJson('https://site.web.api.espn.com/apis/common/v3/sports/soccer/' + encodeURIComponent(lSlug) + '/leaders' + (espnYr ? ('?season=' + espnYr) : '')); })
        .catch(function () { return fetchJson(ESPN_SITE + '/' + encodeURIComponent(lSlug) + '/leaders'); })
        .catch(function () { return fetchJson(ESPN_V2_ALT + '/' + encodeURIComponent(lSlug) + '/leaders'); })
        .then(parseEspnLeaders)
        .catch(function () { return { scorers: [], assists: [] }; });

      var coreBase = 'https://sports.core.api.espn.com/v2/sports/soccer/leagues/' + encodeURIComponent(lSlug);
      var coreSeasonsList = [];
      var coreSeasonLabel = '';
      var corePromise = fetchJson(coreBase)
        .then(function (lg) {
          var listP = (lg && lg.seasons && lg.seasons.$ref)
            ? fetchJson(lg.seasons.$ref).then(function (sl) {
                var items = (sl && Array.isArray(sl.items) ? sl.items : []).slice(0, 5);
                return Promise.all(items.map(function (si) {
                  return si && si.$ref ? fetchJson(si.$ref).catch(function () { return null; }) : Promise.resolve(null);
                })).then(function (objs) {
                  coreSeasonsList = objs.filter(function (s) { return s && s.year; }).map(function (s) {
                    return { key: 'espn:' + s.year, year: String(s.year), label: s.displayName || String(s.year) };
                  });
                  return objs;
                });
              }).catch(function () { return []; })
            : Promise.resolve([]);

          return listP.then(function (objs) {
            if (espnYr) {
              var picked = objs.find(function (s) { return s && String(s.year) === espnYr; });
              coreSeasonLabel = (picked && (picked.displayName || String(picked.year))) || espnYr;
              return fetchJson(coreBase + '/seasons/' + espnYr + '/types/1/leaders')
                .catch(function () { return fetchJson(coreBase + '/seasons/' + espnYr + '/types/2/leaders'); });
            }
            var sRef = lg && lg.season && lg.season.$ref;
            if (!sRef) return fetchJson(coreBase + '/leaders');
            return fetchJson(sRef).then(function (season) {
              coreSeasonLabel = (season && (season.displayName || (season.year ? String(season.year) : ''))) || '';
              var directRef = (season && season.leaders && season.leaders.$ref) ||
                (season && season.types && season.types.items && season.types.items[0] && season.types.items[0].leaders && season.types.items[0].leaders.$ref);
              if (directRef) return fetchJson(directRef);
              var yr = season && season.year;
              return yr
                ? fetchJson(coreBase + '/seasons/' + yr + '/types/1/leaders')
                    .catch(function () { return fetchJson(coreBase + '/seasons/' + yr + '/types/2/leaders'); })
                : fetchJson(coreBase + '/leaders');
            });
          });
        })
        .then(function (coreData) {
          var cats = (coreData && coreData.categories) || [];
          if (!cats.length) return { scorers: [], assists: [] };
          var scorers = [];
          var assists = [];
          var tasks = cats.map(function (rawCat) {
            var catP = (!rawCat.leaders && rawCat.$ref) ? fetchJson(rawCat.$ref) : Promise.resolve(rawCat);
            return catP.then(function (cat) {
              var cname = String((cat && (cat.name || cat.shortDisplayName || cat.displayName)) || '').toLowerCase();
              var isGoal = (cname === 'goals' || cname === 'scoring' || (cname.indexOf('goal') !== -1 && cname.indexOf('against') === -1 && cname.indexOf('own') === -1));
              var isAssist = cname.indexOf('assist') !== -1;
              if (!isGoal && !isAssist) return;
              var entries = (Array.isArray(cat.leaders) ? cat.leaders : []).slice(0, 10);
              return Promise.all(entries.map(function (en) {
                var athP = (en.athlete && !en.athlete.displayName && en.athlete.$ref)
                  ? fetchJson(en.athlete.$ref).catch(function () { return en.athlete || {}; })
                  : Promise.resolve(en.athlete || {});
                var tmObj = en.team || (en.athlete && en.athlete.team) || {};
                var tmP = (!tmObj.displayName && !tmObj.name && tmObj.$ref)
                  ? fetchJson(tmObj.$ref).catch(function () { return tmObj; })
                  : Promise.resolve(tmObj);
                return Promise.all([athP, tmP]).then(function (pair) {
                  var ath = pair[0] || {};
                  var tm = pair[1] || {};
                  var pid = String(ath.id || '');
                  var tid = String(tm.id || '');
                  var val = Number(en.value != null ? en.value : en.displayValue);
                  return {
                    id: pid,
                    name: ath.displayName || ath.shortName || '',
                    photo: (ath.headshot && ath.headshot.href) || (pid ? ('https://a.espncdn.com/i/headshots/soccer/players/full/' + pid + '.png') : ''),
                    teamId: tid,
                    teamName: tm.shortDisplayName || tm.abbreviation || tm.displayName || tm.name || '',
                    teamLogo: pickLogo(tm) || (tid ? ('https://a.espncdn.com/i/teamlogos/soccer/500/' + tid + '.png') : ''),
                    value: isNaN(val) ? 0 : Math.round(val),
                    leagueSlug: lSlug
                  };
                });
              })).then(function (resolved) {
                var clean = resolved.filter(function (x) { return x.name && x.value > 0; });
                if (isGoal && !scorers.length && clean.length) scorers = clean;
                if (isAssist && !assists.length && clean.length) assists = clean;
              });
            }).catch(function () {});
          });
          return Promise.all(tasks).then(function () { return { scorers: scorers, assists: assists }; });
        })
        .catch(function () { return { scorers: [], assists: [] }; });

      var s365Promise = comp365Id
        ? fetchJson('https://webws.365scores.com/web/stats/?appTypeId=5&langId=1&timezoneName=Asia/Tashkent&userCountryId=1&withSeasons=true&competitions=' + comp365Id)
            .then(parse365Leaders)
            .catch(function () { return { scorers: [], assists: [] }; })
        : Promise.resolve({ scorers: [], assists: [] });

      var sofaUtId = SOFASCORE_UT_MAP[lSlug];
      var sofaSeasonsList = [];
      var sofaActiveLabel = '';
      var sofaPromise = sofaUtId
        ? fetchJson('https://api.sofascore.com/api/v1/unique-tournament/' + sofaUtId + '/seasons')
            .then(function (sd) {
              var allS = (sd && Array.isArray(sd.seasons) ? sd.seasons : []).slice(0, 6);
              sofaSeasonsList = allS.filter(function (s) { return s && s.id; }).map(function (s) {
                return { key: 'sofa:' + s.id, year: String(s.year || s.name || ''), label: String(s.year || s.name || s.id) };
              });
              var targetS = allS[0];
              if (lSeason) {
                var cleanS = String(lSeason).replace(/^sofa:/, '');
                targetS = allS.find(function (s) { return String(s.id) === cleanS || String(s.year || '').indexOf(cleanS) !== -1; }) || allS[0];
              }
              var sId = targetS && targetS.id;
              sofaActiveLabel = (targetS && (targetS.year || targetS.name)) || '';
              if (!sId) return { scorers: [], assists: [] };
              return fetchJson('https://api.sofascore.com/api/v1/unique-tournament/' + sofaUtId + '/season/' + sId + '/top-players/overall/all')
                .catch(function () { return fetchJson('https://api.sofascore.com/api/v1/unique-tournament/' + sofaUtId + '/season/' + sId + '/top-players/overall'); })
                .then(function (tp) {
                  var data = (tp && tp.topPlayers) || {};
                  function mapSofa(arr, field) {
                    return (Array.isArray(arr) ? arr : []).slice(0, 10).map(function (it) {
                      var pl = it.player || {};
                      var tm = it.team || {};
                      var st = it.statistics || {};
                      var val = Number(st[field] != null ? st[field] : (st.value || 0));
                      return {
                        id: '',
                        name: pl.name || pl.shortName || '',
                        photo: pl.id ? ('https://api.sofascore.app/api/v1/player/' + pl.id + '/image') : '',
                        teamId: '',
                        teamName: tm.shortName || tm.name || '',
                        teamLogo: tm.id ? ('https://api.sofascore.app/api/v1/team/' + tm.id + '/image') : '',
                        value: isNaN(val) ? 0 : Math.round(val),
                        leagueSlug: lSlug
                      };
                    }).filter(function (x) { return x.name && x.value > 0; });
                  }
                  return {
                    scorers: mapSofa(data.goals, 'goals'),
                    assists: mapSofa(data.assists, 'assists')
                  };
                });
            })
            .catch(function () { return { scorers: [], assists: [] }; })
        : Promise.resolve({ scorers: [], assists: [] });

      return Promise.all([espnPromise, corePromise, s365Promise, sofaPromise]).then(function (quad) {
        var espnRes = quad[0];
        var coreRes = quad[1];
        var s365Res = quad[2];
        var sofaRes = quad[3];
        var useEspn = espnRes.scorers.length > 0;
        var useSofa = !useEspn && sofaRes.scorers.length > 0;
        var useCore = !useEspn && !useSofa && coreRes.scorers.length > 0;
        var pickScorers = espnRes.scorers.length ? espnRes.scorers : (sofaRes.scorers.length ? sofaRes.scorers : (coreRes.scorers.length ? coreRes.scorers : s365Res.scorers));
        var pickAssists = espnRes.assists.length ? espnRes.assists : (sofaRes.assists.length ? sofaRes.assists : (coreRes.assists.length ? coreRes.assists : s365Res.assists));
        var mergedS = sofaSeasonsList.length ? sofaSeasonsList : coreSeasonsList;
        var resolvedLbl = useSofa ? sofaActiveLabel : (useCore ? coreSeasonLabel : (mergedS[0] ? mergedS[0].label : lSeason));
        var out = {
          league: lSlug,
          season: resolvedLbl,
          seasons: mergedS,
          scorers: pickScorers.slice(0, 10),
          assists: pickAssists.slice(0, 10)
        };
        if (out.scorers.length || out.assists.length) {
          clientLeadersCache[cacheKeyL] = { data: out, expiresAt: Date.now() + 60000 };
        }
        return out;
      });
    }

    if (path === '/news') {
      var np = params || {};
      var targetLang = normalizeClientLang(np.lang || state.lang);
      var maxItems = Math.max(1, Math.min(30, Number(np.limit) || 30));
      var feeds = ['eng.1', 'esp.1', 'uefa.champions', 'ita.1', 'ger.1'];
      function classifyCat(art, slug) {
        var txt = ((art.headline || '') + ' ' + (art.description || '')).toLowerCase();
        if (txt.indexOf('transfer') !== -1 || txt.indexOf('sign') !== -1 || txt.indexOf('loan') !== -1 || txt.indexOf('deal') !== -1) return 'transfers';
        if (slug === 'uefa.champions' || txt.indexOf('champions league') !== -1) return 'champions-league';
        if (slug === 'eng.1' || txt.indexOf('premier league') !== -1) return 'premier-league';
        if (slug === 'esp.1' || txt.indexOf('la liga') !== -1) return 'la-liga';
        if (txt.indexOf('world cup') !== -1 || txt.indexOf('international') !== -1) return 'international';
        if (txt.indexOf('beat') !== -1 || txt.indexOf('draw') !== -1 || txt.indexOf('win') !== -1) return 'match-reports';
        return 'breaking';
      }
      return Promise.allSettled(feeds.map(function (slug) {
        return fetchJson(ESPN_SITE + '/' + encodeURIComponent(slug) + '/news?limit=12').then(function (data) {
          return (data.articles || []).map(function (a) {
            return {
              headline: a.headline || '',
              description: a.description || '',
              image: (a.images && a.images[0] && a.images[0].url) || '',
              category: classifyCat(a, slug),
              clubs: extractClientArticleClubs(a),
              published: a.published || new Date().toISOString(),
              byline: a.byline || '',
              source: 'ESPN',
              url: (a.links && a.links.web && a.links.web.href) || ''
            };
          });
        });
      })).then(function (resList) {
        var seen = {};
        var articles = [];
        resList.forEach(function (r) {
          if (r.status !== 'fulfilled') return;
          r.value.forEach(function (a) {
            var k = a.headline.toLowerCase();
            if (!k || seen[k]) return;
            seen[k] = true;
            articles.push(a);
          });
        });
        articles.sort(function (a, b) { return new Date(b.published).getTime() - new Date(a.published).getTime(); });
        if (np.category && np.category !== 'all') articles = articles.filter(function (a) { return a.category === np.category; });
        var q = np.search ? np.search.trim().toLowerCase() : '';
        var candidates = articles.slice(0, q ? 30 : maxItems);
        var transPromise = targetLang === 'en'
          ? Promise.resolve(candidates)
          : translateArticlesClient(candidates, targetLang);
        return transPromise.then(function (translated) {
          var finalList = translated;
          if (q) {
            finalList = [];
            for (var i = 0; i < translated.length; i++) {
              var ta = translated[i];
              var oa = candidates[i];
              if (
                ta.headline.toLowerCase().indexOf(q) !== -1 ||
                ta.description.toLowerCase().indexOf(q) !== -1 ||
                oa.headline.toLowerCase().indexOf(q) !== -1 ||
                oa.description.toLowerCase().indexOf(q) !== -1
              ) {
                finalList.push(ta);
              }
            }
          }
          return { articles: finalList.slice(0, maxItems), lang: targetLang, updatedAt: new Date().toISOString() };
        });
      });
    }

    if (path === '/teams') {
      var tp = params || {};
      var tSlugs = (!tp.league || tp.league === 'all') ? DEFAULT_LEAGUES.map(function (l) { return l.slug; }) : [tp.league];

      function fetchTeamsForLeague(slug) {
        if (clientTeamsCache[slug] && clientTeamsCache[slug].length) {
          return Promise.resolve(clientTeamsCache[slug]);
        }
        var meta = leagueMeta(slug);
        return fetchJson(ESPN_SITE + '/' + encodeURIComponent(slug) + '/teams?limit=100')
          .then(function (data) {
            var list = (data.sports && data.sports[0] && data.sports[0].leagues && data.sports[0].leagues[0] && data.sports[0].leagues[0].teams) || data.teams || [];
            var mapped = list.map(function (item) {
              var tm = item.team || item;
              return {
                id: String(tm.id),
                name: tm.displayName || tm.name || '',
                shortName: tm.shortDisplayName || tm.abbreviation || tm.name || '',
                logo: pickLogo(tm),
                league: { slug: meta.slug, name: meta.name }
              };
            }).filter(function (tm) { return tm.id && tm.name; });
            if (mapped.length) return mapped;
            throw new Error('Empty teams list');
          })
          .catch(function () {
            return fetchJson(ESPN_V2 + '/' + encodeURIComponent(slug) + '/standings')
              .catch(function () { return fetchJson(ESPN_V2_ALT + '/' + encodeURIComponent(slug) + '/standings'); })
              .then(function (stData) {
                var groups = stData.children || (stData.standings ? [stData] : []);
                var out = [];
                groups.forEach(function (g) {
                  ((g.standings && g.standings.entries) || []).forEach(function (e) {
                    var tm = e.team;
                    if (!tm || !tm.id) return;
                    out.push({
                      id: String(tm.id),
                      name: tm.displayName || tm.name || '',
                      shortName: tm.shortDisplayName || tm.abbreviation || tm.name || '',
                      logo: pickLogo(tm),
                      league: { slug: meta.slug, name: meta.name }
                    });
                  });
                });
                return out;
              });
          })
          .then(function (items) {
            if (items && items.length) clientTeamsCache[slug] = items;
            return items || [];
          });
      }

      return Promise.allSettled(tSlugs.map(fetchTeamsForLeague)).then(function (resList) {
        var seen = {};
        var teams = [];
        resList.forEach(function (r) {
          if (r.status !== 'fulfilled') return;
          r.value.forEach(function (tm) {
            var k = tm.id + ':' + tm.league.slug;
            if (!seen[k]) { seen[k] = true; teams.push(tm); }
          });
        });
        if (tp.search) {
          var q = tp.search.trim().toLowerCase();
          teams = teams.filter(function (tm) { return tm.name.toLowerCase().indexOf(q) !== -1 || tm.shortName.toLowerCase().indexOf(q) !== -1; });
        }
        return { teams: teams };
      });
    }

    var teamDetailMatch = path.match(/^\/teams\/([^/]+)$/);
    if (teamDetailMatch) {
      var teamId = decodeURIComponent(teamDetailMatch[1]);
      var tHint = (params && params.league) || 'eng.1';
      var tTry = [tHint, 'all'].concat(DEFAULT_LEAGUES.map(function (l) { return l.slug; }).filter(function (s) { return s !== tHint; }));
      var ESPN_WEB_SITE = 'https://site.web.api.espn.com/apis/site/v2/sports/soccer';

      function flattenAthletesClient(rawAthletes) {
        if (!Array.isArray(rawAthletes)) return [];
        var out = [];
        rawAthletes.forEach(function (item) {
          if (item && Array.isArray(item.items)) {
            out = out.concat(item.items);
          } else if (item && (item.id || item.displayName || item.fullName)) {
            out.push(item);
          }
        });
        return out;
      }

      function buildTeamResponse(tm, usedSlug, rosterData, schedData) {
        var meta = leagueMeta(usedSlug);
        var rawEvents = (schedData && Array.isArray(schedData.events)) ? schedData.events : [];
        var evs = rawEvents.map(function (ev) { return normEvent(ev, usedSlug, meta.name); });
        var rawAth = (rosterData && rosterData.athletes) || tm.athletes || [];
        var squad = flattenAthletesClient(rawAth).map(function (a) {
          return {
            id: String(a.id || ''),
            jersey: a.jersey || '',
            name: a.displayName || a.fullName || '',
            photo: (a.headshot && a.headshot.href) || '',
            position: { name: (a.position && (a.position.name || a.position.abbreviation)) || '–' },
            age: a.age || '',
            height: a.displayHeight || '',
            citizenship: a.citizenship || '',
            flag: (a.flag && a.flag.href) || ''
          };
        });
        return {
          team: {
            id: String(tm.id),
            name: tm.displayName || tm.name || '',
            shortName: tm.shortDisplayName || tm.abbreviation || '',
            logo: pickLogo(tm),
            league: { slug: meta.slug, name: meta.name, country: meta.country },
            standingSummary: tm.standingSummary || '',
            record: (tm.record && Array.isArray(tm.record.items) && tm.record.items[0] && tm.record.items[0].summary) || '',
            upcoming: evs.filter(function (m) { return m.status.isScheduled; }),
            recent: evs.filter(function (m) { return m.status.isCompleted; }).reverse(),
            squad: squad
          }
        };
      }

      var ti = 0;
      function tryNextTeam() {
        if (ti >= tTry.length) {
          return directEspnFallback('/teams', { league: tHint || 'all' }).then(function (listRes) {
            var hit = (listRes.teams || []).find(function (x) { return String(x.id) === String(teamId); });
            if (!hit) return Promise.reject(new Error('Team not found'));
            var usedSlug = (hit.league && hit.league.slug) || tHint || 'eng.1';
            var base = ESPN_SITE + '/' + encodeURIComponent(usedSlug) + '/teams/' + encodeURIComponent(teamId);
            return Promise.allSettled([fetchJson(base + '/roster'), fetchJson(base + '/schedule')]).then(function (rs) {
              return buildTeamResponse(
                { id: hit.id, displayName: hit.name, shortDisplayName: hit.shortName, logo: hit.logo },
                usedSlug,
                rs[0].status === 'fulfilled' ? rs[0].value : null,
                rs[1].status === 'fulfilled' ? rs[1].value : null
              );
            });
          });
        }
        var slug = tTry[ti++];
        var base = ESPN_SITE + '/' + encodeURIComponent(slug) + '/teams/' + encodeURIComponent(teamId);
        var altBase = ESPN_WEB_SITE + '/' + encodeURIComponent(slug) + '/teams/' + encodeURIComponent(teamId);
        return fetchJson(base + '?enable=roster')
          .catch(function () { return fetchJson(base); })
          .catch(function () { return fetchJson(altBase); })
          .then(function (tRes) {
            if (!tRes || !tRes.team) return tryNextTeam();
            var usedSlug = slug === 'all' ? (tHint || 'eng.1') : slug;
            return Promise.allSettled([fetchJson(base + '/roster'), fetchJson(base + '/schedule')]).then(function (rs) {
              return buildTeamResponse(
                tRes.team,
                usedSlug,
                rs[0].status === 'fulfilled' ? rs[0].value : null,
                rs[1].status === 'fulfilled' ? rs[1].value : null
              );
            });
          }, tryNextTeam);
      }
      return tryNextTeam();
    }

    var playerMatch = path.match(/^\/players\/([^/]+)$/);
    if (playerMatch) {
      var pid = decodeURIComponent(playerMatch[1]);
      return fetchJson(ESPN_PLAYER + '/' + encodeURIComponent(pid) + '/overview').then(function (data) {
        var sb = data.statistics || {};
        var names = sb.names || [];
        var splits = (sb.splits || []).map(function (sp) {
          var statObj = {};
          (sp.stats || []).forEach(function (v, idx2) {
            if (names[idx2]) statObj[names[idx2]] = { value: v };
          });
          return { displayName: sp.displayName || 'Season', stats: statObj };
        });
        return { player: { id: pid, seasonStats: splits } };
      });
    }

    if (path === '/search') {
      var rawSq = String((params && params.q) || '').trim();
      var sq = rawSq.toLowerCase();
      if (sq.length < 2) return Promise.resolve({ leagues: [], teams: [], players: [], matches: [], news: [] });
      var lHits = DEFAULT_LEAGUES.filter(function (l) {
        return l.name.toLowerCase().indexOf(sq) !== -1 || l.country.toLowerCase().indexOf(sq) !== -1 || l.shortName.toLowerCase().indexOf(sq) !== -1;
      });

      function isSoccerSearchItem(item) {
        var uid = String((item && item.uid) || '');
        var sport = String((item && item.sport) || '').toLowerCase();
        var linkStr = JSON.stringify((item && (item.links || item.link || item.url)) || '').toLowerCase();
        return sport === 'soccer' || uid.indexOf('s:600') === 0 || linkStr.indexOf('/soccer/') !== -1;
      }

      function searchPlayersClient(queryRaw) {
        var url1 = 'https://site.web.api.espn.com/apis/common/v3/search?query=' + encodeURIComponent(queryRaw) + '&limit=10&mode=prefix&type=player';
        return fetchJson(url1).then(function (d) {
          var items = Array.isArray(d && d.items) ? d.items : [];
          var list = items.filter(isSoccerSearchItem).map(function (item) {
            var core = (item.teamRelationships && item.teamRelationships[0] && item.teamRelationships[0].core) || item.team || {};
            return {
              id: String(item.id || ''),
              name: item.displayName || item.name || '',
              teamId: String(core.id || item.teamId || ''),
              teamName: core.displayName || core.shortDisplayName || item.subtitle || item.league || 'Soccer',
              leagueSlug: item.defaultLeagueSlug || item.leagueSlug || '',
              headshot: (item.headshot && item.headshot.href) || ''
            };
          }).filter(function (p) { return p.id && p.name; });
          if (list.length) return list.slice(0, 8);
          throw new Error('empty');
        }).catch(function () {
          var url2 = 'https://site.web.api.espn.com/apis/search/v2?query=' + encodeURIComponent(queryRaw) + '&limit=10&type=player';
          return fetchJson(url2).then(function (d2) {
            var groups = Array.isArray(d2 && d2.results) ? d2.results : [];
            var out = [];
            groups.forEach(function (grp) {
              var contents = Array.isArray(grp && grp.contents) ? grp.contents : [grp];
              contents.forEach(function (c) {
                if (!isSoccerSearchItem(c)) return;
                var uidMatch = String((c && c.uid) || '').match(/~a:(\d+)/);
                var pid = String((c && c.id) || (uidMatch ? uidMatch[1] : ''));
                var pname = (c && (c.displayName || c.name)) || '';
                if (!pid || !pname) return;
                out.push({
                  id: pid,
                  name: pname,
                  teamId: String((c && c.teamId) || ''),
                  teamName: (c && (c.subtitle || c.description)) || (grp && grp.displayName) || 'Soccer',
                  leagueSlug: (c && c.league) || '',
                  headshot: (c && c.image && c.image.default) || ''
                });
              });
            });
            return out.slice(0, 8);
          }).catch(function () { return []; });
        });
      }

      return Promise.allSettled([
        directEspnFallback('/teams', { league: 'all', search: sq }),
        searchPlayersClient(rawSq),
        directEspnFallback('/matches', { league: 'all', range: 'today' }),
        directEspnFallback('/news', { search: sq, lang: (params && params.lang) || state.lang, limit: 6 })
      ]).then(function (rs) {
        return {
          leagues: lHits,
          teams: rs[0].status === 'fulfilled' ? rs[0].value.teams.slice(0, 8) : [],
          players: rs[1].status === 'fulfilled' ? rs[1].value.slice(0, 8) : [],
          matches: rs[2].status === 'fulfilled' ? rs[2].value.matches.filter(function (m) {
            return m.homeTeam.name.toLowerCase().indexOf(sq) !== -1 || m.awayTeam.name.toLowerCase().indexOf(sq) !== -1 || m.league.name.toLowerCase().indexOf(sq) !== -1;
          }).slice(0, 8) : [],
          news: rs[3].status === 'fulfilled' ? rs[3].value.articles.slice(0, 6) : []
        };
      });
    }

    return Promise.reject(new Error('Failed to fetch'));
  }

  function extractApiErrText(data, status) {
    var raw = data && data.error;
    if (typeof raw === 'string' && raw.trim()) return raw;
    if (raw && typeof raw === 'object') {
      return String(raw.message || raw.code || ('Request failed (' + status + ')'));
    }
    if (data && typeof data.message === 'string' && data.message.trim()) return data.message;
    return 'Request failed (' + status + ')';
  }

  function apiGet(path, params) {
    if (isLocalStaticPreview && localBackendUnavailable) {
      return directEspnFallback(path, params);
    }
    var urlStr = buildApiUrl(path, params);
    return fetchWithTimeout(urlStr, isLocalStaticPreview ? 1800 : 12000).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error(extractApiErrText(data, res.status));
        return data;
      });
    }).catch(function () {
      if (isLocalStaticPreview) {
        localBackendUnavailable = true;
      }
      return directEspnFallback(path, params);
    });
  }

  function apiPost(path, payload) {
    var urlStr = buildApiUrl(path);
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;
    return fetch(urlStr, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload || {}),
      signal: controller ? controller.signal : undefined
    }).finally(function () {
      if (timer) clearTimeout(timer);
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error(extractApiErrText(data, res.status));
        return data;
      });
    });
  }

  var clientPlayerPhotoCache = {};
  var PHOTO_STORAGE_KEY = 'sportzone_player_photos_v2';

  (function loadClientPhotoCache() {
    try {
      var raw = sessionStorage.getItem(PHOTO_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') clientPlayerPhotoCache = parsed;
      }
    } catch (e) {}
  })();

  function saveClientPhotoCache() {
    try {
      var keys = Object.keys(clientPlayerPhotoCache);
      if (keys.length > 800) {
        keys.slice(0, keys.length - 600).forEach(function (k) { delete clientPlayerPhotoCache[k]; });
      }
      sessionStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(clientPlayerPhotoCache));
    } catch (e) {}
  }

  function normPlayerKey(name) {
    return String(name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getPlayerInitials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function buildPlayerAvatarHtml(player, isLarge) {
    var initials = getPlayerInitials(player && player.name);
    var sizeCls = isLarge ? 'player-avatar player-avatar-lg' : 'player-avatar';
    var photo = (player && (player.photo || player.headshot)) || clientPlayerPhotoCache[normPlayerKey(player && player.name)] || '';
    if (photo) {
      return '<span class="' + sizeCls + '" data-player-avatar-id="' + esc(player && player.id) + '">' +
        '<img src="' + esc(photo) + '" alt="' + esc(player && player.name) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline-flex\';" />' +
        '<span class="player-avatar-fallback" style="display:none;">' + esc(initials) + '</span>' +
      '</span>';
    }
    return '<span class="' + sizeCls + '" data-player-avatar-id="' + esc(player && player.id) + '">' +
      '<span class="player-avatar-fallback">' + esc(initials) + '</span>' +
    '</span>';
  }

  function fetchWikiBatchClient(titles) {
    if (!titles.length) return Promise.resolve({});
    var chunks = [];
    for (var i = 0; i < titles.length; i += 45) {
      chunks.push(titles.slice(i, i + 45));
    }
    var out = {};
    return Promise.allSettled(chunks.map(function (chunk) {
      var url = 'https://en.wikipedia.org/w/api.php?action=query&origin=*&format=json&formatversion=2&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=200&titles=' +
        encodeURIComponent(chunk.join('|'));
      return fetchWithTimeout(url, 6000).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (data) {
        var normMap = {};
        ((data && data.query && data.query.normalized) || []).forEach(function (n) { normMap[n.from] = n.to; });
        var redirMap = {};
        ((data && data.query && data.query.redirects) || []).forEach(function (rd) { redirMap[rd.from] = rd.to; });
        var pageMap = {};
        ((data && data.query && data.query.pages) || []).forEach(function (pg) {
          if (pg && pg.thumbnail && pg.thumbnail.source && !pg.missing) {
            pageMap[pg.title] = pg.thumbnail.source;
          }
        });
        chunk.forEach(function (orig) {
          var cur = normMap[orig] || orig;
          cur = redirMap[cur] || cur;
          if (pageMap[cur]) out[orig] = pageMap[cur];
        });
      });
    })).then(function () { return out; });
  }

  function enrichSquadPhotosClient(squad, container) {
    if (!Array.isArray(squad) || !squad.length) return;
    var missing = [];
    squad.forEach(function (p) {
      var k = normPlayerKey(p.name);
      if (p.photo) {
        clientPlayerPhotoCache[k] = p.photo;
      } else if (clientPlayerPhotoCache[k]) {
        p.photo = clientPlayerPhotoCache[k];
      } else if (p.name) {
        missing.push(p);
      }
    });
    if (!missing.length) return;

    function applyPhotoToDom(player, url) {
      player.photo = url;
      clientPlayerPhotoCache[normPlayerKey(player.name)] = url;
      if (!container) return;
      var slot = container.querySelector('[data-player-avatar-id="' + CSS.escape(String(player.id)) + '"]');
      if (slot && !slot.querySelector('img')) {
        var initials = getPlayerInitials(player.name);
        slot.innerHTML =
          '<img src="' + esc(url) + '" alt="' + esc(player.name) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline-flex\';" />' +
          '<span class="player-avatar-fallback" style="display:none;">' + esc(initials) + '</span>';
      }
    }

    fetchWikiBatchClient(missing.map(function (p) { return p.name; })).then(function (map1) {
      var stillMissing = [];
      missing.forEach(function (p) {
        if (map1[p.name]) applyPhotoToDom(p, map1[p.name]);
        else stillMissing.push(p);
      });
      if (stillMissing.length && stillMissing.length <= 20) {
        return fetchWikiBatchClient(stillMissing.map(function (p) { return p.name + ' (footballer)'; })).then(function (map2) {
          stillMissing.forEach(function (p) {
            var u = map2[p.name + ' (footballer)'];
            if (u) applyPhotoToDom(p, u);
          });
        });
      }
    }).then(function () {
      saveClientPhotoCache();
    }).catch(function () {});
  }

  function getYmdInZone(dateObj, tz) {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz || state.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(dateObj || new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    return map.year + '-' + map.month + '-' + map.day;
  }

  function formatTime(iso, tz) {
    if (!iso) return '--:--';
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: tz || state.timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date(iso));
    } catch (e) {
      return '--:--';
    }
  }

  var UZ_MONTHS_SHORT = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

  function formatDate(iso, tz) {
    if (!iso) return '';
    try {
      var dateObj = new Date(iso);
      var zone = tz || state.timeZone;
      if (state.lang === 'uz') {
        var parts = new Intl.DateTimeFormat('en-CA', {
          timeZone: zone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).formatToParts(dateObj);
        var map = {};
        parts.forEach(function (p) { map[p.type] = p.value; });
        var mIdx = Math.max(0, Math.min(11, Number(map.month) - 1));
        return map.day + ' ' + UZ_MONTHS_SHORT[mIdx] + ' ' + map.year;
      }
      return new Intl.DateTimeFormat(LOCALE_MAP[state.lang] || 'en-GB', {
        timeZone: zone,
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(dateObj);
    } catch (e) {
      return '';
    }
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    return formatDate(iso) + ' • ' + formatTime(iso);
  }

  function translateStatus(status) {
    if (!status) return '';
    if (status.isLive) {
      return status.isHalftime ? t('status.halftime') : (status.displayClock || t('status.live'));
    }
    var map = {
      finished: 'status.finished',
      ft_aet: 'status.ft_aet',
      ft_pen: 'status.ft_pen',
      postponed: 'status.postponed',
      cancelled: 'status.cancelled',
      scheduled: 'status.scheduled'
    };
    return t(map[status.code] || 'status.unknown');
  }

  function translateStatLabel(stat) {
    var key = 'statsLabels.' + stat.name;
    var val = t(key);
    return val !== key ? val : (stat.label || stat.name);
  }

  // --- Preferences & Favorites ---
  function isTeamFavorite(id) {
    return state.favorites.teams.some(function (tm) { return tm.id === String(id); });
  }

  function isLeagueFavorite(slug) {
    return state.favorites.leagues.indexOf(slug) !== -1;
  }

  function toggleFavoriteTeam(team) {
    if (!team || !team.id) return;
    var id = String(team.id);
    if (isTeamFavorite(id)) {
      state.favorites.teams = state.favorites.teams.filter(function (x) { return x.id !== id; });
    } else {
      state.favorites.teams.unshift({
        id: id,
        name: team.name,
        shortName: team.shortName || team.name,
        logo: team.logo || '',
        leagueSlug: team.leagueSlug || (team.league && team.league.slug) || 'eng.1'
      });
    }
    writeJson(STORAGE.favs, state.favorites);
    scheduleCloudSync();
  }

  function toggleFavoriteLeague(slug) {
    if (!slug) return;
    if (isLeagueFavorite(slug)) {
      state.favorites.leagues = state.favorites.leagues.filter(function (s) { return s !== slug; });
    } else {
      state.favorites.leagues.unshift(slug);
    }
    writeJson(STORAGE.favs, state.favorites);
    scheduleCloudSync();
  }

  function toggleMatchSub(matchId) {
    var id = String(matchId);
    var idx = state.subscribedMatches.indexOf(id);
    if (idx !== -1) state.subscribedMatches.splice(idx, 1);
    else state.subscribedMatches.push(id);
    writeJson(STORAGE.subs, state.subscribedMatches);
    scheduleCloudSync();
  }

  function recordRecentMatch(match) {
    if (!match || !match.id) return;
    var id = String(match.id);
    state.recentMatches = state.recentMatches.filter(function (m) { return m.id !== id; });
    state.recentMatches.unshift({
      id: id,
      date: match.date,
      league: match.league,
      homeTeam: { name: match.homeTeam.name, shortName: match.homeTeam.shortName, score: match.homeTeam.score },
      awayTeam: { name: match.awayTeam.name, shortName: match.awayTeam.shortName, score: match.awayTeam.score }
    });
    state.recentMatches = state.recentMatches.slice(0, 8);
    writeJson(STORAGE.recent, state.recentMatches);
    scheduleCloudSync();
  }

  function checkScoreNotifications(matches) {
    var changed = false;
    matches.forEach(function (m) {
      var prev = state.prevScores[m.id];
      var cur = (m.homeTeam.score !== null ? m.homeTeam.score : '') + '-' + (m.awayTeam.score !== null ? m.awayTeam.score : '');
      var tracked = state.subscribedMatches.indexOf(m.id) !== -1 ||
        state.favorites.teams.some(function (ft) { return ft.id === m.homeTeam.id || ft.id === m.awayTeam.id; });
      if (prev && prev !== cur && m.status && m.status.isLive && tracked) {
        var dedupe = m.id + ':' + cur;
        if (!state.notifications.some(function (n) { return n.dedupe === dedupe; })) {
          state.notifications.unshift({
            id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            dedupe: dedupe,
            title: (m.league.shortName || 'LIVE') + ' • ' + (m.status.displayClock || 'GOAL'),
            body: m.homeTeam.shortName + ' ' + (m.homeTeam.score || 0) + ' - ' + (m.awayTeam.score || 0) + ' ' + m.awayTeam.shortName,
            href: '#match/' + m.id + '?league=' + encodeURIComponent(m.league.slug || 'eng.1'),
            timestamp: new Date().toISOString(),
            read: false
          });
          state.notifications = state.notifications.slice(0, 25);
          changed = true;
        }
      }
      state.prevScores[m.id] = cur;
    });
    if (changed) {
      writeJson(STORAGE.notifs, state.notifications);
      renderNotificationsMenu();
      scheduleCloudSync();
    }
  }

  // --- Firebase Auth & Cloud Sync ---
  var fbAuth = null;
  var fbDb = null;
  var fbEnabled = false;
  var syncTimer = null;
  var isHydratingCloud = false;
  var pendingRegistrationProfile = null;

  function isFirebaseConfigured() {
    var cfg = window.SPORTZONE_FIREBASE_CONFIG;
    return Boolean(cfg && cfg.apiKey && cfg.projectId && cfg.appId && String(cfg.apiKey).indexOf('YOUR_') === -1);
  }

  function initFirebase() {
    if (!isFirebaseConfigured() || typeof firebase === 'undefined') return;
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(window.SPORTZONE_FIREBASE_CONFIG);
      }
      fbAuth = firebase.auth();
      fbDb = firebase.firestore();
      fbEnabled = true;

      fbAuth.onAuthStateChanged(function (fbUser) {
        if (fbUser) {
          var pending = pendingRegistrationProfile;
          var fullName = String(fbUser.displayName || (pending && pending.displayName) || '').trim();
          var parts = fullName.split(/\s+/).filter(Boolean);
          state.user = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            firstName: (pending && pending.firstName) || parts[0] || (fbUser.email ? fbUser.email.split('@')[0] : ''),
            lastName: (pending && pending.lastName) || parts.slice(1).join(' '),
            displayName: fullName || (fbUser.email ? fbUser.email.split('@')[0] : '')
          };
          renderAuthControls();
          if (!pending) {
            loadFromCloud(fbUser.uid);
          }
        } else {
          pendingRegistrationProfile = null;
          state.user = null;
          renderAuthControls();
        }
      });
    } catch (e) {
      fbEnabled = false;
    }
  }

  function buildCloudSnapshot() {
    return {
      firstName: (state.user && state.user.firstName) || '',
      lastName: (state.user && state.user.lastName) || '',
      email: (state.user && state.user.email) || '',
      lang: state.lang,
      theme: state.theme,
      timeZone: state.timeZone,
      favorites: state.favorites,
      recentMatches: state.recentMatches,
      subscribedMatches: state.subscribedMatches,
      notifications: state.notifications,
      matchVotes: state.matchVotes,
      updatedAt: new Date().toISOString()
    };
  }

  function scheduleCloudSync() {
    if (!fbEnabled || !fbDb || !state.user || isHydratingCloud) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      if (!state.user || !fbDb) return;
      fbDb.collection('users').doc(state.user.uid).set(buildCloudSnapshot(), { merge: true }).catch(function () {});
    }, 500);
  }

  function loadFromCloud(uid) {
    if (!fbEnabled || !fbDb || !uid) return;
    fbDb.collection('users').doc(uid).get().then(function (doc) {
      if (!state.user || state.user.uid !== uid) return;
      if (!doc.exists) {
        scheduleCloudSync();
        return;
      }
      var data = doc.data() || {};
      isHydratingCloud = true;
      try {
        if (data.firstName || data.lastName) {
          state.user.firstName = data.firstName || state.user.firstName;
          state.user.lastName = data.lastName || state.user.lastName;
          state.user.displayName = [state.user.firstName, state.user.lastName].filter(Boolean).join(' ') || state.user.displayName;
        }
        if (data.favorites && typeof data.favorites === 'object') {
          state.favorites = {
            teams: Array.isArray(data.favorites.teams) ? data.favorites.teams : [],
            leagues: Array.isArray(data.favorites.leagues) ? data.favorites.leagues : []
          };
          writeJson(STORAGE.favs, state.favorites);
        }
        if (Array.isArray(data.recentMatches)) {
          state.recentMatches = data.recentMatches.slice(0, 8);
          writeJson(STORAGE.recent, state.recentMatches);
        }
        if (Array.isArray(data.subscribedMatches)) {
          state.subscribedMatches = data.subscribedMatches;
          writeJson(STORAGE.subs, state.subscribedMatches);
        }
        if (Array.isArray(data.notifications)) {
          state.notifications = data.notifications.slice(0, 25);
          writeJson(STORAGE.notifs, state.notifications);
        }
        if (data.matchVotes && typeof data.matchVotes === 'object') {
          state.matchVotes = Object.assign({}, data.matchVotes, state.matchVotes);
          writeJson(STORAGE.votes, state.matchVotes);
        }
        if (data.lang && ['uz', 'ru', 'en'].indexOf(data.lang) !== -1 && data.lang !== state.lang) {
          state.lang = data.lang;
          localStorage.setItem(STORAGE.lang, data.lang);
          document.documentElement.lang = data.lang;
        }
        if (data.theme && (data.theme === 'dark' || data.theme === 'light')) {
          state.theme = data.theme;
          localStorage.setItem(STORAGE.theme, data.theme);
          document.documentElement.classList.toggle('dark', data.theme === 'dark');
        }
        if (data.timeZone) {
          state.timeZone = data.timeZone;
          localStorage.setItem(STORAGE.tz, data.timeZone);
        }
      } finally {
        isHydratingCloud = false;
      }
      renderAll();
    }).catch(function () {});
  }

  function renderAuthControls() {
    var inner = document.getElementById('authTriggerInner');
    var menu = document.getElementById('authMenu');
    var mobileSlot = document.getElementById('mobileAuthSlot');

    if (inner) {
      if (state.user) {
        var firstOnly = String(state.user.firstName || String(state.user.displayName || '').split(/\s+/)[0] || '').trim();
        inner.innerHTML =
          '<span class="auth-avatar-chip">' + esc(getPlayerInitials(state.user.displayName || state.user.email)) + '</span>' +
          '<span class="hide-sm auth-name-label">' + esc(firstOnly) + '</span>' +
          svgIcon('chevronDown', 'caret-svg');
      } else {
        inner.innerHTML =
          svgIcon('user', 'nav-icon') +
          '<span class="hide-sm">' + esc(t('auth.login')) + '</span>';
      }
    }

    if (menu) {
      if (state.user) {
        menu.innerHTML =
          '<div style="padding:14px;border-bottom:1px solid var(--border);">' +
            '<div style="font-weight:800;font-size:0.92rem;">' + esc(state.user.displayName) + '</div>' +
            '<div class="muted" style="margin-top:2px;">' + esc(state.user.email) + '</div>' +
            '<div class="inline-icon-wrap accent" style="font-size:11px;font-weight:700;margin-top:8px;">' +
              svgIcon('check', 'ui-icon-sm') + '<span>' + esc(t('auth.syncedBadge')) + '</span>' +
            '</div>' +
          '</div>' +
          '<div style="padding:6px;display:flex;flex-direction:column;gap:2px;">' +
            '<button type="button" class="dropdown-item" id="authSettingsBtn">' +
              '<span class="inline-icon-wrap">' + svgIcon('settings', 'ui-icon-sm accent') + '<span>' + esc(t('settings.title')) + '</span></span>' +
              svgIcon('arrowRight', 'ui-icon-sm') +
            '</button>' +
            '<button type="button" class="dropdown-item" id="authLogoutBtn" style="color:#fb7185;">' +
              '<span>' + esc(t('auth.logout')) + '</span>' +
              svgIcon('arrowRight', 'ui-icon-sm') +
            '</button>' +
          '</div>';
        var settingsBtn = document.getElementById('authSettingsBtn');
        if (settingsBtn) {
          settingsBtn.addEventListener('click', function () {
            closeAllDropdowns();
            openSettingsModal();
          });
        }
        var logoutBtn = document.getElementById('authLogoutBtn');
        if (logoutBtn) {
          logoutBtn.addEventListener('click', function () {
            closeAllDropdowns();
            if (fbAuth) fbAuth.signOut();
          });
        }
      } else {
        menu.innerHTML = '';
      }
    }

    if (mobileSlot) {
      if (state.user) {
        mobileSlot.innerHTML =
          '<div class="mobile-account-box" style="flex-direction:column;align-items:stretch;gap:10px;">' +
            '<div style="display:flex;align-items:center;gap:10px;min-width:0;">' +
              '<span class="auth-avatar-chip" style="width:32px;height:32px;min-width:32px;min-height:32px;font-size:0.78rem;">' + esc(getPlayerInitials(state.user.displayName || state.user.email)) + '</span>' +
              '<div style="min-width:0;">' +
                '<div style="font-weight:700;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(state.user.displayName) + '</div>' +
                '<div class="muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(state.user.email) + '</div>' +
              '</div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
              '<button type="button" class="btn btn-outline btn-sm" id="mobileSettingsBtn">' + svgIcon('settings', 'ui-icon-sm accent') + '<span>' + esc(t('settings.title')) + '</span></button>' +
              '<button type="button" class="btn btn-outline btn-sm" id="mobileLogoutBtn" style="color:#fb7185;">' + esc(t('auth.logout')) + '</button>' +
            '</div>' +
          '</div>';
        var mSet = document.getElementById('mobileSettingsBtn');
        if (mSet) {
          mSet.addEventListener('click', function () {
            setMobileDrawerOpen(false);
            openSettingsModal();
          });
        }
        var mOut = document.getElementById('mobileLogoutBtn');
        if (mOut) {
          mOut.addEventListener('click', function () {
            setMobileDrawerOpen(false);
            if (fbAuth) fbAuth.signOut();
          });
        }
      } else {
        mobileSlot.innerHTML =
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
            '<button type="button" class="btn btn-outline btn-sm" id="mobileLoginBtn">' + svgIcon('user', 'ui-icon-sm') + '<span>' + esc(t('auth.login')) + '</span></button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="mobileRegisterBtn">' + esc(t('auth.register')) + '</button>' +
          '</div>';
        var mIn = document.getElementById('mobileLoginBtn');
        var mReg = document.getElementById('mobileRegisterBtn');
        if (mIn) mIn.addEventListener('click', function () { setMobileDrawerOpen(false); openAuthModal('login'); });
        if (mReg) mReg.addEventListener('click', function () { setMobileDrawerOpen(false); openAuthModal('register'); });
      }
    }
  }

  function formatAuthError(err) {
    var code = (err && err.code) || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return t('auth.errInvalidCredential');
    }
    if (code === 'auth/email-already-in-use') return t('auth.errEmailInUse');
    if (code === 'auth/weak-password') return t('auth.errPassword');
    if (code === 'auth/invalid-email') return t('auth.errEmail');
    if (code === 'auth/too-many-requests') return t('auth.errTooMany');
    return (err && err.message) || t('auth.errGeneric');
  }

  function openAuthModal(initialMode) {
    var mode = initialMode === 'register' ? 'register' : 'login';

    function renderModalContent() {
      var isReg = mode === 'register';
      var notReadyHtml = !fbEnabled
        ? '<div class="feedback-alert error" style="margin-bottom:14px;">' + esc(t('auth.notConfigured')) + '</div>'
        : '';

      openGenericModal(
        '<div class="modal-body">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
            '<h3 style="margin:0;font-size:1.2rem;">' + esc(isReg ? t('auth.register') : t('auth.login')) + '</h3>' +
            '<button type="button" class="close-btn" data-close-modal>' + svgIcon('close') + '</button>' +
          '</div>' +
          '<div class="auth-tabs">' +
            '<button type="button" class="auth-tab-btn ' + (!isReg ? 'active' : '') + '" data-auth-mode="login">' + esc(t('auth.login')) + '</button>' +
            '<button type="button" class="auth-tab-btn ' + (isReg ? 'active' : '') + '" data-auth-mode="register">' + esc(t('auth.register')) + '</button>' +
          '</div>' +
          notReadyHtml +
          '<p style="font-size:0.8rem;color:var(--text-muted);margin:0 0 14px;line-height:1.5;">' + esc(t('auth.syncDesc')) + '</p>' +
          '<form class="feedback-form" id="authForm" novalidate>' +
            (isReg
              ? '<div class="auth-name-row">' +
                  '<div class="form-field">' +
                    '<label class="form-label" for="authFirstName">' + esc(t('auth.firstName')) + ' *</label>' +
                    '<input type="text" id="authFirstName" class="input-control" placeholder="' + esc(t('auth.firstNamePlaceholder')) + '" required />' +
                  '</div>' +
                  '<div class="form-field">' +
                    '<label class="form-label" for="authLastName">' + esc(t('auth.lastName')) + ' *</label>' +
                    '<input type="text" id="authLastName" class="input-control" placeholder="' + esc(t('auth.lastNamePlaceholder')) + '" required />' +
                  '</div>' +
                '</div>'
              : '') +
            '<div class="form-field">' +
              '<label class="form-label" for="authEmail">' + esc(t('auth.email')) + ' *</label>' +
              '<input type="email" id="authEmail" class="input-control" placeholder="' + esc(t('auth.emailPlaceholder')) + '" required />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="authPassword">' + esc(t('auth.password')) + ' *</label>' +
              '<input type="password" id="authPassword" class="input-control" placeholder="' + esc(t('auth.passwordPlaceholder')) + '" required />' +
            '</div>' +
            '<div id="authAlertSlot"></div>' +
            '<button type="submit" class="btn btn-primary" id="authSubmitBtn">' +
              esc(isReg ? t('auth.submitRegister') : t('auth.submitLogin')) +
            '</button>' +
          '</form>' +
        '</div>'
      );

      var card = document.getElementById('genericModalCard');
      card.querySelectorAll('[data-auth-mode]').forEach(function (tab) {
        tab.addEventListener('click', function () {
          mode = tab.getAttribute('data-auth-mode');
          renderModalContent();
        });
      });

      var form = document.getElementById('authForm');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var alertSlot = document.getElementById('authAlertSlot');
        var submitBtn = document.getElementById('authSubmitBtn');
        var email = document.getElementById('authEmail').value.trim();
        var password = document.getElementById('authPassword').value;
        var firstName = isReg ? document.getElementById('authFirstName').value.trim() : '';
        var lastName = isReg ? document.getElementById('authLastName').value.trim() : '';

        if (isReg && (firstName.length < 2 || lastName.length < 2)) {
          alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(t('auth.errName')) + '</div>';
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(t('auth.errEmail')) + '</div>';
          return;
        }
        if (password.length < 6) {
          alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(t('auth.errPassword')) + '</div>';
          return;
        }
        if (!fbEnabled || !fbAuth) {
          alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(t('auth.notConfigured')) + '</div>';
          return;
        }

        alertSlot.innerHTML = '';
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span><span>' + esc(t('auth.submitting')) + '</span>';

        if (isReg) {
          var fullName = firstName + ' ' + lastName;
          pendingRegistrationProfile = {
            firstName: firstName,
            lastName: lastName,
            displayName: fullName
          };
          fbAuth.createUserWithEmailAndPassword(email, password)
            .then(function (cred) {
              return cred.user.updateProfile({ displayName: fullName }).then(function () {
                var snapshot = {
                  firstName: firstName,
                  lastName: lastName,
                  email: cred.user.email || email,
                  lang: state.lang,
                  theme: state.theme,
                  timeZone: state.timeZone,
                  favorites: state.favorites,
                  recentMatches: state.recentMatches,
                  subscribedMatches: state.subscribedMatches,
                  notifications: state.notifications,
                  updatedAt: new Date().toISOString()
                };
                return fbDb
                  ? fbDb.collection('users').doc(cred.user.uid).set(snapshot, { merge: true }).catch(function () {})
                  : Promise.resolve();
              });
            })
            .then(function () {
              pendingRegistrationProfile = null;
              closeGenericModal();
            })
            .catch(function (err) {
              pendingRegistrationProfile = null;
              submitBtn.disabled = false;
              submitBtn.textContent = t('auth.submitRegister');
              alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(formatAuthError(err)) + '</div>';
            });
        } else {
          fbAuth.signInWithEmailAndPassword(email, password)
            .then(function () {
              closeGenericModal();
            })
            .catch(function (err) {
              submitBtn.disabled = false;
              submitBtn.textContent = t('auth.submitLogin');
              alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(formatAuthError(err)) + '</div>';
            });
        }
      });
    }

    renderModalContent();
  }

  // --- Chrome / Navbar / Footer ---
  function getRoute() {
    var raw = window.location.hash.replace(/^#/, '') || 'home';
    var qIdx = raw.indexOf('?');
    var pathPart = qIdx === -1 ? raw : raw.slice(0, qIdx);
    var queryPart = qIdx === -1 ? '' : raw.slice(qIdx + 1);
    var params = new URLSearchParams(queryPart);
    var segments = pathPart.split('/').filter(Boolean);
    return {
      name: segments[0] || 'home',
      id: segments[1] || null,
      params: params
    };
  }

  function setMobileDrawerOpen(open) {
    var drawer = document.getElementById('mobileDrawer');
    var btn = document.getElementById('mobileMenuBtn');
    if (drawer) drawer.classList.toggle('open', Boolean(open));
    if (btn) {
      btn.classList.toggle('is-open', Boolean(open));
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  function renderNavbar() {
    var route = getRoute();
    var navDefs = [
      { id: 'home', href: '#home', label: t('nav.home') },
      { id: 'live', href: '#live', label: t('nav.live'), live: true },
      { id: 'matches', href: '#matches', label: t('nav.matches') },
      { id: 'leagues', href: '#leagues', label: t('nav.leagues') },
      { id: 'national', href: '#national', label: t('nav.nationalTeams') },
      { id: 'standings', href: '#standings', label: t('nav.standings') },
      { id: 'news', href: '#news', label: t('nav.news') },
      { id: 'teams', href: '#teams', label: t('nav.teams') },
      { id: 'contact', href: '#contact', label: t('nav.contact') },
      { id: 'feedback', href: '#feedback', label: t('nav.feedback') }
    ];

    var desktopEl = document.getElementById('desktopNav');
    desktopEl.innerHTML = navDefs
      .filter(function (item) { return item.id !== 'feedback'; })
      .map(function (item) {
        var active = route.name === item.id || (item.id === 'teams' && route.name === 'team');
        return '<a href="' + item.href + '" class="nav-item ' + (active ? 'active' : '') + '">' +
          (item.live ? '<span class="live-dot"></span>' : '') +
          '<span>' + esc(item.label) + '</span></a>';
      }).join('');

    var unread = state.notifications.filter(function (n) { return !n.read; }).length;
    var mobileEl = document.getElementById('mobileNavLinks');
    mobileEl.innerHTML =
      '<div class="mobile-only-block">' +
        '<button type="button" class="mobile-search-btn" id="mobileSearchBtn">' +
          svgIcon('search', 'nav-icon') + '<span>' + esc(t('nav.searchPlaceholder')) + '</span>' +
        '</button>' +
      '</div>' +
      navDefs.map(function (item) {
        var active = route.name === item.id || (item.id === 'teams' && route.name === 'team');
        return '<a href="' + item.href + '" class="mobile-nav-item ' + (active ? 'active' : '') + '">' +
          (item.live ? '<span class="live-dot"></span>' : '') +
          '<span>' + esc(item.label) + '</span></a>';
      }).join('') +
      '<div class="mobile-only-block mobile-drawer-controls">' +
        '<div class="mobile-control-row">' +
          '<span class="inline-icon-wrap">' + svgIcon('globe', 'ui-icon-sm') + ' ' + esc(t('nav.language')) + '</span>' +
          '<div class="mobile-lang-pills">' +
            '<button type="button" class="mobile-lang-pill ' + (state.lang === 'uz' ? 'active' : '') + '" data-mobile-lang="uz">' + FLAG_SVGS.uz + '<span>UZ</span></button>' +
            '<button type="button" class="mobile-lang-pill ' + (state.lang === 'ru' ? 'active' : '') + '" data-mobile-lang="ru">' + FLAG_SVGS.ru + '<span>RU</span></button>' +
            '<button type="button" class="mobile-lang-pill ' + (state.lang === 'en' ? 'active' : '') + '" data-mobile-lang="en">' + FLAG_SVGS.en + '<span>EN</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="mobile-control-row">' +
          '<span class="inline-icon-wrap">' + svgIcon('theme', 'ui-icon-sm') + ' ' + esc(t('nav.theme')) + '</span>' +
          '<button type="button" class="mobile-theme-btn" id="mobileThemeBtn">' +
            svgIcon(state.theme === 'dark' ? 'sun' : 'moon', 'ui-icon-sm') +
            '<span>' + esc(state.theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')) + '</span>' +
          '</button>' +
        '</div>' +
        '<button type="button" class="mobile-notif-trigger" id="mobileNotifToggleBtn">' +
          '<span class="inline-icon-wrap">' + svgIcon('bell', 'ui-icon-sm') + ' ' + esc(t('common.notifications')) + '</span>' +
          '<span style="display:inline-flex;align-items:center;gap:6px;">' +
            (unread > 0 ? '<span class="status-pill live">' + unread + '</span>' : '') +
            svgIcon('chevronDown', 'caret-svg') +
          '</span>' +
        '</button>' +
        '<div class="mobile-notif-panel hidden" id="mobileNotifPanel"></div>' +
        (!isPwaStandalone() ? '<button type="button" class="mobile-notif-trigger" id="mobilePwaInstallBtn"><span class="inline-icon-wrap">' + svgIcon('download', 'ui-icon-sm accent') + ' ' + esc(t('pwa.installBtn')) + '</span></button>' : '') +
        '<div id="mobileAuthSlot"></div>' +
      '</div>' +
      '<div class="mobile-tz-row"><span class="inline-icon-wrap">' + svgIcon('clock', 'ui-icon-sm') + ' ' + esc(t('nav.timezone')) + '</span>' +
      '<select id="mobileTzSelect" class="select-control">' +
      TIMEZONES.map(function (tz) {
        return '<option value="' + tz.id + '" ' + (tz.id === state.timeZone ? 'selected' : '') + '>' + esc(tz.label) + '</option>';
      }).join('') + '</select></div>';

    var mobileSearchBtn = document.getElementById('mobileSearchBtn');
    if (mobileSearchBtn) {
      mobileSearchBtn.addEventListener('click', function () {
        setMobileDrawerOpen(false);
        openSearchModal();
      });
    }

    mobileEl.querySelectorAll('[data-mobile-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLanguage(btn.getAttribute('data-mobile-lang'));
      });
    });

    var mobileThemeBtn = document.getElementById('mobileThemeBtn');
    if (mobileThemeBtn) {
      mobileThemeBtn.addEventListener('click', function () {
        toggleTheme();
      });
    }

    var mobileNotifBtn = document.getElementById('mobileNotifToggleBtn');
    var mobileNotifPanel = document.getElementById('mobileNotifPanel');
    if (mobileNotifBtn && mobileNotifPanel) {
      mobileNotifBtn.addEventListener('click', function () {
        mobileNotifPanel.classList.toggle('hidden');
      });
    }

    var mobileTz = document.getElementById('mobileTzSelect');
    if (mobileTz) {
      mobileTz.addEventListener('change', function (e) {
        setTimeZone(e.target.value);
      });
    }
    var mobileInstallBtn = document.getElementById('mobilePwaInstallBtn');
    if (mobileInstallBtn) {
      mobileInstallBtn.addEventListener('click', function () {
        setMobileDrawerOpen(false);
        triggerPwaInstall();
      });
    }

    // Update top controls
    var searchLabel = document.querySelector('.search-trigger-label');
    if (searchLabel) searchLabel.textContent = t('nav.searchShort') + '...';

    var lm = LANG_META[state.lang] || LANG_META.uz;
    document.getElementById('langFlag').innerHTML = lm.flag;
    document.getElementById('langCode').textContent = lm.code;
    document.querySelectorAll('#langMenu .dropdown-item').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === state.lang);
    });

    document.getElementById('themeIcon').innerHTML = svgIcon(state.theme === 'dark' ? 'sun' : 'moon', 'nav-icon');
    var tzObj = TIMEZONES.find(function (z) { return z.id === state.timeZone; }) || TIMEZONES[0];
    document.getElementById('tzLabelShort').textContent = tzObj.short;
    renderTzMenu();
    renderNotificationsMenu();
    renderAuthControls();
  }

  function renderTzMenu() {
    var menu = document.getElementById('tzMenu');
    menu.innerHTML = '<div class="dropdown-title">' + esc(t('nav.timezone')) + '</div>' +
      TIMEZONES.map(function (tz) {
        var active = tz.id === state.timeZone;
        return '<button type="button" class="dropdown-item ' + (active ? 'active' : '') + '" data-tz="' + tz.id + '">' +
          '<span>' + esc(tz.label) + '</span>' + (active ? svgIcon('check', 'ui-icon-sm accent') : '') + '</button>';
      }).join('');
    menu.querySelectorAll('[data-tz]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setTimeZone(btn.getAttribute('data-tz'));
        closeAllDropdowns();
      });
    });
  }

  function renderNotificationsMenu() {
    var unread = state.notifications.filter(function (n) { return !n.read; }).length;
    var badge = document.getElementById('notifBadge');
    var mobileDot = document.getElementById('mobileNotifDot');
    if (unread > 0) {
      badge.textContent = String(unread);
      badge.classList.remove('hidden');
      if (mobileDot) {
        mobileDot.textContent = String(unread);
        mobileDot.classList.remove('hidden');
      }
    } else {
      badge.classList.add('hidden');
      if (mobileDot) mobileDot.classList.add('hidden');
    }

    var menu = document.getElementById('notifMenu');
    var header = '<div style="padding:12px 14px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;">' +
      '<strong style="font-size:0.85rem;">' + esc(t('common.notifications')) + '</strong>' +
      (state.notifications.length > 0
        ? '<button type="button" class="mark-read-btn inline-icon-wrap" style="border:0;background:transparent;color:var(--accent);font-size:11px;font-weight:700;cursor:pointer;">' + svgIcon('check', 'ui-icon-sm') + ' ' + esc(t('common.markAllRead')) + '</button>'
        : '') +
      '</div>';

    var body = state.notifications.length === 0
      ? '<div style="padding:20px;text-align:center;font-size:12px;color:var(--text-muted);">' + esc(t('common.noNotifications')) + '</div>'
      : '<div style="max-height:260px;overflow-y:auto;">' + state.notifications.map(function (n) {
          return '<a href="' + esc(n.href) + '" class="dropdown-item" style="flex-direction:column;align-items:flex-start;border-radius:0;border-bottom:1px solid var(--border);padding:10px 14px;' + (!n.read ? 'background:var(--accent-soft);' : '') + '">' +
            '<div style="width:100%;display:flex;justify-content:space-between;font-size:11px;"><span class="accent">' + esc(n.title) + '</span><span class="muted">' + esc(formatTime(n.timestamp)) + '</span></div>' +
            '<div style="font-size:12px;margin-top:3px;">' + esc(n.body) + '</div></a>';
        }).join('') + '</div>';

    menu.innerHTML = header + body;
    var mobilePanel = document.getElementById('mobileNotifPanel');
    if (mobilePanel) {
      mobilePanel.innerHTML = header + body;
    }

    document.querySelectorAll('.mark-read-btn').forEach(function (markBtn) {
      markBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        state.notifications = state.notifications.map(function (n) {
          return Object.assign({}, n, { read: true });
        });
        writeJson(STORAGE.notifs, state.notifications);
        renderNotificationsMenu();
        scheduleCloudSync();
      });
    });
  }

  function renderContactSection() {
    var sec = document.getElementById('contactSection');
    if (!sec) return;
    var channels = [
      {
        title: t('contactPage.telegramTitle'),
        handle: t('contactPage.telegramHandle'),
        desc: t('contactPage.telegramDesc'),
        url: 'https://t.me/sportzone_futbol',
        icon: 'telegram',
        color: '#229ED9'
      },
      {
        title: t('contactPage.xTitle'),
        handle: t('contactPage.xHandle'),
        desc: t('contactPage.xDesc'),
        url: 'https://x.com/SportZone_X',
        icon: 'xBrand',
        color: '#94a3b8'
      },
      {
        title: t('contactPage.instagramTitle'),
        handle: t('contactPage.instagramHandle'),
        desc: t('contactPage.instagramDesc'),
        url: 'https://www.instagram.com/sportzone_ins/',
        icon: 'instagram',
        color: '#E1306C'
      }
    ];

    sec.innerHTML =
      '<div class="container">' +
        '<div class="section-head" style="margin-bottom:20px;">' +
          '<div>' +
            '<h2 class="section-title">' + svgIcon('phone', 'ui-icon-lg accent') + ' <span>' + esc(t('contactPage.title')) + '</span></h2>' +
            '<p class="page-subtitle">' + esc(t('contactPage.subtitle')) + '</p>' +
          '</div>' +
          '<a href="#feedback" class="btn btn-primary btn-sm">' + svgIcon('message', 'ui-icon-sm') + ' <span>' + esc(t('contactPage.feedbackBtn')) + '</span></a>' +
        '</div>' +
        '<div class="grid-2" style="margin-bottom:18px;">' +
          '<div class="contact-card-item">' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">' +
                '<div style="width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:var(--accent-soft);color:var(--accent);">' + svgIcon('phone', 'ui-icon') + '</div>' +
                '<div><h3 style="margin:0;font-size:1.02rem;">' + esc(t('contactPage.phoneTitle')) + '</h3><span class="muted">' + esc(t('contactPage.phoneDesc')) + '</span></div>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">' +
                '<a href="tel:+998959637300" class="contact-phone-link">' + svgIcon('phone', 'ui-icon-sm accent') + '<span>+998 95 963 7300</span></a>' +
                '<a href="tel:+998958927300" class="contact-phone-link">' + svgIcon('phone', 'ui-icon-sm accent') + '<span>+998 95 892 7300</span></a>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<a href="https://t.me/saidahmad_bobokulov" target="_blank" rel="noreferrer" class="contact-card-item" style="text-decoration:none;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
              '<div style="display:flex;align-items:center;gap:12px;">' +
                '<div style="width:42px;height:42px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:var(--bg-subtle);border:1px solid var(--border);color:#229ED9;">' + svgIcon('telegram', 'ui-icon') + '</div>' +
                '<div><h3 style="margin:0 0 2px;font-size:1.02rem;">' + esc(t('contactPage.adminTgTitle')) + '</h3><span style="font-size:0.84rem;color:var(--text-muted);">' + esc(t('contactPage.adminTgDesc')) + '</span></div>' +
              '</div>' +
              '<span class="status-pill" style="flex-shrink:0;">' + esc(t('contactPage.adminTgHandle')) + '</span>' +
            '</div>' +
          '</a>' +
        '</div>' +
        '<div class="grid-3">' +
          channels.map(function (ch) {
            return '<a href="' + esc(ch.url) + '" target="_blank" rel="noreferrer" class="contact-card-item" style="text-decoration:none;">' +
              '<div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">' +
                  '<div style="width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:var(--bg-subtle);border:1px solid var(--border);color:' + ch.color + ';">' +
                    svgIcon(ch.icon, 'ui-icon') +
                  '</div>' +
                  '<span class="status-pill">' + esc(ch.handle) + '</span>' +
                '</div>' +
                '<h3 style="margin:0 0 4px;font-size:1.05rem;">' + esc(ch.title) + '</h3>' +
                '<p style="margin:0;font-size:0.82rem;line-height:1.55;color:var(--text-muted);">' + esc(ch.desc) + '</p>' +
              '</div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--border);font-size:0.8rem;font-weight:700;color:var(--accent);">' +
                '<span>' + esc(t('contactPage.openBtn')) + '</span>' +
                svgIcon('external', 'ui-icon-sm') +
              '</div>' +
            '</a>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  function renderFooter() {
    renderContactSection();
    var year = new Date().getFullYear();
    var footer = document.getElementById('appFooter');
    footer.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div>' +
            '<div class="brand-link" style="margin-bottom:12px;">' +
              '<svg class="brand-logo" width="30" height="30" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
                '<defs>' +
                  '<linearGradient id="szFootBg" x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#111d27"/><stop offset="100%" stop-color="#061b15"/></linearGradient>' +
                  '<linearGradient id="szFootZ" x1="25" y1="13" x2="39" y2="35" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient>' +
                '</defs>' +
                '<rect x="2" y="2" width="44" height="44" rx="12" fill="url(#szFootBg)"/>' +
                '<rect x="2.75" y="2.75" width="42.5" height="42.5" rx="11.25" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5"/>' +
                '<path d="M24.2 13H13.4L10.6 15.8L9.5 22.8L11.8 25.6H18.6L18 30.6H9.4L8.6 35H19.6L22.4 32.2L23.6 24.4L21.3 21.6H14.4L15 17.4H23.5L24.2 13Z" fill="#ffffff"/>' +
                '<path d="M26.8 13H39.6L38.9 17.2L30.2 30.6H38.2L37.4 35H24.2L24.9 30.8L33.6 17.4H26L26.8 13Z" fill="url(#szFootZ)"/>' +
              '</svg>' +
              '<span class="brand-text">SPORT<span class="accent">ZONE</span></span>' +
            '</div>' +
            '<p style="margin:0 0 10px;font-size:0.85rem;color:var(--text-muted);max-width:420px;line-height:1.6;">' + esc(t('footer.aboutDesc')) + '</p>' +
            '<p style="margin:0;font-size:0.75rem;color:var(--text-muted);">' + esc(t('footer.dataNote')) + '</p>' +
          '</div>' +
          '<div>' +
            '<h4>' + esc(t('footer.navigation')) + '</h4>' +
            '<ul class="footer-list">' +
              '<li><a href="#live">' + esc(t('nav.live')) + '</a></li>' +
              '<li><a href="#matches">' + esc(t('nav.matches')) + '</a></li>' +
              '<li><a href="#standings">' + esc(t('nav.standings')) + '</a></li>' +
              '<li><a href="#news">' + esc(t('nav.news')) + '</a></li>' +
              '<li><a href="#teams">' + esc(t('nav.teams')) + '</a></li>' +
              '<li><a href="#contact">' + esc(t('nav.contact')) + '</a></li>' +
              '<li><a href="#feedback">' + esc(t('nav.feedback')) + '</a></li>' +
            '</ul>' +
          '</div>' +
          '<div>' +
            '<h4>' + esc(t('footer.company')) + '</h4>' +
            '<ul class="footer-list">' +
              '<li><button type="button" class="footer-link-btn" data-info="about">' + esc(t('footer.aboutUs')) + '</button></li>' +
              '<li><a href="#contact" class="footer-link-btn">' + esc(t('footer.contact')) + '</a></li>' +
              '<li><button type="button" class="footer-link-btn" data-info="privacy">' + esc(t('footer.privacy')) + '</button></li>' +
              '<li><button type="button" class="footer-link-btn" data-info="terms">' + esc(t('footer.terms')) + '</button></li>' +
            '</ul>' +
            '<h4 style="margin-top:18px;">' + esc(t('footer.social')) + '</h4>' +
            '<div class="chip-list">' +
              '<a href="https://t.me/sportzone_futbol" target="_blank" rel="noreferrer" class="mini-pill">' + svgIcon('telegram', 'ui-icon-sm') + '<span>Telegram</span></a>' +
              '<a href="https://x.com/SportZone_X" target="_blank" rel="noreferrer" class="mini-pill">' + svgIcon('xBrand', 'ui-icon-sm') + '<span>X</span></a>' +
              '<a href="https://www.instagram.com/sportzone_ins/" target="_blank" rel="noreferrer" class="mini-pill">' + svgIcon('instagram', 'ui-icon-sm') + '<span>Instagram</span></a>' +
              (!isPwaStandalone() ? '<button type="button" class="mini-pill pwa-install-pill" id="footerPwaInstallBtn">' + svgIcon('download', 'ui-icon-sm accent') + '<span>' + esc(t('pwa.installBtn')) + '</span></button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>' + esc(t('footer.rights', { year: year })) + '</span>' +
          '<span class="accent" style="font-weight:700;">SPORTZONE • ' + esc(state.timeZone) + '</span>' +
        '</div>' +
      '</div>';

    footer.querySelectorAll('[data-info]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openInfoModal(btn.getAttribute('data-info'));
      });
    });
    var footerInstallBtn = document.getElementById('footerPwaInstallBtn');
    if (footerInstallBtn) {
      footerInstallBtn.addEventListener('click', triggerPwaInstall);
    }

    var existingFab = document.getElementById('floatingFeedbackBtn');
    if (existingFab) existingFab.remove();
    if (getRoute().name !== 'feedback') {
      var fab = document.createElement('a');
      fab.id = 'floatingFeedbackBtn';
      fab.href = '#feedback';
      fab.className = 'floating-feedback-btn';
      fab.innerHTML = svgIcon('message', 'ui-icon-sm accent') + '<span>' + esc(t('feedback.quickBtn')) + '</span>';
      document.body.appendChild(fab);
    }
  }

  // --- Shared UI Builders ---
  function renderMatchSkeletons(count) {
    var html = '<div class="grid-2">';
    for (var i = 0; i < (count || 6); i++) {
      html += '<div class="skeleton skeleton-card"></div>';
    }
    return html + '</div>';
  }

  function renderErrorBox(msg, retryId) {
    return '<div class="state-box error">' +
      '<div style="margin-bottom:8px;color:#f43f5e;">' + svgIcon('alert', 'ui-icon-xl') + '</div>' +
      '<strong>' + esc(t('common.errorTitle')) + '</strong>' +
      '<p style="font-size:0.85rem;color:var(--text-muted);margin:6px 0 14px;">' + esc(msg || t('common.dataUnavailable')) + '</p>' +
      (retryId ? '<button type="button" class="btn btn-primary btn-sm" id="' + retryId + '">' + svgIcon('refresh', 'ui-icon-sm') + ' ' + esc(t('common.retry')) + '</button>' : '') +
      '</div>';
  }

  function isPwaStandalone() {
    return Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function triggerPwaInstall() {
    if (state.deferredInstallPrompt) {
      var promptEv = state.deferredInstallPrompt;
      state.deferredInstallPrompt = null;
      promptEv.prompt();
      if (promptEv.userChoice) {
        promptEv.userChoice.then(function () {
          renderFooter();
          renderNavbar();
        }).catch(function () {});
      }
      return;
    }
    var ua = String(navigator.userAgent || '').toLowerCase();
    var isIos = /iphone|ipad|ipod/.test(ua);
    openGenericModal(
      '<div class="modal-body">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
          '<h3 style="margin:0;font-size:1.15rem;display:flex;align-items:center;gap:8px;">' + svgIcon('download', 'ui-icon accent') + esc(t('pwa.installBtn')) + '</h3>' +
          '<button type="button" class="close-btn" data-close-modal>' + svgIcon('close') + '</button>' +
        '</div>' +
        '<p style="font-size:0.92rem;line-height:1.65;color:var(--text-secondary);">' + esc(t(isIos ? 'pwa.installHintIos' : 'pwa.installHintBrowser')) + '</p>' +
        '<div style="margin-top:18px;text-align:right;"><button type="button" class="btn btn-primary btn-sm" data-close-modal>' + esc(t('common.close')) + '</button></div>' +
      '</div>'
    );
  }

  function hashVoteSeed(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getMatchVoteStats(matchId) {
    var id = String(matchId || '');
    var pick = state.matchVotes[id] || null;
    var seed = hashVoteSeed(id);
    var c1 = 28 + (seed % 58);
    var cX = 16 + ((seed >> 5) % 28);
    var c2 = 22 + ((seed >> 11) % 52);
    if (pick === '1') c1 += 1;
    else if (pick === 'X') cX += 1;
    else if (pick === '2') c2 += 1;
    var total = c1 + cX + c2;
    var p1 = Math.round((c1 / total) * 100);
    var pX = Math.round((cX / total) * 100);
    var p2 = Math.max(0, 100 - p1 - pX);
    return { pick: pick, c1: c1, cX: cX, c2: c2, p1: p1, pX: pX, p2: p2, total: total };
  }

  function setMatchVote(matchId, pick) {
    var id = String(matchId || '');
    if (!id || ['1', 'X', '2'].indexOf(pick) === -1) return;
    if (state.matchVotes[id] === pick) {
      delete state.matchVotes[id];
    } else {
      state.matchVotes[id] = pick;
    }
    writeJson(STORAGE.votes, state.matchVotes);
    scheduleCloudSync();
  }

  function buildMatchVoteBoxHtml(matchId, homeLabel, awayLabel, isHero) {
    var st = getMatchVoteStats(matchId);
    var voted = Boolean(st.pick);
    var opts = [
      { key: '1', label: '1', name: homeLabel, pct: st.p1 },
      { key: 'X', label: 'X', name: t('matchDetail.drawShort'), pct: st.pX },
      { key: '2', label: '2', name: awayLabel, pct: st.p2 }
    ];
    return '<div class="match-vote-box ' + (isHero ? 'hero-vote-box' : '') + (voted ? ' has-voted' : '') + '" data-vote-wrap="' + esc(matchId) + '">' +
      '<div class="match-vote-head">' +
        '<span>' + esc(t('matchDetail.whoWins')) + '</span>' +
        (voted ? '<span class="vote-total-chip">' + esc(st.total + ' ' + t('matchDetail.votesCount')) + '</span>' : '') +
      '</div>' +
      '<div class="match-vote-grid">' +
        opts.map(function (o) {
          var isMine = st.pick === o.key;
          return '<button type="button" class="match-vote-btn ' + (isMine ? 'voted' : '') + '" data-vote-match="' + esc(matchId) + '" data-vote-pick="' + o.key + '" data-vote-home="' + esc(homeLabel) + '" data-vote-away="' + esc(awayLabel) + '" data-vote-hero="' + (isHero ? '1' : '0') + '">' +
            (voted ? '<span class="match-vote-fill" style="width:' + o.pct + '%;"></span>' : '') +
            '<span class="match-vote-content">' +
              '<span class="match-vote-code">' + esc(o.label) + '</span>' +
              '<span class="match-vote-name">' + esc(o.name) + '</span>' +
              (voted ? '<strong class="match-vote-pct">' + o.pct + '%</strong>' : '') +
            '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function buildMatchCardHtml(m, showDate) {
    var isLive = m.status && m.status.isLive;
    var isSched = m.status && m.status.isScheduled;
    var subbed = state.subscribedMatches.indexOf(String(m.id)) !== -1;
    var statusText = translateStatus(m.status);
    var msUntil = new Date(m.date).getTime() - Date.now();
    var showCountdown = isSched && msUntil > 0 && msUntil < 86400000;

    var badgeHtml = isLive
      ? '<span class="status-pill live"><span class="live-dot"></span>' + esc(statusText) + '</span>'
      : (m.status && m.status.isCompleted)
      ? '<span class="status-pill">' + esc(statusText) + '</span>'
      : '<span class="status-pill">' + svgIcon('clock', 'ui-icon-sm') + esc(formatTime(m.date)) + '</span>';

    var footLeft = showDate
      ? esc(formatDateTime(m.date))
      : (m.venue && m.venue.name ? '<span class="inline-icon-wrap">' + svgIcon('pin', 'ui-icon-sm') + esc(m.venue.name) + '</span>' : esc(formatDate(m.date)));

    return '<a href="#match/' + esc(m.id) + '?league=' + encodeURIComponent(m.league.slug || 'eng.1') + '" class="match-card ' + (isLive ? 'is-live' : '') + '">' +
      '<div class="match-card-top">' +
        '<div class="match-league">' +
          (m.league.logo ? '<img src="' + esc(m.league.logo) + '" alt="" loading="lazy" />' : '') +
          '<span>' + esc(m.league.name) + '</span>' +
        '</div>' +
        '<div class="match-badges">' +
          badgeHtml +
          '<button type="button" class="bell-btn ' + (subbed ? 'active' : '') + '" data-sub-match="' + esc(m.id) + '" title="' + esc(t(subbed ? 'common.subscribedMatch' : 'common.subscribeMatch')) + '">' + svgIcon(subbed ? 'bell' : 'bellOff', 'ui-icon-sm') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="match-teams">' +
        '<div class="team-row">' +
          '<div class="team-info">' +
            buildTeamLogoImg(m.homeTeam.logo, 'team-logo') +
            '<span class="team-name ' + (m.homeTeam.winner ? 'winner' : '') + '">' + esc(m.homeTeam.name) + '</span>' +
          '</div>' +
          '<span class="team-score ' + (isLive ? 'live' : '') + '">' + (isSched ? '–' : esc(m.homeTeam.score !== null ? m.homeTeam.score : '-')) + '</span>' +
        '</div>' +
        '<div class="team-row">' +
          '<div class="team-info">' +
            buildTeamLogoImg(m.awayTeam.logo, 'team-logo') +
            '<span class="team-name ' + (m.awayTeam.winner ? 'winner' : '') + '">' + esc(m.awayTeam.name) + '</span>' +
          '</div>' +
          '<span class="team-score ' + (isLive ? 'live' : '') + '">' + (isSched ? '–' : esc(m.awayTeam.score !== null ? m.awayTeam.score : '-')) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="match-card-foot">' +
        '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + footLeft + '</span>' +
        (showCountdown ? '<span class="countdown-chip" data-countdown="' + esc(m.date) + '">--:--:--</span>' : '') +
      '</div>' +
    '</a>';
  }

  function wireVoteWrap(wrap) {
    if (!wrap) return;
    wrap.querySelectorAll('[data-vote-match]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var mid = btn.getAttribute('data-vote-match');
        var pick = btn.getAttribute('data-vote-pick');
        var hLbl = btn.getAttribute('data-vote-home') || '1';
        var aLbl = btn.getAttribute('data-vote-away') || '2';
        setMatchVote(mid, pick);
        document.querySelectorAll('[data-vote-wrap]').forEach(function (targetWrap) {
          if (targetWrap.getAttribute('data-vote-wrap') === mid) {
            var wrapHero = targetWrap.classList.contains('hero-vote-box');
            var tmp = document.createElement('div');
            tmp.innerHTML = buildMatchVoteBoxHtml(mid, hLbl, aLbl, wrapHero);
            var freshWrap = tmp.firstChild;
            targetWrap.parentNode.replaceChild(freshWrap, targetWrap);
            wireVoteWrap(freshWrap);
          }
        });
      });
    });
  }

  function wireMatchCardActions(container) {
    container.querySelectorAll('[data-sub-match]').forEach(function (btn) {
      if (btn.getAttribute('data-sub-wired')) return;
      btn.setAttribute('data-sub-wired', '1');
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = btn.getAttribute('data-sub-match');
        toggleMatchSub(id);
        var active = state.subscribedMatches.indexOf(id) !== -1;
        btn.classList.toggle('active', active);
        btn.innerHTML = svgIcon(active ? 'bell' : 'bellOff', 'ui-icon-sm');
      });
    });
    container.querySelectorAll('[data-vote-wrap]').forEach(wireVoteWrap);
    updateCountdowns();
  }

  function updateCountdowns() {
    var now = Date.now();
    document.querySelectorAll('[data-countdown]').forEach(function (el) {
      var target = new Date(el.getAttribute('data-countdown')).getTime();
      var diff = target - now;
      if (diff <= 0) {
        el.textContent = '00:00:00';
        return;
      }
      var s = Math.floor(diff / 1000);
      var h = Math.floor(s / 3600);
      var m = Math.floor((s % 3600) / 60);
      var sec = s % 60;
      el.textContent =
        String(h).padStart(2, '0') + ':' +
        String(m).padStart(2, '0') + ':' +
        String(sec).padStart(2, '0');
    });
  }

  function buildStandingsHtml(tables, leagueSlug, compact) {
    if (!tables || !tables.length) return '<div class="state-box">' + esc(t('common.dataUnavailable')) + '</div>';
    return tables.map(function (tbl) {
      var rows = compact ? tbl.rows.slice(0, 8) : tbl.rows;
      return '<div class="table-card">' +
        (tables.length > 1 ? '<div class="table-card-header">' + esc(tbl.name) + '</div>' : '') +
        '<div class="table-scroll"><table class="data-table"><thead><tr>' +
          '<th>' + esc(t('standings.pos')) + '</th>' +
          '<th>' + esc(t('standings.team')) + '</th>' +
          '<th class="col-center">' + esc(t('standings.played')) + '</th>' +
          (!compact
            ? '<th class="col-center hide-mobile-col">' + esc(t('standings.won')) + '</th>' +
              '<th class="col-center hide-mobile-col">' + esc(t('standings.drawn')) + '</th>' +
              '<th class="col-center hide-mobile-col">' + esc(t('standings.lost')) + '</th>' +
              '<th class="col-center hide-mobile-col">' + esc(t('standings.gf')) + '</th>' +
              '<th class="col-center hide-mobile-col">' + esc(t('standings.ga')) + '</th>'
            : '') +
          '<th class="col-center">' + esc(t('standings.gd')) + '</th>' +
          '<th class="col-center">' + esc(t('standings.points')) + '</th>' +
        '</tr></thead><tbody>' +
        rows.map(function (r) {
          var fav = isTeamFavorite(r.team.id);
          var gdClass = r.goalDifference > 0 ? 'gd-pos' : r.goalDifference < 0 ? 'gd-neg' : '';
          return '<tr>' +
            '<td class="col-pos">' + (r.note && r.note.color ? '<span class="zone-bar" style="background:' + esc(r.note.color) + ';" title="' + esc(r.note.description) + '"></span>' : '') + esc(r.position) + '</td>' +
            '<td><div class="standings-team-cell">' +
              '<button type="button" class="star-btn ' + (fav ? 'active' : '') + '" data-fav-team="' + esc(r.team.id) + '" data-team-name="' + esc(r.team.name) + '" data-team-logo="' + esc(r.team.logo || '') + '" data-league="' + esc(leagueSlug) + '">' + svgIcon(fav ? 'starFilled' : 'star', 'ui-icon-sm') + '</button>' +
              '<a href="#team/' + esc(r.team.id) + '?league=' + encodeURIComponent(leagueSlug) + '" style="display:flex;align-items:center;gap:8px;min-width:0;">' +
                buildTeamLogoImg(r.team.logo) +
                '<span style="font-weight:700;">' + esc(r.team.name) + '</span>' +
              '</a>' +
            '</div></td>' +
            '<td class="col-center">' + esc(r.played) + '</td>' +
            (!compact
              ? '<td class="col-center hide-mobile-col">' + esc(r.won) + '</td>' +
                '<td class="col-center hide-mobile-col">' + esc(r.drawn) + '</td>' +
                '<td class="col-center hide-mobile-col">' + esc(r.lost) + '</td>' +
                '<td class="col-center hide-mobile-col">' + esc(r.goalsFor) + '</td>' +
                '<td class="col-center hide-mobile-col">' + esc(r.goalsAgainst) + '</td>'
              : '') +
            '<td class="col-center ' + gdClass + '">' + esc(r.goalDifferenceDisplay || r.goalDifference) + '</td>' +
            '<td class="col-center pts-cell">' + esc(r.points) + '</td>' +
          '</tr>';
        }).join('') +
        '</tbody></table></div></div>';
    }).join('');
  }

  function wireFavoriteTeamButtons(container, onToggle) {
    container.querySelectorAll('[data-fav-team]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleFavoriteTeam({
          id: btn.getAttribute('data-fav-team'),
          name: btn.getAttribute('data-team-name'),
          logo: btn.getAttribute('data-team-logo'),
          leagueSlug: btn.getAttribute('data-league')
        });
        var active = isTeamFavorite(btn.getAttribute('data-fav-team'));
        btn.classList.toggle('active', active);
        btn.innerHTML = svgIcon(active ? 'starFilled' : 'star', 'ui-icon-sm');
        if (onToggle) onToggle();
      });
    });
  }

  function buildNewsCardHtml(a, idx) {
    return '<article class="news-card" data-article-idx="' + idx + '">' +
      '<div class="news-thumb">' +
        (a.image ? '<img src="' + esc(a.image) + '" alt="" loading="lazy" />' : '<div style="height:100%;display:flex;align-items:center;justify-content:center;color:var(--text-muted);">' + svgIcon('ball', 'ui-icon-xl') + '</div>') +
        '<span class="news-cat-badge">' + esc(t('news.categories.' + a.category)) + '</span>' +
      '</div>' +
      '<div class="news-body">' +
        '<div>' +
          '<h3 class="news-title">' + esc(decodeHtmlEntities(a.headline)) + '</h3>' +
          (a.description ? '<p class="news-desc">' + esc(decodeHtmlEntities(a.description)) + '</p>' : '') +
        '</div>' +
        '<div class="news-foot">' +
          '<span class="inline-icon-wrap">' + svgIcon('calendar', 'ui-icon-sm') + esc(formatDateTime(a.published)) + '</span>' +
          '<span class="accent inline-icon-wrap" style="font-weight:700;">' + esc(t('common.readMore')) + svgIcon('arrowRight', 'ui-icon-sm') + '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  // --- Modals ---
  function openGenericModal(html) {
    var backdrop = document.getElementById('genericModal');
    var card = document.getElementById('genericModalCard');
    card.innerHTML = html;
    backdrop.classList.remove('hidden');
    var closeBtn = card.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.addEventListener('click', closeGenericModal);
  }

  function closeGenericModal() {
    document.getElementById('genericModal').classList.add('hidden');
  }

  var CLIENT_CLUB_WEBSITES = [
    ['Real Madrid', 'https://www.realmadrid.com', ['real madrid', 'real madrid', 'madridning']],
    ['Barcelona', 'https://www.fcbarcelona.com', ['barcelona', 'barselona', 'barca']],
    ['Manchester City', 'https://www.mancity.com', ['manchester city', 'man city', 'man siti', 'siti']],
    ['Manchester United', 'https://www.manutd.com', ['manchester united', 'man united', 'manchester yunayted', 'myu']],
    ['Arsenal', 'https://www.arsenal.com', ['arsenal']],
    ['Liverpool', 'https://www.liverpoolfc.com', ['liverpool', 'liverpul']],
    ['Chelsea', 'https://www.chelseafc.com', ['chelsea', 'chelsi']],
    ['Tottenham Hotspur', 'https://www.tottenhamhotspur.com', ['tottenham', 'totenhem']],
    ['Newcastle United', 'https://www.newcastleunited.com', ['newcastle', 'nyukasl']],
    ['Aston Villa', 'https://www.avfc.co.uk', ['aston villa']],
    ['Atletico Madrid', 'https://www.atleticodemadrid.com', ['atletico', 'atletiko']],
    ['Bayern Munich', 'https://fcbayern.com', ['bayern', 'bavariya']],
    ['Borussia Dortmund', 'https://www.bvb.de', ['dortmund', 'borussia']],
    ['Bayer Leverkusen', 'https://www.bayer04.de', ['leverkusen', 'leverkuzen']],
    ['Inter Milan', 'https://www.inter.it', ['inter milan', 'internazionale']],
    ['AC Milan', 'https://www.acmilan.com', ['ac milan', 'milan']],
    ['Juventus', 'https://www.juventus.com', ['juventus', 'yuventus']],
    ['AS Roma', 'https://www.asroma.com', ['as roma', 'roma']],
    ['Lazio', 'https://www.sslazio.it', ['lazio', 'latsio']],
    ['Napoli', 'https://sscnapoli.it', ['napoli']],
    ['Paris Saint-Germain', 'https://www.psg.fr', ['paris saint-germain', 'psg', 'psj']],
    ['Celta Vigo', 'https://rccelta.es', ['celta vigo', 'selta vigo']],
    ['Espanyol', 'https://www.rcdespanyol.com', ['espanyol']],
    ['Villarreal', 'https://villarrealcf.es', ['villarreal']],
    ['Benfica', 'https://www.slbenfica.pt', ['benfica', 'benfika']],
    ['Al Nassr', 'https://alnassr.sa', ['al nassr', 'al-nasr']],
    ['Inter Miami', 'https://www.intermiamicf.com', ['inter miami']]
  ];

  function getClientClubWebsiteByName(name) {
    var low = String(name || '').toLowerCase();
    for (var i = 0; i < CLIENT_CLUB_WEBSITES.length; i++) {
      var entry = CLIENT_CLUB_WEBSITES[i];
      if (low.indexOf(entry[0].toLowerCase()) !== -1) return entry[1];
      for (var j = 0; j < entry[2].length; j++) {
        if (low.indexOf(entry[2][j]) !== -1) return entry[1];
      }
    }
    return '';
  }

  function extractClientArticleClubs(art) {
    var cats = Array.isArray(art && art.categories) ? art.categories : [];
    var seen = {};
    var out = [];
    cats.forEach(function (c) {
      if (!c || c.type !== 'team' || !c.description) return;
      var name = String(c.description).trim();
      var k = name.toLowerCase();
      if (!name || seen[k]) return;
      seen[k] = true;
      var site = getClientClubWebsiteByName(name);
      if (site) out.push({ id: String(c.teamId || ''), name: name, website: site });
    });
    if (!out.length) {
      var txt = ((art && art.headline) || '') + ' ' + ((art && art.description) || '');
      var low = txt.toLowerCase();
      for (var i = 0; i < CLIENT_CLUB_WEBSITES.length; i++) {
        var entry = CLIENT_CLUB_WEBSITES[i];
        var matched = entry[2].some(function (kw) { return low.indexOf(kw) !== -1; });
        if (matched) {
          out.push({ id: '', name: entry[0], website: entry[1] });
          if (out.length >= 3) break;
        }
      }
    }
    return out.slice(0, 3);
  }

  function openArticleModal(article) {
    var clubLinks = Array.isArray(article.clubs) ? article.clubs.filter(function (c) { return c && c.website; }) : [];
    if (!clubLinks.length) {
      clubLinks = extractClientArticleClubs(article);
    }
    var primaryClub = clubLinks[0] || null;
    var clubPillsHtml = clubLinks.length
      ? '<div class="chip-list" style="margin-top:14px;">' +
          clubLinks.map(function (c) {
            return '<a href="' + esc(c.website) + '" target="_blank" rel="noreferrer" class="mini-pill">' +
              svgIcon('globe', 'ui-icon-sm accent') + '<span>' + esc(c.name) + '</span>' + svgIcon('external', 'ui-icon-sm muted') +
            '</a>';
          }).join('') +
        '</div>'
      : '';

    var actionBtnHtml = primaryClub
      ? '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          (article.url ? '<a href="' + esc(article.url) + '" target="_blank" rel="noreferrer" class="btn btn-outline btn-sm">' + esc(t('common.openSource')) + ' ' + svgIcon('external', 'ui-icon-sm') + '</a>' : '') +
          '<a href="' + esc(primaryClub.website) + '" target="_blank" rel="noreferrer" class="btn btn-primary btn-sm">' + esc(primaryClub.name + ' — ' + t('common.officialWebsite')) + ' ' + svgIcon('external', 'ui-icon-sm') + '</a>' +
        '</div>'
      : (article.url ? '<a href="' + esc(article.url) + '" target="_blank" rel="noreferrer" class="btn btn-primary btn-sm">' + esc(t('common.openSource')) + ' ' + svgIcon('external', 'ui-icon-sm') + '</a>' : '');

    openGenericModal(
      (article.image ? '<div style="position:relative;height:240px;background:#0f172a;"><img src="' + esc(article.image) + '" alt="" style="width:100%;height:100%;object-fit:cover;" /><button type="button" class="close-btn" data-close-modal style="position:absolute;top:12px;right:12px;background:rgba(0,0,0,0.65);color:#fff;">' + svgIcon('close') + '</button></div>' : '') +
      '<div class="modal-body">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-muted);margin-bottom:10px;">' +
          '<span class="status-pill live">' + esc(t('news.categories.' + article.category)) + '</span>' +
          '<span>' + esc(formatDateTime(article.published)) + '</span>' +
        '</div>' +
        '<h2 style="margin:0 0 10px;font-size:1.35rem;line-height:1.3;">' + esc(decodeHtmlEntities(article.headline)) + '</h2>' +
        (article.byline ? '<p style="font-size:12px;color:var(--text-muted);margin:0 0 14px;">' + esc(article.byline + ' • ' + article.source) + '</p>' : '') +
        '<p style="font-size:0.95rem;line-height:1.65;color:var(--text-secondary);">' + esc(decodeHtmlEntities(article.description)) + '</p>' +
        clubPillsHtml +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:20px;padding-top:14px;border-top:1px solid var(--border);">' +
          '<button type="button" class="btn btn-outline btn-sm" data-close-modal>' + esc(t('common.close')) + '</button>' +
          actionBtnHtml +
        '</div>' +
      '</div>'
    );
  }

  function openInfoModal(type) {
    var map = {
      about: { title: t('modals.aboutTitle'), body: t('modals.aboutBody') },
      contact: { title: t('modals.contactTitle'), body: t('modals.contactBody') },
      privacy: { title: t('modals.privacyTitle'), body: t('modals.privacyBody') },
      terms: { title: t('modals.termsTitle'), body: t('modals.termsBody') }
    };
    var info = map[type];
    if (!info) return;
    openGenericModal(
      '<div class="modal-body">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
          '<h3 style="margin:0;font-size:1.15rem;">' + esc(info.title) + '</h3>' +
          '<button type="button" class="close-btn" data-close-modal>' + svgIcon('close') + '</button>' +
        '</div>' +
        '<p style="font-size:0.92rem;line-height:1.65;color:var(--text-secondary);">' + esc(info.body) + '</p>' +
        '<div style="margin-top:18px;text-align:right;"><button type="button" class="btn btn-primary btn-sm" data-close-modal>' + esc(t('common.close')) + '</button></div>' +
      '</div>'
    );
  }

  function openPlayerModal(player, teamName) {
    openGenericModal(
      '<div class="modal-body">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:14px;">' +
          '<div style="display:flex;align-items:center;gap:14px;min-width:0;">' +
            buildPlayerAvatarHtml(player, true) +
            '<div style="min-width:0;">' +
              '<span class="accent" style="font-size:12px;font-weight:800;">#' + esc(player.jersey || '–') + ' • ' + esc(player.position && player.position.name) + '</span>' +
              '<h3 style="margin:4px 0 2px;font-size:1.3rem;">' + esc(player.name) + '</h3>' +
              '<span style="font-size:12px;color:var(--text-muted);">' + esc(teamName) + (player.citizenship ? ' • ' + esc(player.citizenship) : '') + '</span>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="close-btn" data-close-modal>' + svgIcon('close') + '</button>' +
        '</div>' +
        '<div id="playerStatsSlot" style="padding:20px;text-align:center;"><span class="spinner"></span></div>' +
      '</div>'
    );

    apiGet('/players/' + encodeURIComponent(player.id)).then(function (res) {
      var slot = document.getElementById('playerStatsSlot');
      if (!slot) return;
      var splits = res.player && res.player.seasonStats ? res.player.seasonStats : [];
      if (!splits.length) {
        slot.innerHTML = '<p style="font-size:0.88rem;color:var(--text-muted);text-align:left;">' + esc(t('teams.noPlayerStats')) + '</p>';
        return;
      }
      var statKeys = [
        ['starts', t('teams.starts')],
        ['totalGoals', t('teams.goals')],
        ['goalAssists', t('teams.assists')],
        ['totalShots', t('teams.shots')],
        ['saves', t('teams.saves')],
        ['cleanSheet', t('teams.cleanSheets')]
      ];
      slot.style.textAlign = 'left';
      slot.style.padding = '0';
      slot.innerHTML = '<h4 class="search-section-title">' + esc(t('teams.playerStats')) + '</h4>' +
        splits.map(function (sp) {
          return '<div class="card" style="padding:14px;margin-bottom:10px;background:var(--bg-subtle);">' +
            '<div class="accent" style="font-size:12px;font-weight:800;margin-bottom:10px;">' + esc(sp.displayName) + '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
            statKeys.map(function (pair) {
              var st = sp.stats[pair[0]];
              if (!st) return '';
              return '<div style="padding:8px;border-radius:8px;background:var(--bg-card);border:1px solid var(--border);">' +
                '<div style="font-size:10px;color:var(--text-muted);">' + esc(pair[1]) + '</div>' +
                '<div style="font-size:1.05rem;font-weight:800;">' + esc(st.value) + '</div></div>';
            }).join('') +
            '</div></div>';
        }).join('');
    }).catch(function () {
      var slot = document.getElementById('playerStatsSlot');
      if (slot) slot.innerHTML = '<p style="font-size:0.88rem;color:var(--text-muted);">' + esc(t('teams.noPlayerStats')) + '</p>';
    });
  }

  // --- Pages ---
  function clearPoll() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
  }

  function renderHomePage() {
    var main = document.getElementById('appMain');
    main.innerHTML =
      '<section class="hero">' +
        '<div class="hero-bg"></div><div class="hero-overlay"></div><div class="hero-glow"></div>' +
        '<div class="container hero-content">' +
          '<div class="hero-badge"><span class="live-dot"></span><span>' + esc(t('hero.badge')) + '</span></div>' +
          '<h1 class="hero-title">' + esc(t('hero.title')) + '</h1>' +
          '<p class="hero-subtitle">' + esc(t('hero.subtitle')) + '</p>' +
          '<div class="hero-cta">' +
            '<a href="#live" class="btn btn-primary">' + svgIcon('zap') + ' ' + esc(t('hero.viewLive')) + ' <span id="heroLivePill" class="pill-count hidden">0</span></a>' +
            '<a href="#standings" class="btn btn-hero-secondary">' + svgIcon('trophy') + ' ' + esc(t('hero.viewStandings')) + '</a>' +
          '</div>' +
          '<div class="hero-live-status" id="heroLiveText"></div>' +
        '</div>' +
      '</section>' +
      '<div class="container page-wrap">' +
        '<div class="league-strip" id="homeLeagueStrip"></div>' +
        '<section class="section-block">' +
          '<div class="section-head">' +
            '<h2 class="section-title"><span class="live-dot"></span>' + esc(t('home.liveAndFeatured')) + '</h2>' +
            '<div class="toolbar-meta">' +
              '<span id="homeMatchesUpdated" class="muted"></span>' +
              '<button type="button" class="btn btn-outline btn-sm" id="homeRefreshBtn" aria-label="Refresh">' + svgIcon('refresh', 'ui-icon-sm') + '</button>' +
              '<a href="#live" class="link-more">' + esc(t('common.viewAll')) + svgIcon('arrowRight', 'ui-icon-sm arrow-right-icon') + '</a>' +
            '</div>' +
          '</div>' +
          '<div id="homeMatchesSlot">' + renderMatchSkeletons(6) + '</div>' +
        '</section>' +
        '<section class="section-block grid-2" id="homeUserPanels"></section>' +
        '<section class="section-block">' +
          '<div class="section-head">' +
            '<h2 class="section-title">' + svgIcon('trophy', 'ui-icon-lg accent') + ' ' + esc(t('home.topStandings')) + '</h2>' +
            '<a href="#standings?league=' + encodeURIComponent(state.homeStandingsLeague) + '" class="link-more">' + esc(t('common.viewAll')) + svgIcon('arrowRight', 'ui-icon-sm arrow-right-icon') + '</a>' +
          '</div>' +
          '<div class="league-strip" id="homeStandingsTabs" style="margin-top:0;margin-bottom:14px;"></div>' +
          '<div id="homeStandingsSlot"><div class="skeleton" style="height:300px;"></div></div>' +
        '</section>' +
        '<section class="section-block">' +
          '<div class="section-head">' +
            '<h2 class="section-title">' + svgIcon('news', 'ui-icon-lg accent') + ' ' + esc(t('home.latestNews')) + '</h2>' +
            '<a href="#news" class="link-more">' + esc(t('common.viewAll')) + svgIcon('arrowRight', 'ui-icon-sm arrow-right-icon') + '</a>' +
          '</div>' +
          '<div id="homeNewsSlot"><div class="grid-3"><div class="skeleton" style="height:280px;"></div><div class="skeleton" style="height:280px;"></div><div class="skeleton" style="height:280px;"></div></div></div>' +
        '</section>' +
      '</div>';

    renderHomeLeagueStrip();
    renderHomeUserPanels();
    loadHomeMatches();
    loadHomeStandings();
    loadHomeNews();

    document.getElementById('homeRefreshBtn').addEventListener('click', loadHomeMatches);
    state.pollTimer = setInterval(function () {
      if (document.visibilityState === 'visible') loadHomeMatches();
    }, 30000);
  }

  function renderHomeLeagueStrip() {
    var strip = document.getElementById('homeLeagueStrip');
    if (!strip) return;
    strip.innerHTML = state.leagues.map(function (l) {
      var fav = isLeagueFavorite(l.slug);
      return '<div class="league-chip">' +
        '<a href="#standings?league=' + encodeURIComponent(l.slug) + '" style="display:flex;align-items:center;gap:6px;">' +
          '<img src="' + esc(l.logo) + '" alt="" /><span>' + esc(l.name) + '</span>' +
        '</a>' +
        '<button type="button" class="star-btn ' + (fav ? 'active' : '') + '" data-fav-league="' + esc(l.slug) + '">' + svgIcon(fav ? 'starFilled' : 'star', 'ui-icon-sm') + '</button>' +
      '</div>';
    }).join('');
    strip.querySelectorAll('[data-fav-league]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleFavoriteLeague(btn.getAttribute('data-fav-league'));
        renderHomeLeagueStrip();
        renderHomeUserPanels();
      });
    });

    var tabs = document.getElementById('homeStandingsTabs');
    if (tabs) {
      var topSlugs = ['eng.1', 'esp.1', 'ita.1', 'ger.1', 'fra.1', 'uefa.champions', 'ksa.1', 'usa.1'];
      tabs.innerHTML = topSlugs.map(function (slug) {
        var lg = state.leagues.find(function (l) { return l.slug === slug; });
        var active = state.homeStandingsLeague === slug;
        return '<button type="button" class="league-chip ' + (active ? 'active' : '') + '" data-home-st="' + slug + '">' +
          (lg && lg.logo ? '<img src="' + esc(lg.logo) + '" alt="" />' : '') +
          '<span>' + esc(lg ? lg.name : slug) + '</span></button>';
      }).join('');
      tabs.querySelectorAll('[data-home-st]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.homeStandingsLeague = btn.getAttribute('data-home-st');
          renderHomeLeagueStrip();
          loadHomeStandings();
        });
      });
    }
  }

  function renderHomeUserPanels() {
    var container = document.getElementById('homeUserPanels');
    if (!container) return;
    var favsEmpty = !state.favorites.teams.length && !state.favorites.leagues.length;
    var favHtml = favsEmpty
      ? '<p style="font-size:0.85rem;color:var(--text-muted);margin:0;">' + esc(t('home.emptyFavorites')) + '</p>'
      : '<div class="chip-list">' +
          state.favorites.teams.map(function (tm) {
            return '<a href="#team/' + esc(tm.id) + '?league=' + encodeURIComponent(tm.leagueSlug || 'eng.1') + '" class="mini-pill">' +
              (tm.logo ? '<img src="' + esc(tm.logo) + '" alt="" />' : '') + esc(tm.name) + '</a>';
          }).join('') +
          state.favorites.leagues.map(function (slug) {
            var lg = state.leagues.find(function (l) { return l.slug === slug; });
            return lg ? '<a href="#standings?league=' + esc(slug) + '" class="mini-pill"><img src="' + esc(lg.logo) + '" alt="" />' + esc(lg.name) + '</a>' : '';
          }).join('') +
        '</div>';

    var recentHtml = !state.recentMatches.length
      ? '<p style="font-size:0.85rem;color:var(--text-muted);margin:0;">' + esc(t('common.noMatches')) + '</p>'
      : state.recentMatches.slice(0, 4).map(function (rm) {
          var score = rm.homeTeam.score !== null && rm.homeTeam.score !== undefined
            ? rm.homeTeam.score + ' - ' + rm.awayTeam.score
            : formatTime(rm.date);
          return '<a href="#match/' + esc(rm.id) + '?league=' + encodeURIComponent((rm.league && rm.league.slug) || 'eng.1') + '" class="search-item">' +
            '<span>' + esc(rm.homeTeam.shortName) + ' vs ' + esc(rm.awayTeam.shortName) + '</span>' +
            '<span class="accent">' + esc(score) + '</span></a>';
        }).join('');

    container.innerHTML =
      '<div class="card"><h3 class="card-title">' + svgIcon('starFilled', 'accent') + ' ' + esc(t('home.favoriteTeams')) + '</h3>' + favHtml + '</div>' +
      '<div class="card"><h3 class="card-title">' + svgIcon('clock', 'accent') + ' ' + esc(t('home.recentMatches')) + '</h3>' + recentHtml + '</div>';
  }

  function loadHomeMatches() {
    var slot = document.getElementById('homeMatchesSlot');
    if (!slot) return;
    var todayYmd = getYmdInZone(new Date(), state.timeZone);
    apiGet('/matches', { league: 'all', range: 'today', tz: state.timeZone })
      .then(function (res) {
        if (getRoute().name !== 'home') return;
        var list = (res && res.matches) || [];
        checkScoreNotifications(list);
        if (list.length >= 4) {
          return { matches: list, updatedAt: res.updatedAt, usedUpcoming: false };
        }
        return apiGet('/matches', { league: 'all', range: 'upcoming', tz: state.timeZone })
          .then(function (upRes) {
            var upList = (upRes && upRes.matches) || [];
            var nowMs = Date.now();
            var filteredUp = upList.filter(function (m) {
              var mMs = new Date(m.date).getTime();
              var diffDays = (mMs - nowMs) / (24 * 3600 * 1000);
              return diffDays >= -0.5 && diffDays <= 8;
            });
            var seen = {};
            var merged = [];
            list.concat(filteredUp).forEach(function (m) {
              if (!seen[m.id]) {
                seen[m.id] = true;
                merged.push(m);
              }
            });
            return {
              matches: merged,
              updatedAt: (upRes && upRes.updatedAt) || (res && res.updatedAt),
              usedUpcoming: merged.some(function (m) { return getYmdInZone(new Date(m.date), state.timeZone) !== todayYmd; })
            };
          })
          .catch(function () {
            return { matches: list, updatedAt: res && res.updatedAt, usedUpcoming: false };
          });
      })
      .then(function (payload) {
        if (!payload || getRoute().name !== 'home') return;
        var list = payload.matches || [];
        var live = list.filter(function (m) { return m.status && m.status.isLive; });
        var nonLive = list.filter(function (m) { return !m.status || !m.status.isLive; });
        var todayGames = nonLive.filter(function (m) { return getYmdInZone(new Date(m.date), state.timeZone) === todayYmd; });
        var laterGames = nonLive.filter(function (m) { return getYmdInZone(new Date(m.date), state.timeZone) !== todayYmd; });
        var intlLater = laterGames.filter(function (m) { return m.league && INTL_SLUG_SET[m.league.slug]; });
        var clubLater = laterGames.filter(function (m) { return !m.league || !INTL_SLUG_SET[m.league.slug]; });
        var combined = live.concat(todayGames).concat(intlLater.slice(0, 2)).concat(clubLater);
        var seenFeat = {};
        var featured = [];
        for (var fi = 0; fi < combined.length && featured.length < 8; fi++) {
          var fm = combined[fi];
          if (!seenFeat[fm.id]) {
            seenFeat[fm.id] = true;
            featured.push(fm);
          }
        }

        var pill = document.getElementById('heroLivePill');
        var liveTxt = document.getElementById('heroLiveText');
        if (pill) {
          pill.textContent = String(live.length);
          pill.classList.toggle('hidden', live.length === 0);
        }
        if (liveTxt) {
          liveTxt.textContent = live.length > 0 ? t('hero.liveNowCount', { count: live.length }) : t('hero.noLiveBanner');
        }
        var upd = document.getElementById('homeMatchesUpdated');
        if (upd && payload.updatedAt) upd.textContent = t('common.lastUpdated') + ': ' + formatTime(payload.updatedAt);

        slot.innerHTML = featured.length
          ? '<div class="grid-2">' + featured.map(function (m) { return buildMatchCardHtml(m, Boolean(payload.usedUpcoming)); }).join('') + '</div>'
          : '<div class="state-box">' + esc(t('common.noMatches')) + '</div>';
        wireMatchCardActions(slot);
      })
      .catch(function (err) {
        if (!document.getElementById('homeMatchesSlot')) return;
        slot.innerHTML = renderErrorBox(err.message, 'retryHomeMatches');
        var r = document.getElementById('retryHomeMatches');
        if (r) r.addEventListener('click', loadHomeMatches);
      });
  }

  function loadHomeStandings() {
    var slot = document.getElementById('homeStandingsSlot');
    if (!slot) return;
    slot.innerHTML = '<div class="skeleton" style="height:300px;"></div>';
    apiGet('/standings', { league: state.homeStandingsLeague })
      .then(function (res) {
        if (getRoute().name !== 'home') return;
        slot.innerHTML = buildStandingsHtml(res.tables, state.homeStandingsLeague, true);
        wireFavoriteTeamButtons(slot, renderHomeUserPanels);
      })
      .catch(function (err) {
        if (slot) slot.innerHTML = renderErrorBox(err.message);
      });
  }

  function loadHomeNews() {
    var slot = document.getElementById('homeNewsSlot');
    if (!slot) return;
    var reqLang = state.lang;
    apiGet('/news', { lang: reqLang, limit: 6 })
      .then(function (res) {
        return ensureNewsTranslated(res, reqLang);
      })
      .then(function (res) {
        if (getRoute().name !== 'home' || state.lang !== reqLang) return;
        var items = (res.articles || []).slice(0, 6);
        slot.innerHTML = items.length
          ? '<div class="grid-3">' + items.map(buildNewsCardHtml).join('') + '</div>'
          : '<div class="state-box">' + esc(t('common.noNews')) + '</div>';
        slot.querySelectorAll('[data-article-idx]').forEach(function (card) {
          card.addEventListener('click', function () {
            openArticleModal(items[Number(card.getAttribute('data-article-idx'))]);
          });
        });
      })
      .catch(function () {
        if (slot && state.lang === reqLang) slot.innerHTML = '<div class="state-box">' + esc(t('common.noNews')) + '</div>';
      });
  }

  var activeDatePickerDocHandler = null;

  function mountCustomDatePicker(hostEl, opts) {
    if (!hostEl) return;
    var allowClear = Boolean(opts && opts.allowClear);
    var curVal = (opts && opts.value) || '';
    var todayYmd = getYmdInZone(new Date(), state.timeZone);
    var monthsMap = {
      uz: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
      ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    };
    var monthsShort = {
      uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
      ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
      en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    };
    var weekdaysMap = {
      uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
      ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
      en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
    };

    function shiftYmdLocal(ymd, delta) {
      var p = (ymd || todayYmd).split('-').map(Number);
      var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2] + delta));
      return dt.toISOString().slice(0, 10);
    }

    function fmtPill(ymd) {
      if (!ymd) return t('matchesPage.pickDate');
      var p = ymd.split('-').map(Number);
      var mArr = monthsShort[state.lang] || monthsShort.uz;
      return p[2] + ' ' + (mArr[p[1] - 1] || '') + ' ' + p[0];
    }

    var refParts = (curVal || todayYmd).split('-').map(Number);
    var viewYear = refParts[0];
    var viewMonth = refParts[1] - 1;
    var isOpen = false;

    function selectDate(ymd) {
      curVal = ymd;
      isOpen = false;
      renderPicker();
      if (opts && typeof opts.onChange === 'function') opts.onChange(ymd);
    }

    function onDocClick(ev) {
      if (!hostEl.contains(ev.target) && isOpen) {
        isOpen = false;
        renderPicker();
      }
    }

    function renderPicker() {
      var mNames = monthsMap[state.lang] || monthsMap.uz;
      var wNames = weekdaysMap[state.lang] || weekdaysMap.uz;
      var firstOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
      var startDow = (firstOfMonth.getUTCDay() + 6) % 7;
      var startGrid = new Date(Date.UTC(viewYear, viewMonth, 1 - startDow));
      var dayButtons = '';
      for (var i = 0; i < 42; i++) {
        var dObj = new Date(startGrid.getTime() + i * 86400000);
        var ymd = dObj.toISOString().slice(0, 10);
        var outCls = dObj.getUTCMonth() !== viewMonth ? ' is-out' : '';
        var todayCls = ymd === todayYmd ? ' is-today' : '';
        var selCls = curVal && ymd === curVal ? ' is-selected' : '';
        dayButtons += '<button type="button" class="sz-dp-day' + outCls + todayCls + selCls + '" data-dp-day="' + ymd + '">' + dObj.getUTCDate() + '</button>';
      }

      var todayLbl = t('common.today');
      var clearLbl = state.lang === 'ru' ? 'Сбросить' : state.lang === 'en' ? 'Clear' : 'Tozalash';

      hostEl.innerHTML =
        '<div class="sz-datepicker">' +
          '<div class="sz-dp-pill' + (isOpen ? ' is-open' : '') + '">' +
            '<button type="button" class="sz-dp-step" data-dp-step="-1" aria-label="Previous day">&#8249;</button>' +
            '<button type="button" class="sz-dp-trigger" data-dp-toggle>' +
              svgIcon('calendar', 'ui-icon-sm accent') +
              '<span>' + esc(fmtPill(curVal)) + '</span>' +
              svgIcon('chevronDown', 'caret-svg') +
            '</button>' +
            '<button type="button" class="sz-dp-step" data-dp-step="1" aria-label="Next day">&#8250;</button>' +
          '</div>' +
          (isOpen
            ? '<div class="sz-dp-popover">' +
                '<div class="sz-dp-head">' +
                  '<button type="button" class="sz-dp-nav-btn" data-dp-m="-1">&#8249;</button>' +
                  '<span class="sz-dp-month-title">' + esc(mNames[viewMonth] + ' ' + viewYear) + '</span>' +
                  '<button type="button" class="sz-dp-nav-btn" data-dp-m="1">&#8250;</button>' +
                '</div>' +
                '<div class="sz-dp-weekdays">' + wNames.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>' +
                '<div class="sz-dp-days">' + dayButtons + '</div>' +
                '<div class="sz-dp-foot">' +
                  '<button type="button" class="sz-dp-foot-btn primary" data-dp-today>' + esc(todayLbl) + '</button>' +
                  (allowClear ? '<button type="button" class="sz-dp-foot-btn" data-dp-clear>' + esc(clearLbl) + '</button>' : '') +
                '</div>' +
              '</div>'
            : '') +
        '</div>';

      hostEl.querySelectorAll('[data-dp-step]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var base = curVal || todayYmd;
          var next = shiftYmdLocal(base, Number(b.getAttribute('data-dp-step')));
          var pts = next.split('-').map(Number);
          viewYear = pts[0]; viewMonth = pts[1] - 1;
          selectDate(next);
        });
      });
      var trig = hostEl.querySelector('[data-dp-toggle]');
      if (trig) {
        trig.addEventListener('click', function (e) {
          e.stopPropagation();
          isOpen = !isOpen;
          renderPicker();
        });
      }
      hostEl.querySelectorAll('[data-dp-m]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          viewMonth += Number(b.getAttribute('data-dp-m'));
          if (viewMonth < 0) { viewMonth = 11; viewYear--; }
          else if (viewMonth > 11) { viewMonth = 0; viewYear++; }
          renderPicker();
        });
      });
      hostEl.querySelectorAll('[data-dp-day]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          selectDate(b.getAttribute('data-dp-day'));
        });
      });
      var tBtn = hostEl.querySelector('[data-dp-today]');
      if (tBtn) {
        tBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          var pts = todayYmd.split('-').map(Number);
          viewYear = pts[0]; viewMonth = pts[1] - 1;
          selectDate(todayYmd);
        });
      }
      var cBtn = hostEl.querySelector('[data-dp-clear]');
      if (cBtn) {
        cBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          selectDate('');
        });
      }
    }

    if (activeDatePickerDocHandler) {
      document.removeEventListener('click', activeDatePickerDocHandler);
    }
    activeDatePickerDocHandler = onDocClick;
    document.addEventListener('click', onDocClick);
    renderPicker();
  }

  // --- Live Scores Page ---
  function renderLivePage() {
    if (!state.liveFilter.date) state.liveFilter.date = getYmdInZone(new Date(), state.timeZone);
    var main = document.getElementById('appMain');
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div class="section-head">' +
          '<div>' +
            '<h1 class="page-title"><span class="live-dot"></span><span>' + esc(t('nav.live')) + '</span><span id="liveCountBadge" class="status-pill live hidden"></span></h1>' +
            '<p class="page-subtitle">' + esc(t('matchesPage.subtitle', { tz: state.timeZone })) + '</p>' +
          '</div>' +
          '<div class="toolbar-meta">' +
            '<span id="liveUpdatedAt" class="muted"></span>' +
            '<button type="button" class="btn btn-sm ' + (state.liveFilter.autoRefresh ? 'btn-primary' : 'btn-outline') + '" id="liveAutoBtn">' + svgIcon('radio', 'ui-icon-sm') + ' ' + esc(t('common.autoRefresh')) + '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="liveRefreshBtn">' + svgIcon('refresh', 'ui-icon-sm') + ' ' + esc(t('common.refresh')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="filter-panel"><div class="filter-row">' +
          '<div class="tab-group" id="liveStatusTabs">' +
            ['all', 'live', 'scheduled', 'finished'].map(function (st) {
              var lbl = st === 'all' ? t('common.all') : t('matchesPage.' + st + 'Only');
              return '<button type="button" class="tab-btn ' + (state.liveFilter.status === st ? 'active' : '') + '" data-live-st="' + st + '">' + esc(lbl) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="toolbar-meta">' +
            '<div id="liveDatePickerHost"></div>' +
            '<select id="liveLeagueSelect" class="select-control">' +
              '<option value="all">' + esc(t('common.allLeagues')) + '</option>' +
              '<optgroup label="' + esc(t('nav.leagues')) + '">' +
                state.leagues.map(function (l) {
                  return '<option value="' + esc(l.slug) + '" ' + (state.liveFilter.league === l.slug ? 'selected' : '') + '>' + esc(l.name) + '</option>';
                }).join('') +
              '</optgroup>' +
              '<optgroup label="' + esc(t('nav.nationalTeams')) + '">' +
                INTERNATIONAL_LEAGUES.map(function (l) {
                  return '<option value="' + esc(l.slug) + '" ' + (state.liveFilter.league === l.slug ? 'selected' : '') + '>' + esc(getCompDisplayName(l)) + '</option>';
                }).join('') +
              '</optgroup>' +
            '</select>' +
          '</div>' +
        '</div></div>' +
        '<div id="liveMatchesSlot">' + renderMatchSkeletons(8) + '</div>' +
      '</div>';

    document.querySelectorAll('[data-live-st]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.liveFilter.status = btn.getAttribute('data-live-st');
        renderLivePage();
      });
    });
    mountCustomDatePicker(document.getElementById('liveDatePickerHost'), {
      value: state.liveFilter.date,
      allowClear: false,
      onChange: function (val) {
        if (val) {
          state.liveFilter.date = val;
          loadLiveMatches();
        }
      }
    });
    document.getElementById('liveLeagueSelect').addEventListener('change', function (e) {
      state.liveFilter.league = e.target.value;
      loadLiveMatches();
    });
    document.getElementById('liveAutoBtn').addEventListener('click', function () {
      state.liveFilter.autoRefresh = !state.liveFilter.autoRefresh;
      renderLivePage();
    });
    document.getElementById('liveRefreshBtn').addEventListener('click', loadLiveMatches);

    loadLiveMatches();
    if (state.liveFilter.autoRefresh) {
      state.pollTimer = setInterval(function () {
        if (document.visibilityState === 'visible') loadLiveMatches();
      }, 25000);
    }
  }

  function loadLiveMatches() {
    var slot = document.getElementById('liveMatchesSlot');
    if (!slot) return;
    apiGet('/matches', {
      league: state.liveFilter.league,
      date: state.liveFilter.date,
      status: state.liveFilter.status,
      tz: state.timeZone
    }).then(function (res) {
      if (getRoute().name !== 'live') return;
      var list = res.matches || [];
      checkScoreNotifications(list);
      var liveCount = list.filter(function (m) { return m.status && m.status.isLive; }).length;
      var badge = document.getElementById('liveCountBadge');
      if (badge) {
        badge.textContent = liveCount + ' ' + t('status.live');
        badge.classList.toggle('hidden', liveCount === 0);
      }
      var upd = document.getElementById('liveUpdatedAt');
      if (upd && res.updatedAt) upd.textContent = t('common.lastUpdated') + ': ' + formatTime(res.updatedAt);

      slot.innerHTML = list.length
        ? '<div class="grid-2">' + list.map(function (m) { return buildMatchCardHtml(m, false); }).join('') + '</div>'
        : '<div class="state-box">' + esc(state.liveFilter.status === 'live' ? t('common.noLiveMatches') : t('common.noMatches')) + '</div>';
      wireMatchCardActions(slot);
    }).catch(function (err) {
      if (slot) {
        slot.innerHTML = renderErrorBox(err.message, 'retryLiveBtn');
        var r = document.getElementById('retryLiveBtn');
        if (r) r.addEventListener('click', loadLiveMatches);
      }
    });
  }

  // --- Matches Calendar Page ---
  function renderMatchesPage(route) {
    var qLeague = route && route.params ? route.params.get('league') : '';
    if (qLeague) state.matchesFilter.league = qLeague;
    var main = document.getElementById('appMain');
    var ranges = ['yesterday', 'today', 'tomorrow', 'upcoming', 'results'];
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div class="section-head">' +
          '<div>' +
            '<h1 class="page-title">' + svgIcon('calendar', 'ui-icon-lg accent') + ' ' + esc(t('matchesPage.title')) + '</h1>' +
            '<p class="page-subtitle">' + esc(t('matchesPage.subtitle', { tz: state.timeZone })) + '</p>' +
          '</div>' +
          '<div class="toolbar-meta">' +
            '<span id="matchesUpdatedAt" class="muted"></span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="matchesRefreshBtn">' + svgIcon('refresh', 'ui-icon-sm') + ' ' + esc(t('common.refresh')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="filter-panel">' +
          '<div class="filter-row">' +
            '<div class="tab-group">' +
              ranges.map(function (r) {
                var active = !state.matchesFilter.date && state.matchesFilter.range === r;
                return '<button type="button" class="tab-btn ' + (active ? 'active' : '') + '" data-m-range="' + r + '">' + esc(t('common.' + r)) + '</button>';
              }).join('') +
            '</div>' +
            '<div id="matchesDatePickerHost"></div>' +
          '</div>' +
          '<div class="league-strip" style="margin-top:0;">' +
            '<button type="button" class="league-chip ' + (state.matchesFilter.league === 'all' ? 'active' : '') + '" data-m-league="all">' + esc(t('common.allLeagues')) + '</button>' +
            state.leagues.map(function (l) {
              return '<button type="button" class="league-chip ' + (state.matchesFilter.league === l.slug ? 'active' : '') + '" data-m-league="' + esc(l.slug) + '">' +
                '<img src="' + esc(l.logo) + '" alt="" /><span>' + esc(l.name) + '</span></button>';
            }).join('') +
            INTERNATIONAL_LEAGUES.slice(0, 8).map(function (l) {
              return '<button type="button" class="league-chip ' + (state.matchesFilter.league === l.slug ? 'active' : '') + '" data-m-league="' + esc(l.slug) + '">' +
                '<img src="' + esc(l.logo) + '" alt="" onerror="this.style.display=\'none\'" /><span>' + esc(getCompDisplayName(l)) + '</span></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div id="matchesSlot">' + renderMatchSkeletons(8) + '</div>' +
      '</div>';

    document.querySelectorAll('[data-m-range]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.matchesFilter.date = '';
        state.matchesFilter.range = btn.getAttribute('data-m-range');
        renderMatchesPage();
      });
    });
    mountCustomDatePicker(document.getElementById('matchesDatePickerHost'), {
      value: state.matchesFilter.date,
      allowClear: true,
      onChange: function (val) {
        state.matchesFilter.date = val;
        renderMatchesPage();
      }
    });
    document.querySelectorAll('[data-m-league]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.matchesFilter.league = btn.getAttribute('data-m-league');
        renderMatchesPage();
      });
    });
    document.getElementById('matchesRefreshBtn').addEventListener('click', loadCalendarMatches);
    loadCalendarMatches();
  }

  function loadCalendarMatches() {
    var slot = document.getElementById('matchesSlot');
    if (!slot) return;
    var reqLeague = state.matchesFilter.league;
    var reqRange = state.matchesFilter.date ? null : state.matchesFilter.range;
    apiGet('/matches', {
      league: reqLeague,
      date: state.matchesFilter.date || null,
      range: reqRange,
      tz: state.timeZone
    }).then(function (res) {
      if (getRoute().name !== 'matches') return;
      var list = res.matches || [];
      if (!list.length && !state.matchesFilter.date && reqLeague !== 'all' && reqRange === 'today') {
        return apiGet('/matches', {
          league: reqLeague,
          range: 'intl',
          tz: state.timeZone
        }).then(function (wideRes) {
          if (getRoute().name !== 'matches') return;
          var wideList = (wideRes && wideRes.matches) || [];
          var upd = document.getElementById('matchesUpdatedAt');
          if (upd && wideRes && wideRes.updatedAt) upd.textContent = t('common.lastUpdated') + ': ' + formatTime(wideRes.updatedAt);
          if (wideList.length) {
            wideList.sort(function (a, b) {
              var aSched = a.status && a.status.isScheduled ? 1 : 0;
              var bSched = b.status && b.status.isScheduled ? 1 : 0;
              if (aSched !== bSched) return bSched - aSched;
              return aSched ? (new Date(a.date).getTime() - new Date(b.date).getTime()) : (new Date(b.date).getTime() - new Date(a.date).getTime());
            });
            var noticeTxt = state.lang === 'ru'
              ? 'На сегодня матчей нет — показаны ближайшие и недавние игры:'
              : state.lang === 'en'
                ? 'No matches today — showing upcoming and recent fixtures:'
                : "Bugun o'yinlar yo'q — yaqinlashayotgan va so'nggi o'yinlar ko'rsatilmoqda:";
            slot.innerHTML =
              '<div class="muted" style="margin-bottom:10px;font-size:0.82rem;">' + esc(noticeTxt) + '</div>' +
              '<div class="grid-2">' + wideList.slice(0, 20).map(function (m) { return buildMatchCardHtml(m, true); }).join('') + '</div>';
            wireMatchCardActions(slot);
          } else {
            slot.innerHTML = '<div class="state-box">' + esc(t('common.noMatches')) + '</div>';
          }
        });
      }
      var upd = document.getElementById('matchesUpdatedAt');
      if (upd && res.updatedAt) upd.textContent = t('common.lastUpdated') + ': ' + formatTime(res.updatedAt);
      var showDate = Boolean(state.matchesFilter.date) || state.matchesFilter.range === 'upcoming' || state.matchesFilter.range === 'results';
      slot.innerHTML = list.length
        ? '<div class="grid-2">' + list.map(function (m) { return buildMatchCardHtml(m, showDate); }).join('') + '</div>'
        : '<div class="state-box">' + esc(t('common.noMatches')) + '</div>';
      wireMatchCardActions(slot);
    }).catch(function (err) {
      if (slot) slot.innerHTML = renderErrorBox(err.message, 'retryCalMatches');
      var r = document.getElementById('retryCalMatches');
      if (r) r.addEventListener('click', loadCalendarMatches);
    });
  }

  // --- Leagues Page ---
  function renderLeaguesPage() {
    var main = document.getElementById('appMain');
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div style="margin-bottom:22px;">' +
          '<h1 class="page-title">' + svgIcon('trophy', 'ui-icon-lg accent') + ' ' + esc(t('leaguesPage.title')) + '</h1>' +
          '<p class="page-subtitle">' + esc(t('leaguesPage.subtitle')) + '</p>' +
        '</div>' +
        '<div class="grid-4" id="leaguesGrid">' +
          state.leagues.map(function (l) {
            var fav = isLeagueFavorite(l.slug);
            return '<div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:18px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
                '<div style="display:flex;align-items:center;gap:12px;">' +
                  '<div style="width:46px;height:46px;border-radius:12px;background:var(--bg-subtle);padding:7px;display:flex;align-items:center;justify-content:center;">' +
                    '<img src="' + esc(l.logo) + '" alt="" style="width:100%;height:100%;object-fit:contain;" />' +
                  '</div>' +
                  '<div><h3 style="margin:0;font-size:1rem;">' + esc(l.name) + '</h3><span class="muted">' + esc(l.country + ' • ' + l.shortName) + '</span></div>' +
                '</div>' +
                '<button type="button" class="star-btn ' + (fav ? 'active' : '') + '" data-fav-league="' + esc(l.slug) + '">' + svgIcon(fav ? 'starFilled' : 'star', 'ui-icon-sm') + '</button>' +
              '</div>' +
              '<div style="display:flex;flex-direction:column;gap:8px;">' +
                '<a href="#standings?league=' + encodeURIComponent(l.slug) + '" class="btn btn-primary btn-sm">' + svgIcon('chart', 'ui-icon-sm') + ' ' + esc(t('leaguesPage.openStandings')) + '</a>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
                  '<a href="#live" class="btn btn-outline btn-sm">' + esc(t('leaguesPage.openMatches')) + '</a>' +
                  '<a href="#teams?league=' + encodeURIComponent(l.slug) + '" class="btn btn-outline btn-sm">' + esc(t('leaguesPage.openTeams')) + '</a>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';

    document.querySelectorAll('[data-fav-league]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleFavoriteLeague(btn.getAttribute('data-fav-league'));
        renderLeaguesPage();
      });
    });
  }

  // --- National Teams Page ---
  function renderNationalTeamsPage(route) {
    var qLeague = route && route.params ? route.params.get('league') : '';
    if (qLeague && INTL_SLUG_SET[qLeague]) state.nationalLeague = qLeague;

    var main = document.getElementById('appMain');
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div class="section-head">' +
          '<div>' +
            '<h1 class="page-title">' + svgIcon('globe', 'ui-icon-lg accent') + ' ' + esc(t('nationalPage.title')) + '</h1>' +
            '<p class="page-subtitle">' + esc(t('nationalPage.subtitle')) + '</p>' +
          '</div>' +
          '<div class="toolbar-meta">' +
            '<span id="nationalUpdatedAt" class="muted"></span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="nationalRefreshBtn">' + svgIcon('refresh', 'ui-icon-sm') + ' ' + esc(t('common.refresh')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="league-strip" id="nationalLeagueTabs" style="margin-top:0;margin-bottom:16px;">' +
          INTERNATIONAL_LEAGUES.map(function (l) {
            return '<button type="button" class="league-chip ' + (state.nationalLeague === l.slug ? 'active' : '') + '" data-nat-league="' + esc(l.slug) + '">' +
              '<img src="' + esc(l.logo) + '" alt="" onerror="this.style.display=\'none\'" /><span>' + esc(getCompDisplayName(l)) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div id="nationalSeasonMeta" class="muted" style="margin-bottom:12px;"></div>' +
        (state.nationalLeague === 'fifa.friendly'
          ? '<section class="section-block">' +
              '<div class="section-head">' +
                '<h2 class="section-title"><span class="live-dot"></span> ' + esc(t('nationalPage.matchesTitle')) + '</h2>' +
                '<a href="#matches?league=' + encodeURIComponent(state.nationalLeague) + '" class="link-more">' + esc(t('common.viewAll')) + svgIcon('arrowRight', 'ui-icon-sm arrow-right-icon') + '</a>' +
              '</div>' +
              '<div class="standings-layout">' +
                '<div id="nationalMatchesSlot">' + renderMatchSkeletons(4) + '</div>' +
                '<div id="nationalLeadersSlot"><div class="skeleton" style="height:360px;"></div></div>' +
              '</div>' +
            '</section>'
          : '<section class="section-block">' +
              '<div class="section-head"><h2 class="section-title">' + svgIcon('trophy', 'ui-icon-lg accent') + ' ' + esc(t('nationalPage.standingsTitle')) + '</h2></div>' +
              '<div class="standings-layout">' +
                '<div id="nationalStandingsSlot"><div class="skeleton" style="height:360px;"></div></div>' +
                '<div id="nationalLeadersSlot"><div class="skeleton" style="height:360px;"></div></div>' +
              '</div>' +
            '</section>' +
            '<section class="section-block">' +
              '<div class="section-head">' +
                '<h2 class="section-title"><span class="live-dot"></span> ' + esc(t('nationalPage.matchesTitle')) + '</h2>' +
                '<a href="#matches?league=' + encodeURIComponent(state.nationalLeague) + '" class="link-more">' + esc(t('common.viewAll')) + svgIcon('arrowRight', 'ui-icon-sm arrow-right-icon') + '</a>' +
              '</div>' +
              '<div id="nationalMatchesSlot">' + renderMatchSkeletons(4) + '</div>' +
            '</section>') +
      '</div>';

    document.querySelectorAll('[data-nat-league]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slug = btn.getAttribute('data-nat-league');
        state.nationalLeague = slug;
        state.leadersSeason = '';
        window.location.hash = '#national?league=' + encodeURIComponent(slug);
      });
    });
    document.getElementById('nationalRefreshBtn').addEventListener('click', function () {
      loadNationalStandings();
      loadLeadersInto('nationalLeadersSlot', state.nationalLeague, function (reqLeague) {
        return getRoute().name === 'national' && state.nationalLeague === reqLeague;
      }, { force: true });
      loadNationalMatches();
    });

    loadNationalStandings();
    loadLeadersInto('nationalLeadersSlot', state.nationalLeague, function (reqLeague) {
      return getRoute().name === 'national' && state.nationalLeague === reqLeague;
    });
    loadNationalMatches();

    state.pollTimer = setInterval(function () {
      if (document.visibilityState === 'visible' && getRoute().name === 'national') {
        loadNationalMatches();
        loadNationalStandings();
        loadLeadersInto('nationalLeadersSlot', state.nationalLeague, function (reqLeague) {
          return getRoute().name === 'national' && state.nationalLeague === reqLeague;
        }, { force: true, keepExisting: true });
      }
    }, 45000);
  }

  function loadNationalStandings() {
    var slot = document.getElementById('nationalStandingsSlot');
    if (!slot) return;
    var reqLeague = state.nationalLeague;
    apiGet('/standings', { league: reqLeague })
      .then(function (res) {
        if (getRoute().name !== 'national' || state.nationalLeague !== reqLeague) return;
        var meta = document.getElementById('nationalSeasonMeta');
        var compObj = INTERNATIONAL_LEAGUES.find(function (l) { return l.slug === reqLeague; });
        var lTitle = getCompDisplayName(compObj) || (res.league && res.league.name) || reqLeague;
        if (meta) meta.textContent = lTitle + (res.season ? (' • ' + res.season) : '');
        var upd = document.getElementById('nationalUpdatedAt');
        if (upd && res.updatedAt) upd.textContent = t('common.lastUpdated') + ': ' + formatTime(res.updatedAt);
        var tables = Array.isArray(res.tables) ? res.tables.filter(function (tb) { return tb.rows && tb.rows.length; }) : [];
        if (tables.length) {
          slot.innerHTML = buildStandingsHtml(tables, reqLeague, false);
          wireFavoriteTeamButtons(slot);
        } else {
          slot.innerHTML = '<div class="state-box">' + esc(t('nationalPage.noStandingsYet')) + '</div>';
        }
      })
      .catch(function () {
        if (slot && state.nationalLeague === reqLeague) {
          slot.innerHTML = '<div class="state-box">' + esc(t('nationalPage.noStandingsYet')) + '</div>';
        }
      });
  }

  function loadNationalMatches() {
    var slot = document.getElementById('nationalMatchesSlot');
    if (!slot) return;
    var reqLeague = state.nationalLeague;
    apiGet('/matches', { league: reqLeague, range: 'intl', tz: state.timeZone })
      .then(function (res) {
        if (getRoute().name !== 'national' || state.nationalLeague !== reqLeague) return;
        var list = (res && res.matches) || [];
        var hasUpcoming = list.some(function (m) { return m.status && (m.status.isLive || m.status.isScheduled); });
        if (list.length && hasUpcoming) {
          return { list: list, extraUpcoming: [], fallbackAll: false };
        }
        return Promise.allSettled([
          apiGet('/matches', { league: 'uefa.nations', range: 'upcoming', tz: state.timeZone }),
          apiGet('/matches', { league: 'fifa.friendly', range: 'upcoming', tz: state.timeZone }),
          apiGet('/matches', { league: 'fifa.world', range: 'upcoming', tz: state.timeZone })
        ]).then(function (ups) {
          var seen = {};
          var upList = [];
          ups.forEach(function (r) {
            if (r.status !== 'fulfilled' || !r.value || !r.value.matches) return;
            r.value.matches.forEach(function (m) {
              if (!seen[m.id] && m.status && (m.status.isLive || m.status.isScheduled)) {
                seen[m.id] = true;
                upList.push(m);
              }
            });
          });
          return { list: list, extraUpcoming: upList, fallbackAll: list.length === 0 };
        });
      })
      .then(function (payload) {
        if (!payload || getRoute().name !== 'national' || state.nationalLeague !== reqLeague) return;
        var list = payload.list || [];
        var upcomingOrLive = list.filter(function (m) { return m.status && (m.status.isLive || m.status.isScheduled); });
        var showingOtherUpcoming = false;
        if (!upcomingOrLive.length && payload.extraUpcoming && payload.extraUpcoming.length) {
          upcomingOrLive = payload.extraUpcoming;
          showingOtherUpcoming = true;
        }
        upcomingOrLive.sort(function (a, b) {
          var liveDiff = Number(Boolean(b.status && b.status.isLive)) - Number(Boolean(a.status && a.status.isLive));
          if (liveDiff !== 0) return liveDiff;
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        });
        var completed = list.filter(function (m) { return m.status && m.status.isCompleted; });
        completed.sort(function (a, b) { return new Date(b.date).getTime() - new Date(a.date).getTime(); });

        var html = '';
        var upLbl = showingOtherUpcoming
          ? (state.lang === 'ru' ? 'Ближайшие матчи сборных' : state.lang === 'en' ? 'Upcoming International Matches' : "Yaqinlashayotgan terma jamoalar o'yinlari")
          : (state.lang === 'ru' ? 'Предстоящие и Live матчи' : state.lang === 'en' ? 'Upcoming & Live Matches' : "Bo'ladigan va jonli o'yinlar");
        if (upcomingOrLive.length) {
          html += '<h3 style="margin:0 0 10px;font-size:0.95rem;color:var(--accent);">' + esc(upLbl) + '</h3>' +
            '<div class="grid-2" style="margin-bottom:20px;">' + upcomingOrLive.slice(0, 14).map(function (m) { return buildMatchCardHtml(m, true); }).join('') + '</div>';
        } else {
          var noUpMsg = state.lang === 'ru'
            ? 'Ближайшие международные матчи (окно ФИФА 22–30 марта 2027) появятся здесь сразу после публикации расписания.'
            : state.lang === 'en'
              ? 'Upcoming fixtures for the next FIFA international window (22–30 Mar 2027) will appear here once published.'
              : "Keyingi rasmiy FIFA tanaffusi (2027-yil 22–30 mart) va bo'ladigan xalqaro o'yinlar taqvimi rasman e'lon qilinishi bilan shu bo'limda chiqadi.";
          html += '<h3 style="margin:0 0 10px;font-size:0.95rem;color:var(--accent);">' + esc(upLbl) + '</h3>' +
            '<div class="state-box" style="margin-bottom:20px;">' + esc(noUpMsg) + '</div>';
        }
        if (completed.length) {
          var resLbl = state.lang === 'ru' ? 'Недавние результаты' : state.lang === 'en' ? 'Recent Results' : "So'nggi natijalar";
          html += '<h3 style="margin:0 0 10px;font-size:0.95rem;color:var(--text-secondary);">' + esc(resLbl) + '</h3>' +
            '<div class="grid-2">' + completed.slice(0, upcomingOrLive.length ? 8 : 16).map(function (m) { return buildMatchCardHtml(m, true); }).join('') + '</div>';
        }
        slot.innerHTML = html || '<div class="state-box">' + esc(t('nationalPage.noMatchesNow')) + '</div>';
        wireMatchCardActions(slot);
      })
      .catch(function () {
        if (slot) slot.innerHTML = '<div class="state-box">' + esc(t('nationalPage.noMatchesNow')) + '</div>';
      });
  }

  // --- Standings Page ---
  function renderStandingsPage(route) {
    var qLeague = route.params.get('league');
    if (qLeague) state.standingsLeague = qLeague;

    var main = document.getElementById('appMain');
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div class="section-head">' +
          '<div>' +
            '<h1 class="page-title">' + svgIcon('trophy', 'ui-icon-lg accent') + ' ' + esc(t('standings.title')) + '</h1>' +
            '<p class="page-subtitle">' + esc(t('standings.subtitle')) + '</p>' +
          '</div>' +
          '<div class="toolbar-meta">' +
            '<span id="standingsUpdated" class="muted"></span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="standingsRefreshBtn">' + svgIcon('refresh', 'ui-icon-sm') + ' ' + esc(t('common.refresh')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="league-strip" id="standingsLeagueTabs" style="margin-top:0;margin-bottom:16px;">' +
          state.leagues.map(function (l) {
            return '<button type="button" class="league-chip ' + (state.standingsLeague === l.slug ? 'active' : '') + '" data-st-league="' + esc(l.slug) + '">' +
              '<img src="' + esc(l.logo) + '" alt="" /><span>' + esc(l.name) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div id="standingsSeasonMeta" class="muted" style="margin-bottom:12px;"></div>' +
        '<div class="standings-layout">' +
          '<div id="standingsSlot"><div class="skeleton" style="height:420px;"></div></div>' +
          '<div id="leadersSlot"><div class="skeleton" style="height:420px;"></div></div>' +
        '</div>' +
      '</div>';

    document.querySelectorAll('[data-st-league]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slug = btn.getAttribute('data-st-league');
        state.standingsLeague = slug;
        state.leadersSeason = '';
        window.location.hash = '#standings?league=' + encodeURIComponent(slug);
      });
    });
    document.getElementById('standingsRefreshBtn').addEventListener('click', function () {
      loadStandingsData();
      loadStandingsLeaders({ force: true });
    });
    loadStandingsData();
    loadStandingsLeaders();
    state.pollTimer = setInterval(function () {
      if (document.visibilityState === 'visible') {
        loadStandingsData();
        loadStandingsLeaders({ force: true, keepExisting: true });
      }
    }, 45000);
  }

  var activeSeasonMenuDocHandler = null;

  function formatShortSeasonLabel(rawLabel, rawYear) {
    var s = String(rawLabel || rawYear || '').trim();
    if (!s) return '';
    var range4 = s.match(/((?:19|20)\d{2})\s*[-\/]\s*(\d{2,4})/);
    if (range4) return range4[1] + '/' + range4[2].slice(-2);
    var range2 = s.match(/\b(\d{2})\/(\d{2})\b/);
    if (range2) return '20' + range2[1] + '/' + range2[2];
    var yr4 = s.match(/\b((?:19|20)\d{2})\b/);
    if (yr4) {
      if (/qualifying|saralash/i.test(s)) return yr4[1] + ' ' + (state.lang === 'ru' ? 'отбор' : (state.lang === 'en' ? 'Qual.' : 'saralash'));
      return yr4[1];
    }
    return s.length > 18 ? (s.slice(0, 17) + '…') : s;
  }

  function buildLeadersPanelHtml(data) {
    var scorers = (data && data.scorers) || [];
    var assists = (data && data.assists) || [];
    if (state.leadersTab === 'assists' && !assists.length && scorers.length) {
      state.leadersTab = 'scorers';
    }
    var list = state.leadersTab === 'assists' ? assists : scorers;
    var statHeader = state.leadersTab === 'assists' ? t('standings.assistsShort') : t('standings.goalsShort');
    var seasons = (data && Array.isArray(data.seasons)) ? data.seasons : [];
    var curSeason = (data && data.season) || state.leadersSeason || '';
    var curShort = formatShortSeasonLabel(curSeason);
    var seasonWord = state.lang === 'ru' ? 'Сезон' : (state.lang === 'en' ? 'Season' : 'Mavsum');

    var activeSeasonItem = null;
    if (seasons.length) {
      activeSeasonItem = seasons.find(function (s) {
        return (state.leadersSeason && (state.leadersSeason === s.key || state.leadersSeason === s.label || state.leadersSeason === s.year))
          || (!state.leadersSeason && curSeason && (curSeason === s.label || curSeason === s.year || formatShortSeasonLabel(s.label, s.year) === curShort));
      }) || seasons[0];
    }

    var activeBtnLabel = activeSeasonItem
      ? formatShortSeasonLabel(activeSeasonItem.label, activeSeasonItem.year)
      : curShort;

    var seasonControlHtml = seasons.length > 1
      ? '<div class="leaders-season-wrap" data-season-wrap>' +
          '<button type="button" class="leaders-season-btn" data-season-toggle aria-haspopup="listbox" aria-expanded="false">' +
            svgIcon('calendar', 'ui-icon-sm') +
            '<span>' + esc(activeBtnLabel) + '</span>' +
            '<svg class="leaders-season-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>' +
          '</button>' +
          '<div class="leaders-season-menu" role="listbox">' +
            seasons.map(function (s) {
              var sKey = s.key || s.label;
              var isSel = activeSeasonItem && (activeSeasonItem.key || activeSeasonItem.label) === sKey;
              var shortLbl = formatShortSeasonLabel(s.label, s.year);
              return '<button type="button" class="leaders-season-opt ' + (isSel ? 'active' : '') + '" data-season-opt="' + esc(sKey) + '" role="option" aria-selected="' + (isSel ? 'true' : 'false') + '">' +
                '<span>' + esc(shortLbl) + '</span>' +
                '<span style="font-size:11px;opacity:0.75;">' + (isSel ? '✓' : esc(seasonWord)) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      : (activeBtnLabel
          ? '<span class="leaders-season-pill">' + svgIcon('calendar', 'ui-icon-sm') + ' <span>' + esc(activeBtnLabel) + '</span></span>'
          : '');

    return '<div class="table-card leaders-card">' +
      '<div class="table-card-header leaders-card-head">' +
        '<span class="inline-icon-wrap">' + svgIcon('zap', 'ui-icon-sm accent') + ' ' + esc(t('standings.leadersTitle')) + '</span>' +
        seasonControlHtml +
      '</div>' +
      '<div class="leaders-tabs">' +
        '<button type="button" class="tab-btn ' + (state.leadersTab === 'scorers' ? 'active' : '') + '" data-leaders-tab="scorers">' +
          svgIcon('ball', 'ui-icon-sm') + ' <span>' + esc(t('standings.topScorers')) + '</span>' +
        '</button>' +
        '<button type="button" class="tab-btn ' + (state.leadersTab === 'assists' ? 'active' : '') + '" data-leaders-tab="assists">' +
          svgIcon('sparkles', 'ui-icon-sm') + ' <span>' + esc(t('standings.topAssists')) + '</span>' +
        '</button>' +
      '</div>' +
      (list.length
        ? '<div class="leaders-list">' +
            '<div class="leaders-list-head">' +
              '<span>#</span><span>' + esc(t('standings.playerCol')) + '</span><span>' + esc(statHeader) + '</span>' +
            '</div>' +
            list.map(function (pl, idx) {
              var rankCls = idx === 0 ? 'top1' : (idx < 3 ? 'top3' : '');
              var pKey = normPlayerKey(pl.name);
              var resolvedPhoto = pl.photo || clientPlayerPhotoCache[pKey] || '';
              var avatarHtml = resolvedPhoto
                ? '<img src="' + esc(resolvedPhoto) + '" alt="" class="leader-avatar" loading="lazy" referrerpolicy="no-referrer" data-leader-avatar="' + esc(pKey) + '" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline-flex\';" />' +
                  '<span class="leader-avatar-fallback" data-leader-fb="' + esc(pKey) + '" style="display:none;">' + svgIcon('user', 'ui-icon-sm') + '</span>'
                : '<span class="leader-avatar-fallback" data-leader-fb="' + esc(pKey) + '">' + svgIcon('user', 'ui-icon-sm') + '</span>';
              var href = pl.teamId
                ? ('#team/' + encodeURIComponent(pl.teamId) + '?league=' + encodeURIComponent(pl.leagueSlug || state.standingsLeague) + (pl.id ? '&player=' + encodeURIComponent(pl.id) : ''))
                : ('#teams?league=' + encodeURIComponent(pl.leagueSlug || state.standingsLeague));
              return '<a href="' + href + '" class="leader-row">' +
                '<span class="leader-rank ' + rankCls + '">' + (idx + 1) + '</span>' +
                '<div class="leader-player">' +
                  avatarHtml +
                  '<div class="leader-meta">' +
                    '<div class="leader-name">' + esc(pl.name) + '</div>' +
                    (pl.teamName || pl.teamLogo
                      ? '<div class="leader-club">' + (pl.teamLogo ? buildTeamLogoImg(pl.teamLogo, 'leader-club-logo') : '') + '<span>' + esc(pl.teamName) + '</span></div>'
                      : '') +
                  '</div>' +
                '</div>' +
                '<span class="leader-stat-badge">' + esc(pl.value) + '</span>' +
              '</a>';
            }).join('') +
          '</div>'
        : '<div class="state-box" style="margin:12px;">' + esc(t('standings.noLeaders')) + '</div>') +
    '</div>';
  }

  function fetchWikiSearchPhotoClient(playerName, teamName) {
    if (!playerName) return Promise.resolve('');
    function runQ(q) {
      var u = 'https://en.wikipedia.org/w/api.php?action=query&origin=*&format=json&formatversion=2&generator=search&gsrsearch=' +
        encodeURIComponent(q) + '&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=220';
      return fetchWithTimeout(u, 4000).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        var pg = d && d.query && d.query.pages && d.query.pages[0];
        return (pg && pg.thumbnail && pg.thumbnail.source) || '';
      }).catch(function () { return ''; });
    }
    return runQ(playerName + (teamName ? (' ' + teamName) : '') + ' footballer').then(function (img1) {
      if (img1) return img1;
      return teamName ? runQ(playerName + ' footballer') : '';
    });
  }

  function hydrateLeaderPhotos(slot, data) {
    if (!slot || !data) return;
    var all = ((data.scorers || []).concat(data.assists || [])).filter(function (p) { return p && p.name; });
    if (!all.length) return;
    var needNames = [];
    var seenKeys = {};

    function paintPlayerPhoto(pName, url) {
      var k = normPlayerKey(pName);
      if (!url) return;
      clientPlayerPhotoCache[k] = url;
      all.forEach(function (it) { if (normPlayerKey(it.name) === k) it.photo = url; });
      slot.querySelectorAll('[data-leader-fb="' + CSS.escape(k) + '"]').forEach(function (fb) {
        var prevImg = fb.previousElementSibling;
        if (prevImg && prevImg.tagName === 'IMG') {
          prevImg.src = url;
          prevImg.style.display = '';
          fb.style.display = 'none';
        } else {
          var img = document.createElement('img');
          img.className = 'leader-avatar';
          img.loading = 'lazy';
          img.referrerPolicy = 'no-referrer';
          img.alt = '';
          img.src = url;
          img.onerror = function () {
            img.style.display = 'none';
            fb.style.display = 'inline-flex';
          };
          fb.parentNode.insertBefore(img, fb);
          fb.style.display = 'none';
        }
      });
    }

    all.forEach(function (p) {
      var k = normPlayerKey(p.name);
      if (seenKeys[k]) return;
      seenKeys[k] = true;
      var cached = clientPlayerPhotoCache[k];
      if (cached && !/365scores\.com|espncdn\.com\/i\/headshots|sofascore\.app/i.test(cached)) {
        p.photo = cached;
        paintPlayerPhoto(p.name, cached);
        return;
      }
      if (!p.photo || /365scores\.com|espncdn\.com\/i\/headshots|sofascore\.app/i.test(p.photo) || /^[A-Z\u00C0-\u00DE]\.\s/.test(p.name)) {
        needNames.push(p);
      }
    });

    slot.querySelectorAll('img[data-leader-avatar]').forEach(function (imgEl) {
      imgEl.addEventListener('error', function () {
        var k = imgEl.getAttribute('data-leader-avatar');
        var found = all.find(function (p) { return normPlayerKey(p.name) === k; });
        if (found) {
          fetchWikiSearchPhotoClient(found.name, found.teamName).then(function (u) {
            if (u) {
              paintPlayerPhoto(found.name, u);
              saveClientPhotoCache();
            }
          });
        }
      }, { once: true });
    });

    if (needNames.length) {
      Promise.allSettled(
        needNames.map(function (p) {
          return fetchWikiSearchPhotoClient(p.name, p.teamName).then(function (u) {
            if (u) paintPlayerPhoto(p.name, u);
          });
        })
      ).then(saveClientPhotoCache);
    }
  }

  function loadLeadersInto(slotId, reqLeague, isValidFn, opts) {
    var slot = document.getElementById(slotId);
    if (!slot) return;
    var force = Boolean(opts && opts.force);
    var reqSeason = (opts && opts.season !== undefined) ? opts.season : state.leadersSeason;
    var reqParams = { league: reqLeague };
    if (reqSeason) reqParams.season = reqSeason;
    if (force) reqParams.force = '1';

    if (!(opts && opts.keepExisting)) {
      slot.innerHTML = '<div class="skeleton" style="height:360px;"></div>';
    }

    apiGet('/leaders', reqParams)
      .then(function (data) {
        var hasData = data && ((data.scorers && data.scorers.length) || (data.assists && data.assists.length));
        if (hasData || reqSeason) return data;
        return directEspnFallback('/leaders', reqParams).catch(function () { return data || { scorers: [], assists: [] }; });
      })
      .then(function (data) {
        if (isValidFn && !isValidFn(reqLeague)) return;
        function renderPanel() {
          slot.innerHTML = buildLeadersPanelHtml(data);
          hydrateLeaderPhotos(slot, data);
          slot.querySelectorAll('[data-leaders-tab]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              state.leadersTab = btn.getAttribute('data-leaders-tab');
              renderPanel();
            });
          });
          if (activeSeasonMenuDocHandler) {
            document.removeEventListener('click', activeSeasonMenuDocHandler);
            activeSeasonMenuDocHandler = null;
          }
          var seasonWrap = slot.querySelector('[data-season-wrap]');
          var seasonToggle = slot.querySelector('[data-season-toggle]');
          if (seasonWrap && seasonToggle) {
            seasonToggle.addEventListener('click', function (e) {
              e.stopPropagation();
              var nextOpen = !seasonWrap.classList.contains('is-open');
              seasonWrap.classList.toggle('is-open', nextOpen);
              seasonToggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
            });
            slot.querySelectorAll('[data-season-opt]').forEach(function (optBtn) {
              optBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                var chosenKey = optBtn.getAttribute('data-season-opt');
                seasonWrap.classList.remove('is-open');
                if (chosenKey && !optBtn.classList.contains('active')) {
                  state.leadersSeason = chosenKey;
                  loadLeadersInto(slotId, reqLeague, isValidFn, { season: state.leadersSeason, force: false });
                }
              });
            });
            activeSeasonMenuDocHandler = function (e) {
              if (!seasonWrap.contains(e.target)) {
                seasonWrap.classList.remove('is-open');
                seasonToggle.setAttribute('aria-expanded', 'false');
              }
            };
            document.addEventListener('click', activeSeasonMenuDocHandler);
          }
        }
        renderPanel();
      })
      .catch(function () {
        if (slot && (!isValidFn || isValidFn(reqLeague)) && !(opts && opts.keepExisting)) {
          slot.innerHTML = buildLeadersPanelHtml({ scorers: [], assists: [] });
        }
      });
  }

  function loadStandingsLeaders(opts) {
    loadLeadersInto('leadersSlot', state.standingsLeague, function (reqLeague) {
      return getRoute().name === 'standings' && state.standingsLeague === reqLeague;
    }, opts);
  }

  function loadStandingsData() {
    var slot = document.getElementById('standingsSlot');
    if (!slot) return;
    apiGet('/standings', { league: state.standingsLeague })
      .then(function (res) {
        if (getRoute().name !== 'standings') return;
        var meta = document.getElementById('standingsSeasonMeta');
        if (meta && res.season) meta.textContent = (res.league ? res.league.name : '') + ' • ' + res.season;
        var upd = document.getElementById('standingsUpdated');
        if (upd && res.updatedAt) upd.textContent = t('common.lastUpdated') + ': ' + formatTime(res.updatedAt);
        slot.innerHTML = buildStandingsHtml(res.tables, state.standingsLeague, false);
        wireFavoriteTeamButtons(slot);
      })
      .catch(function (err) {
        if (slot) slot.innerHTML = renderErrorBox(err.message, 'retryStandingsBtn');
        var r = document.getElementById('retryStandingsBtn');
        if (r) r.addEventListener('click', loadStandingsData);
      });
  }

  // --- News Page ---
  function renderNewsPage(route) {
    var qParam = route.params.get('q');
    if (qParam !== null) state.newsFilter.search = qParam;
    var cats = ['all', 'breaking', 'transfers', 'match-reports', 'champions-league', 'premier-league', 'la-liga', 'international'];

    var main = document.getElementById('appMain');
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div class="section-head">' +
          '<div>' +
            '<h1 class="page-title">' + svgIcon('news', 'ui-icon-lg accent') + ' ' + esc(t('news.title')) + '</h1>' +
            '<p class="page-subtitle">' + esc(t('news.subtitle')) + '</p>' +
          '</div>' +
          '<div class="toolbar-meta">' +
            '<span id="newsUpdatedAt" class="muted"></span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="newsRefreshBtn">' + svgIcon('refresh', 'ui-icon-sm') + ' ' + esc(t('common.refresh')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="filter-panel">' +
          '<div class="search-input-wrap"><span class="search-input-icon">' + svgIcon('search') + '</span><input type="text" id="newsSearchInput" class="input-control" placeholder="' + esc(t('news.searchPlaceholder')) + '" value="' + esc(state.newsFilter.search) + '" /></div>' +
          '<div class="league-strip" style="margin-top:0;">' +
            cats.map(function (c) {
              return '<button type="button" class="tab-btn ' + (state.newsFilter.category === c ? 'active' : '') + '" data-news-cat="' + c + '">' + esc(t('news.categories.' + c)) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div id="newsSlot"><div class="grid-3"><div class="skeleton" style="height:280px;"></div><div class="skeleton" style="height:280px;"></div><div class="skeleton" style="height:280px;"></div></div></div>' +
      '</div>';

    var debounceTimer = null;
    document.getElementById('newsSearchInput').addEventListener('input', function (e) {
      state.newsFilter.search = e.target.value;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(loadNewsList, 220);
    });
    document.querySelectorAll('[data-news-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.newsFilter.category = btn.getAttribute('data-news-cat');
        renderNewsPage(getRoute());
      });
    });
    document.getElementById('newsRefreshBtn').addEventListener('click', loadNewsList);
    loadNewsList();
  }

  function loadNewsList() {
    var slot = document.getElementById('newsSlot');
    if (!slot) return;
    var reqLang = state.lang;
    apiGet('/news', { category: state.newsFilter.category, search: state.newsFilter.search, lang: reqLang })
      .then(function (res) {
        return ensureNewsTranslated(res, reqLang);
      })
      .then(function (res) {
        if (getRoute().name !== 'news' || state.lang !== reqLang) return;
        var items = res.articles || [];
        var upd = document.getElementById('newsUpdatedAt');
        if (upd && res.updatedAt) upd.textContent = t('common.lastUpdated') + ': ' + formatTime(res.updatedAt);
        slot.innerHTML = items.length
          ? '<div class="grid-3">' + items.map(buildNewsCardHtml).join('') + '</div>'
          : '<div class="state-box">' + esc(t('common.noNews')) + '</div>';
        slot.querySelectorAll('[data-article-idx]').forEach(function (card) {
          card.addEventListener('click', function () {
            openArticleModal(items[Number(card.getAttribute('data-article-idx'))]);
          });
        });
      })
      .catch(function (err) {
        if (slot && state.lang === reqLang) {
          slot.innerHTML = renderErrorBox(err.message, 'retryNewsBtn');
          var r = document.getElementById('retryNewsBtn');
          if (r) r.addEventListener('click', loadNewsList);
        }
      });
  }

  // --- Teams Page ---
  function renderTeamsPage(route) {
    var qLeague = route.params.get('league');
    if (qLeague) state.teamsFilter.league = qLeague;

    var main = document.getElementById('appMain');
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div style="margin-bottom:20px;">' +
          '<h1 class="page-title">' + svgIcon('shield', 'ui-icon-lg accent') + ' ' + esc(t('teams.title')) + '</h1>' +
          '<p class="page-subtitle">' + esc(t('teams.subtitle')) + '</p>' +
        '</div>' +
        '<div class="filter-panel">' +
          '<div class="search-input-wrap"><span class="search-input-icon">' + svgIcon('search') + '</span><input type="text" id="teamsSearchInput" class="input-control" placeholder="' + esc(t('teams.searchPlaceholder')) + '" value="' + esc(state.teamsFilter.search) + '" /></div>' +
          '<div class="league-strip" style="margin-top:0;">' +
            '<button type="button" class="league-chip ' + (state.teamsFilter.league === 'all' ? 'active' : '') + '" data-t-league="all">' + esc(t('common.allLeagues')) + '</button>' +
            state.leagues.map(function (l) {
              return '<button type="button" class="league-chip ' + (state.teamsFilter.league === l.slug ? 'active' : '') + '" data-t-league="' + esc(l.slug) + '">' +
                '<img src="' + esc(l.logo) + '" alt="" /><span>' + esc(l.name) + '</span></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div id="teamsSlot"><div class="grid-teams">' +
          Array(10).fill('<div class="skeleton" style="height:140px;"></div>').join('') +
        '</div></div>' +
      '</div>';

    var deb = null;
    document.getElementById('teamsSearchInput').addEventListener('input', function (e) {
      state.teamsFilter.search = e.target.value;
      clearTimeout(deb);
      deb = setTimeout(loadTeamsList, 200);
    });
    document.querySelectorAll('[data-t-league]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slug = btn.getAttribute('data-t-league');
        state.teamsFilter.league = slug;
        window.location.hash = slug === 'all' ? '#teams' : '#teams?league=' + encodeURIComponent(slug);
      });
    });
    loadTeamsList();
  }

  function loadTeamsList() {
    var slot = document.getElementById('teamsSlot');
    if (!slot) return;
    apiGet('/teams', { league: state.teamsFilter.league, search: state.teamsFilter.search })
      .then(function (res) {
        if (getRoute().name !== 'teams') return;
        var list = res.teams || [];
        slot.innerHTML = list.length
          ? '<div class="grid-teams">' + list.map(function (tm) {
              var fav = isTeamFavorite(tm.id);
              return '<div class="team-card">' +
                '<button type="button" class="star-btn team-card-star ' + (fav ? 'active' : '') + '" data-fav-team="' + esc(tm.id) + '" data-team-name="' + esc(tm.name) + '" data-team-logo="' + esc(tm.logo || '') + '" data-league="' + esc(tm.league.slug) + '">' + svgIcon(fav ? 'starFilled' : 'star', 'ui-icon-sm') + '</button>' +
                '<a href="#team/' + esc(tm.id) + '?league=' + encodeURIComponent(tm.league.slug) + '">' +
                  buildTeamLogoImg(tm.logo, 'team-card-logo') +
                  '<div class="team-card-name">' + esc(tm.name) + '</div>' +
                  '<div class="muted">' + esc(tm.league.name) + '</div>' +
                '</a>' +
              '</div>';
            }).join('') + '</div>'
          : '<div class="state-box">' + esc(t('common.noTeams')) + '</div>';
        wireFavoriteTeamButtons(slot);
      })
      .catch(function (err) {
        if (slot) slot.innerHTML = renderErrorBox(err.message, 'retryTeamsBtn');
        var r = document.getElementById('retryTeamsBtn');
        if (r) r.addEventListener('click', loadTeamsList);
      });
  }

  // --- Team Detail Page ---
  function renderTeamDetailPage(route) {
    var main = document.getElementById('appMain');
    var leagueHint = route.params.get('league');
    var playerHighlight = route.params.get('player');
    main.innerHTML = '<div class="container page-wrap"><div class="skeleton" style="height:180px;margin-bottom:20px;"></div><div class="skeleton" style="height:360px;"></div></div>';

    apiGet('/teams/' + encodeURIComponent(route.id), { league: leagueHint })
      .then(function (res) {
        var tm = res.team;
        if (!tm) throw new Error('Team not found');
        var fav = isTeamFavorite(tm.id);
        main.innerHTML =
          '<div class="container page-wrap">' +
            '<div style="margin-bottom:16px;"><a href="#teams?league=' + encodeURIComponent(tm.league.slug) + '" class="link-more">' + svgIcon('arrowLeft', 'ui-icon-sm arrow-left-icon') + esc(t('common.back')) + '</a></div>' +
            '<div class="card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;margin-bottom:24px;">' +
              '<div style="display:flex;align-items:center;gap:18px;">' +
                buildTeamLogoImg(tm.logo, '', 'width:76px;height:76px;object-fit:contain;') +
                '<div>' +
                  '<div class="accent" style="font-size:12px;font-weight:800;">' + esc(tm.league.name + (tm.league.country ? ' • ' + tm.league.country : '')) + '</div>' +
                  '<h1 style="margin:4px 0;font-size:clamp(1.5rem,3vw,2.2rem);">' + esc(tm.name) + '</h1>' +
                  '<div class="muted">' + esc([tm.standingSummary, tm.record, tm.stadium, tm.foundedYear].filter(Boolean).join(' • ')) + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="toolbar-meta">' +
                (tm.website ? '<a href="' + esc(tm.website) + '" target="_blank" rel="noreferrer" class="btn btn-primary btn-sm">' + svgIcon('globe', 'ui-icon-sm') + '<span>' + esc(t('common.officialWebsite')) + '</span>' + svgIcon('external', 'ui-icon-sm') + '</a>' : '') +
                '<button type="button" class="btn btn-outline btn-sm" id="teamDetailFavBtn">' + svgIcon(fav ? 'starFilled' : 'star', 'ui-icon-sm') + ' ' + esc(fav ? t('common.removeFavorite') : t('common.saveFavorite')) + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="grid-2" style="margin-bottom:26px;">' +
              (tm.upcoming.length ? '<div><h3 class="section-title" style="margin-bottom:12px;font-size:1.1rem;">' + esc(t('teams.upcomingFixtures')) + '</h3>' + tm.upcoming.slice(0, 3).map(function (m) { return buildMatchCardHtml(m, true); }).join('') + '</div>' : '') +
              (tm.recent.length ? '<div><h3 class="section-title" style="margin-bottom:12px;font-size:1.1rem;">' + esc(t('teams.recentResults')) + '</h3>' + tm.recent.slice(0, 3).map(function (m) { return buildMatchCardHtml(m, true); }).join('') + '</div>' : '') +
            '</div>' +
            '<h2 class="section-title" style="margin-bottom:14px;">' + esc(t('teams.squad')) + ' (' + esc(tm.squad.length) + ')</h2>' +
            '<div class="table-card"><div class="table-scroll"><table class="data-table"><thead><tr>' +
              '<th>' + esc(t('teams.jersey')) + '</th>' +
              '<th>' + esc(t('teams.player')) + '</th>' +
              '<th>' + esc(t('teams.position')) + '</th>' +
              '<th class="hide-mobile-col">' + esc(t('teams.age')) + '</th>' +
              '<th class="hide-mobile-col">' + esc(t('teams.height')) + '</th>' +
              '<th>' + esc(t('teams.nationality')) + '</th>' +
            '</tr></thead><tbody>' +
            tm.squad.map(function (p, idx) {
              return '<tr style="cursor:pointer;" data-player-idx="' + idx + '">' +
                '<td class="accent" style="font-weight:800;">' + esc(p.jersey || '–') + '</td>' +
                '<td style="font-weight:700;"><div class="player-cell">' + buildPlayerAvatarHtml(p, false) + '<span>' + esc(p.name) + '</span></div></td>' +
                '<td>' + esc(p.position && p.position.name) + '</td>' +
                '<td class="hide-mobile-col">' + esc(p.age || '–') + '</td>' +
                '<td class="hide-mobile-col">' + esc(p.height || '–') + '</td>' +
                '<td>' + (p.flag ? '<img src="' + esc(p.flag) + '" alt="" style="width:16px;height:12px;vertical-align:middle;margin-right:6px;" />' : '') + esc(p.citizenship || '–') + '</td>' +
              '</tr>';
            }).join('') +
            '</tbody></table></div></div>' +
          '</div>';

        wireMatchCardActions(main);
        enrichSquadPhotosClient(tm.squad, main);
        document.getElementById('teamDetailFavBtn').addEventListener('click', function () {
          toggleFavoriteTeam({ id: tm.id, name: tm.name, shortName: tm.shortName, logo: tm.logo, leagueSlug: tm.league.slug });
          renderTeamDetailPage(route);
        });
        main.querySelectorAll('[data-player-idx]').forEach(function (tr) {
          tr.addEventListener('click', function () {
            openPlayerModal(tm.squad[Number(tr.getAttribute('data-player-idx'))], tm.name);
          });
        });
        if (playerHighlight) {
          var hit = tm.squad.find(function (p) { return p.id === playerHighlight; });
          if (hit) openPlayerModal(hit, tm.name);
        }
      })
      .catch(function (err) {
        main.innerHTML = '<div class="container page-wrap">' + renderErrorBox(err.message) + '</div>';
      });
  }

  // --- Match Detail Page ---
  function renderMatchDetailPage(route) {
    var main = document.getElementById('appMain');
    var leagueHint = route.params.get('league');
    main.innerHTML = '<div class="container page-wrap"><div class="skeleton" style="height:220px;margin-bottom:20px;"></div><div class="skeleton" style="height:300px;"></div></div>';

    function loadDetail() {
      apiGet('/matches/' + encodeURIComponent(route.id), { league: leagueHint })
        .then(function (res) {
          var m = res.match;
          if (!m) throw new Error('Match not found');
          recordRecentMatch(m);
          var isLive = m.status && m.status.isLive;
          var isSched = m.status && m.status.isScheduled;
          var subbed = state.subscribedMatches.indexOf(String(m.id)) !== -1;

          var tabs = [
            { id: 'events', label: t('matchDetail.events') },
            { id: 'stats', label: t('matchDetail.stats') },
            { id: 'lineups', label: t('matchDetail.lineups') },
            { id: 'h2h', label: t('matchDetail.h2h') }
          ];

          var formHome = (m.recentForm || []).find(function (rf) {
            return rf && rf.teamName && (rf.teamName === m.homeTeam.name || rf.teamName === m.homeTeam.shortName);
          }) || (m.recentForm && m.recentForm[0]);
          var formAway = (m.recentForm || []).find(function (rf) {
            return rf && rf !== formHome && rf.teamName && (rf.teamName === m.awayTeam.name || rf.teamName === m.awayTeam.shortName);
          }) || (m.recentForm && m.recentForm[1]);

          main.innerHTML =
            '<div class="container page-wrap" style="max-width:980px;">' +
              '<div class="section-head" style="margin-bottom:14px;">' +
                '<a href="#live" class="link-more">' + svgIcon('arrowLeft', 'ui-icon-sm arrow-left-icon') + esc(t('common.back')) + '</a>' +
                '<div class="toolbar-meta">' +
                  '<button type="button" class="btn btn-sm ' + (subbed ? 'btn-primary' : 'btn-outline') + '" id="mdSubBtn">' + svgIcon(subbed ? 'bell' : 'bellOff', 'ui-icon-sm') + ' ' + esc(subbed ? t('common.subscribedMatch') : t('common.subscribeMatch')) + '</button>' +
                  '<button type="button" class="btn btn-outline btn-sm" id="mdRefreshBtn" aria-label="Refresh">' + svgIcon('refresh', 'ui-icon-sm') + '</button>' +
                '</div>' +
              '</div>' +
              '<div class="match-hero">' +
                '<div class="match-hero-top">' +
                  '<a href="#standings?league=' + encodeURIComponent(m.league.slug) + '" style="display:flex;align-items:center;gap:8px;font-weight:700;">' +
                    (m.league.logo ? '<img src="' + esc(m.league.logo) + '" alt="" style="width:18px;height:18px;object-fit:contain;" />' : '') +
                    esc(m.league.name) +
                  '</a>' +
                  '<span class="inline-icon-wrap">' + svgIcon('calendar', 'ui-icon-sm') + esc(formatDateTime(m.date)) + '</span>' +
                '</div>' +
                '<div class="match-scoreboard">' +
                  '<a href="#team/' + esc(m.homeTeam.id) + '?league=' + encodeURIComponent(m.league.slug) + '" class="sb-team">' +
                    buildTeamLogoImg(m.homeTeam.logo) +
                    '<strong>' + esc(m.homeTeam.name) + '</strong>' +
                    buildMiniFormBadges(formHome && formHome.events) +
                  '</a>' +
                  '<div>' +
                    '<span class="status-pill ' + (isLive ? 'live' : '') + '">' + (isLive ? '<span class="live-dot"></span>' : '') + esc(translateStatus(m.status)) + '</span>' +
                    '<div class="sb-score">' + (isSched ? 'VS' : esc((m.homeTeam.score !== null ? m.homeTeam.score : 0) + ' : ' + (m.awayTeam.score !== null ? m.awayTeam.score : 0))) + '</div>' +
                  '</div>' +
                  '<a href="#team/' + esc(m.awayTeam.id) + '?league=' + encodeURIComponent(m.league.slug) + '" class="sb-team">' +
                    buildTeamLogoImg(m.awayTeam.logo) +
                    '<strong>' + esc(m.awayTeam.name) + '</strong>' +
                    buildMiniFormBadges(formAway && formAway.events) +
                  '</a>' +
                '</div>' +
                '<div class="match-hero-meta">' +
                  (m.venue && m.venue.name ? '<span class="inline-icon-wrap">' + svgIcon('pin', 'ui-icon-sm') + esc(m.venue.name + (m.venue.city ? ', ' + m.venue.city : '')) + '</span>' : '') +
                  (m.referee ? '<span class="inline-icon-wrap">' + svgIcon('user', 'ui-icon-sm') + esc(t('matchDetail.referee') + ': ' + m.referee) + '</span>' : '') +
                  (m.attendance ? '<span class="inline-icon-wrap">' + svgIcon('users', 'ui-icon-sm') + esc(t('matchDetail.attendance') + ': ' + Number(m.attendance).toLocaleString()) + '</span>' : '') +
                '</div>' +
              '</div>' +
              '<div class="tab-group" style="margin-bottom:16px;">' +
                tabs.map(function (tb) {
                  return '<button type="button" class="tab-btn ' + (state.matchDetailTab === tb.id ? 'active' : '') + '" data-md-tab="' + tb.id + '">' + esc(tb.label) + '</button>';
                }).join('') +
              '</div>' +
              '<div id="mdTabBody">' + buildMatchTabBody(m) + '</div>' +
            '</div>';

          wireMatchCardActions(main);
          document.getElementById('mdRefreshBtn').addEventListener('click', loadDetail);
          document.getElementById('mdSubBtn').addEventListener('click', function () {
            toggleMatchSub(m.id);
            loadDetail();
          });
          main.querySelectorAll('[data-md-tab]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              state.matchDetailTab = btn.getAttribute('data-md-tab');
              main.querySelectorAll('[data-md-tab]').forEach(function (b) {
                b.classList.toggle('active', b.getAttribute('data-md-tab') === state.matchDetailTab);
              });
              document.getElementById('mdTabBody').innerHTML = buildMatchTabBody(m);
              wireMatchCardActions(document.getElementById('mdTabBody'));
            });
          });
        })
        .catch(function (err) {
          main.innerHTML = '<div class="container page-wrap">' + renderErrorBox(err.message) + '</div>';
        });
    }

    loadDetail();
    state.pollTimer = setInterval(function () {
      if (document.visibilityState === 'visible') loadDetail();
    }, 30000);
  }

  function localizeFormResult(code) {
    var c = String(code || '').toUpperCase();
    if (c === 'W') return t('matchDetail.resultW');
    if (c === 'L') return t('matchDetail.resultL');
    return t('matchDetail.resultD');
  }

  function buildMiniFormBadges(events) {
    if (!events || !events.length) return '';
    return '<div class="mini-form-strip">' +
      events.slice(0, 5).map(function (ev) {
        var r = String(ev.result || 'D').toUpperCase();
        var cls = r === 'W' ? 'win' : (r === 'L' ? 'loss' : 'draw');
        return '<span class="form-badge ' + cls + '" title="' + esc((ev.atVs || '') + ' ' + (ev.opponent || '') + ' (' + (ev.score || '') + ')') + '">' + esc(localizeFormResult(r)) + '</span>';
      }).join('') +
    '</div>';
  }

  function buildMatchTabBody(m) {
    if (state.matchDetailTab === 'events') {
      if (!m.events || !m.events.length) return '<div class="state-box">' + esc(t('matchDetail.noEvents')) + '</div>';
      return '<div class="card">' + m.events.map(function (ev) {
        var isHome = ev.teamId === m.homeTeam.id;
        var text = '';
        if (ev.category === 'goal') {
          text = '<strong class="inline-icon-wrap">' + svgIcon('ball', 'ui-icon-sm accent') + esc(ev.player) + '</strong>' +
            (ev.isPenalty ? ' (' + esc(t('matchDetail.penalty')) + ')' : '') +
            (ev.isOwnGoal ? ' (' + esc(t('matchDetail.ownGoal')) + ')' : '') +
            (ev.assist ? '<div class="muted">' + esc(t('matchDetail.assist') + ': ' + ev.assist) + '</div>' : '');
        } else if (ev.category === 'yellow_card') {
          text = '<span class="inline-icon-wrap"><span class="card-ref card-ref-yellow"></span>' + esc(ev.player) + '</span>';
        } else if (ev.category === 'red_card') {
          text = '<span class="inline-icon-wrap" style="color:#f43f5e;font-weight:700;"><span class="card-ref card-ref-red"></span>' + esc(ev.player) + '</span>';
        } else if (ev.category === 'substitution') {
          text = '<span class="inline-icon-wrap">' + svgIcon('swap', 'ui-icon-sm accent') + '<strong class="accent">' + esc(ev.playerIn) + '</strong>' + (ev.playerOut ? ' <span class="muted">(' + esc(ev.playerOut) + ')</span>' : '') + '</span>';
        }
        return '<div class="event-row ' + (isHome ? '' : 'away') + '">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<span class="clock-badge">' + esc(ev.clock || ev.period + "'") + '</span>' +
            '<div>' + text + '</div>' +
          '</div>' +
          '<span class="muted">' + esc(ev.teamName) + '</span>' +
        '</div>';
      }).join('') + '</div>';
    }

    if (state.matchDetailTab === 'stats') {
      if (!m.statistics || !m.statistics.length) return '<div class="state-box">' + esc(t('matchDetail.noStats')) + '</div>';
      return '<div class="card">' + m.statistics.map(function (st) {
        var h = parseFloat(String(st.home).replace('%', '')) || 0;
        var a = parseFloat(String(st.away).replace('%', '')) || 0;
        var pct = Math.round((h / ((h + a) || 1)) * 100);
        return '<div class="stat-bar-row">' +
          '<div class="stat-bar-labels"><span>' + esc(st.home) + '</span><span class="muted">' + esc(translateStatLabel(st)) + '</span><span>' + esc(st.away) + '</span></div>' +
          '<div class="stat-bar-track"><div class="stat-bar-fill" style="width:' + pct + '%;"></div></div>' +
        '</div>';
      }).join('') + '</div>';
    }

    if (state.matchDetailTab === 'lineups') {
      if (!m.lineups || !m.lineups.length) return '<div class="state-box">' + esc(t('matchDetail.noLineups')) + '</div>';
      return '<div class="grid-2">' + m.lineups.map(function (lu) {
        return '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--border);">' +
            '<h3 style="margin:0;font-size:1rem;">' + esc(lu.teamName) + '</h3>' +
            (lu.formation ? '<span class="status-pill live">' + esc(lu.formation) + '</span>' : '') +
          '</div>' +
          '<div class="search-section-title" style="margin-top:0;">' + esc(t('matchDetail.starters')) + '</div>' +
          lu.starters.map(function (p) {
            return '<div style="display:flex;justify-content:space-between;padding:6px 8px;border-radius:8px;background:var(--bg-subtle);margin-bottom:5px;font-size:0.82rem;">' +
              '<span><strong class="accent" style="margin-right:8px;">' + esc(p.jersey) + '</strong>' + esc(p.name) + '</span>' +
              '<span class="muted">' + esc(p.position) + '</span></div>';
          }).join('') +
          (lu.substitutes.length
            ? '<div class="search-section-title">' + esc(t('matchDetail.substitutes')) + '</div>' +
              lu.substitutes.map(function (p) {
                return '<div style="display:flex;justify-content:space-between;padding:5px 8px;font-size:0.78rem;color:var(--text-secondary);">' +
                  '<span><strong class="muted" style="margin-right:8px;">' + esc(p.jersey) + '</strong>' + esc(p.name) + '</span>' +
                  '<span class="muted">' + esc(p.position) + '</span></div>';
              }).join('')
            : '') +
        '</div>';
      }).join('') + '</div>';
    }

    // Head to head & last 5 form
    var formHtml = (m.recentForm && m.recentForm.length)
      ? '<div class="grid-2" style="margin-bottom:20px;">' + m.recentForm.map(function (rf) {
          return '<div class="card">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">' +
              '<h3 class="card-title" style="margin:0;">' +
                buildTeamLogoImg(rf.teamLogo, '', 'width:22px;height:22px;object-fit:contain;') +
                esc(rf.teamName + ' — ' + t('matchDetail.recentForm')) +
              '</h3>' +
              buildMiniFormBadges(rf.events) +
            '</div>' +
            rf.events.map(function (ev) {
              var cls = ev.result === 'W' ? 'win' : ev.result === 'D' ? 'draw' : 'loss';
              return '<div class="form-match-row">' +
                '<span>' + esc(ev.atVs + ' ' + ev.opponent) + '</span>' +
                '<span style="display:flex;align-items:center;gap:8px;"><strong>' + esc(ev.score) + '</strong><span class="form-badge ' + cls + '">' + esc(localizeFormResult(ev.result)) + '</span></span>' +
              '</div>';
            }).join('') + '</div>';
        }).join('') + '</div>'
      : '<div class="state-box" style="margin-bottom:18px;">' + esc(t('matchDetail.noForm')) + '</div>';

    var h2hSummaryHtml = '';
    if (m.headToHead && m.headToHead.length) {
      var hWins = 0, aWins = 0, draws = 0;
      m.headToHead.forEach(function (hm) {
        var hs = Number(hm.homeTeam && hm.homeTeam.score);
        var as = Number(hm.awayTeam && hm.awayTeam.score);
        if (isNaN(hs) || isNaN(as)) return;
        if (hs === as) { draws++; return; }
        var hIsTargetHome = String(hm.homeTeam.id) === String(m.homeTeam.id) ||
          (hm.homeTeam.name && m.homeTeam.name && hm.homeTeam.name.toLowerCase() === m.homeTeam.name.toLowerCase());
        var homeWonMatch = hs > as;
        if ((hIsTargetHome && homeWonMatch) || (!hIsTargetHome && !homeWonMatch)) hWins++;
        else aWins++;
      });
      var totalH2H = hWins + draws + aWins;
      if (totalH2H > 0) {
        var pH = Math.round((hWins / totalH2H) * 100);
        var pD = Math.round((draws / totalH2H) * 100);
        var pA = Math.max(0, 100 - pH - pD);
        h2hSummaryHtml =
          '<div class="card h2h-summary-card">' +
            '<div class="h2h-summary-title">' + esc(t('matchDetail.h2hSummaryTitle')) + '</div>' +
            '<div class="h2h-summary-nums">' +
              '<div class="h2h-side"><strong class="accent">' + hWins + '</strong><span>' + esc(m.homeTeam.shortName + ' ' + t('matchDetail.winsLabel')) + '</span></div>' +
              '<div class="h2h-side center"><strong>' + draws + '</strong><span>' + esc(t('matchDetail.drawsLabel')) + '</span></div>' +
              '<div class="h2h-side right"><strong style="color:#38bdf8;">' + aWins + '</strong><span>' + esc(m.awayTeam.shortName + ' ' + t('matchDetail.winsLabel')) + '</span></div>' +
            '</div>' +
            '<div class="h2h-bar">' +
              '<div class="h2h-bar-h" style="width:' + pH + '%;"></div>' +
              '<div class="h2h-bar-d" style="width:' + pD + '%;"></div>' +
              '<div class="h2h-bar-a" style="width:' + pA + '%;"></div>' +
            '</div>' +
          '</div>';
      }
    }

    var h2hHtml = h2hSummaryHtml +
      '<h3 class="section-title" style="margin-bottom:12px;font-size:1.1rem;">' + esc(t('matchDetail.headToHeadMatches')) + '</h3>' +
      (m.headToHead && m.headToHead.length
        ? '<div class="grid-2">' + m.headToHead.map(function (hm) { return buildMatchCardHtml(hm, true); }).join('') + '</div>'
        : '<div class="state-box">' + esc(t('matchDetail.noH2H')) + '</div>');

    return formHtml + h2hHtml;
  }

  // --- Global Search ---
  var searchTimer = null;
  function openSearchModal() {
    var modal = document.getElementById('searchModal');
    var input = document.getElementById('globalSearchInput');
    var body = document.getElementById('searchResultsBody');
    input.placeholder = t('nav.searchPlaceholder');
    input.value = '';
    body.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:24px;">' + esc(t('search.minChars')) + '</p>';
    modal.classList.remove('hidden');
    setTimeout(function () { input.focus(); }, 50);
  }

  function closeSearchModal() {
    document.getElementById('searchModal').classList.add('hidden');
  }

  function handleGlobalSearchInput(e) {
    var q = e.target.value.trim();
    var body = document.getElementById('searchResultsBody');
    var spinner = document.getElementById('searchSpinner');
    clearTimeout(searchTimer);

    if (q.length < 2) {
      spinner.classList.add('hidden');
      body.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:24px;">' + esc(t('search.minChars')) + '</p>';
      return;
    }

    spinner.classList.remove('hidden');
    var reqLang = state.lang;
    searchTimer = setTimeout(function () {
      apiGet('/search', { q: q, lang: reqLang })
        .then(function (res) {
          if (reqLang !== 'en' && res && res.news && res.news.length && res.news[0].lang !== reqLang) {
            return translateArticlesClient(res.news, reqLang).then(function (tNews) {
              return Object.assign({}, res, { news: tNews });
            });
          }
          return res;
        })
        .then(function (res) {
          spinner.classList.add('hidden');
          var total = (res.leagues.length + res.teams.length + res.players.length + res.matches.length + res.news.length);
          if (!total) {
            body.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:24px;">' + esc(t('search.noResults', { query: q })) + '</p>';
            return;
          }
          var html = '';
          if (res.leagues.length) {
            html += '<div class="search-section-title">' + svgIcon('trophy', 'ui-icon-sm accent') + ' ' + esc(t('search.leagues')) + '</div>' +
              res.leagues.map(function (l) {
                return '<a href="#standings?league=' + encodeURIComponent(l.slug) + '" class="search-item" data-search-nav>' +
                  '<span style="display:flex;align-items:center;gap:8px;"><img src="' + esc(l.logo) + '" alt="" />' + esc(l.name) + '</span><span class="muted">' + esc(l.country) + '</span></a>';
              }).join('');
          }
          if (res.teams.length) {
            html += '<div class="search-section-title">' + svgIcon('shield', 'ui-icon-sm accent') + ' ' + esc(t('search.teams')) + '</div>' +
              res.teams.map(function (tm) {
                return '<a href="#team/' + esc(tm.id) + '?league=' + encodeURIComponent(tm.league.slug) + '" class="search-item" data-search-nav>' +
                  '<span style="display:flex;align-items:center;gap:8px;">' + buildTeamLogoImg(tm.logo) + esc(tm.name) + '</span><span class="muted">' + esc(tm.league.name) + '</span></a>';
              }).join('');
          }
          if (res.players.length) {
            html += '<div class="search-section-title">' + svgIcon('user', 'ui-icon-sm accent') + ' ' + esc(t('search.players')) + '</div>' +
              res.players.map(function (p) {
                var imgHtml = p.headshot ? '<img src="' + esc(p.headshot) + '" alt="" style="border-radius:50%;object-fit:cover;" />' : '<span style="color:var(--text-muted);display:inline-flex;">' + svgIcon('user') + '</span>';
                if (p.teamId) {
                  return '<a href="#team/' + esc(p.teamId) + '?league=' + encodeURIComponent(p.leagueSlug || 'eng.1') + '&player=' + encodeURIComponent(p.id) + '" class="search-item" data-search-nav>' +
                    '<span style="display:flex;align-items:center;gap:8px;">' + imgHtml + esc(p.name) + '</span><span class="muted">' + esc(p.teamName) + '</span></a>';
                }
                return '<button type="button" class="search-item" style="width:100%;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;" data-open-player-id="' + esc(p.id) + '" data-open-player-name="' + esc(p.name) + '" data-open-player-team="' + esc(p.teamName) + '">' +
                  '<span style="display:flex;align-items:center;gap:8px;">' + imgHtml + esc(p.name) + '</span><span class="muted">' + esc(p.teamName) + '</span></button>';
              }).join('');
          }
          if (res.matches.length) {
            html += '<div class="search-section-title">' + svgIcon('ball', 'ui-icon-sm accent') + ' ' + esc(t('search.matches')) + '</div>' +
              res.matches.map(function (m) {
                var mid = m.status.isScheduled ? formatTime(m.date) : (m.homeTeam.score + ' - ' + m.awayTeam.score);
                return '<a href="#match/' + esc(m.id) + '?league=' + encodeURIComponent(m.league.slug) + '" class="search-item" data-search-nav>' +
                  '<span>' + esc(m.homeTeam.name + ' ') + '<strong class="accent">' + esc(mid) + '</strong>' + esc(' ' + m.awayTeam.name) + '</span><span class="muted">' + esc(m.league.shortName) + '</span></a>';
              }).join('');
          }
          if (res.news.length) {
            html += '<div class="search-section-title">' + svgIcon('news', 'ui-icon-sm accent') + ' ' + esc(t('search.news')) + '</div>' +
              res.news.map(function (a) {
                return '<a href="#news?q=' + encodeURIComponent(q) + '" class="search-item" data-search-nav><span>' + esc(a.headline) + '</span></a>';
              }).join('');
          }
          body.innerHTML = html;
          body.querySelectorAll('[data-search-nav]').forEach(function (link) {
            link.addEventListener('click', closeSearchModal);
          });
          body.querySelectorAll('[data-open-player-id]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var pid = btn.getAttribute('data-open-player-id');
              var pname = btn.getAttribute('data-open-player-name');
              var pteam = btn.getAttribute('data-open-player-team') || '';
              closeSearchModal();
              openPlayerModal({ id: pid, name: pname, jersey: '–', position: { name: '' } }, pteam);
            });
          });
        })
        .catch(function () {
          spinner.classList.add('hidden');
        });
    }, 260);
  }

  // --- Theme / Language / Timezone Setters ---
  function setLanguage(lang) {
    state.lang = lang;
    localStorage.setItem(STORAGE.lang, lang);
    document.documentElement.lang = lang;
    scheduleCloudSync();
    renderAll();
  }

  function setTheme(nextTheme) {
    var mode = nextTheme === 'light' ? 'light' : 'dark';
    state.theme = mode;
    localStorage.setItem(STORAGE.theme, mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
    scheduleCloudSync();
    renderNavbar();
  }

  function toggleTheme() {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
  }

  function setTimeZone(tz) {
    state.timeZone = tz;
    localStorage.setItem(STORAGE.tz, tz);
    scheduleCloudSync();
    renderAll();
  }

  function openSettingsModal() {
    if (!state.user) {
      openAuthModal('login');
      return;
    }
    var unreadCount = state.notifications.filter(function (n) { return !n.read; }).length;
    var langs = [
      { id: 'uz', label: "O'zbek", code: 'UZ', flag: FLAG_SVGS.uz },
      { id: 'ru', label: 'Русский', code: 'RU', flag: FLAG_SVGS.ru },
      { id: 'en', label: 'English', code: 'EN', flag: FLAG_SVGS.en }
    ];

    openGenericModal(
      '<div class="modal-body settings-modal-body">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px;">' +
          '<div>' +
            '<h3 style="margin:0;font-size:1.25rem;display:flex;align-items:center;gap:8px;">' + svgIcon('settings', 'ui-icon accent') + '<span>' + esc(t('settings.title')) + '</span></h3>' +
            '<p class="muted" style="margin:4px 0 0;font-size:0.82rem;">' + esc(t('settings.subtitle')) + '</p>' +
          '</div>' +
          '<button type="button" class="close-btn" data-close-modal aria-label="Close">' + svgIcon('close') + '</button>' +
        '</div>' +

        '<div class="settings-profile-card">' +
          '<div style="display:flex;align-items:center;gap:12px;min-width:0;">' +
            '<span class="auth-avatar-chip" style="width:42px;height:42px;min-width:42px;min-height:42px;font-size:0.9rem;">' + esc(getPlayerInitials(state.user.displayName || state.user.email)) + '</span>' +
            '<div style="min-width:0;">' +
              '<div style="font-weight:800;font-size:0.98rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(state.user.displayName) + '</div>' +
              '<div class="muted" style="font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(state.user.email) + '</div>' +
            '</div>' +
          '</div>' +
          '<span class="status-pill live" style="flex-shrink:0;">' + svgIcon('check', 'ui-icon-sm') + '<span>' + esc(t('auth.syncedBadge')) + '</span></span>' +
        '</div>' +

        '<div class="settings-stats-row">' +
          '<div class="settings-stat-box"><strong>' + state.favorites.teams.length + '</strong><span>' + esc(t('settings.statsFavTeams')) + '</span></div>' +
          '<div class="settings-stat-box"><strong>' + state.favorites.leagues.length + '</strong><span>' + esc(t('settings.statsFavLeagues')) + '</span></div>' +
          '<div class="settings-stat-box"><strong>' + state.subscribedMatches.length + '</strong><span>' + esc(t('settings.statsSubs')) + '</span></div>' +
        '</div>' +

        '<div class="settings-section">' +
          '<div class="settings-section-title">' + svgIcon('theme', 'ui-icon-sm accent') + '<span>' + esc(t('settings.appearanceTitle')) + '</span></div>' +
          '<div class="settings-theme-grid">' +
            '<button type="button" class="settings-theme-card ' + (state.theme === 'dark' ? 'active' : '') + '" data-settings-theme="dark">' +
              '<div class="theme-preview dark-prev"><span></span><span></span></div>' +
              '<div class="theme-card-meta">' +
                '<strong>' + svgIcon('moon', 'ui-icon-sm') + ' ' + esc(t('settings.darkLabel')) + '</strong>' +
                '<small>' + esc(t('settings.darkDesc')) + '</small>' +
              '</div>' +
              (state.theme === 'dark' ? '<span class="settings-check-dot">' + svgIcon('check', 'ui-icon-sm') + '</span>' : '') +
            '</button>' +
            '<button type="button" class="settings-theme-card ' + (state.theme === 'light' ? 'active' : '') + '" data-settings-theme="light">' +
              '<div class="theme-preview light-prev"><span></span><span></span></div>' +
              '<div class="theme-card-meta">' +
                '<strong>' + svgIcon('sun', 'ui-icon-sm') + ' ' + esc(t('settings.lightLabel')) + '</strong>' +
                '<small>' + esc(t('settings.lightDesc')) + '</small>' +
              '</div>' +
              (state.theme === 'light' ? '<span class="settings-check-dot">' + svgIcon('check', 'ui-icon-sm') + '</span>' : '') +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="settings-section">' +
          '<div class="settings-section-title">' + svgIcon('globe', 'ui-icon-sm accent') + '<span>' + esc(t('settings.languageTitle')) + '</span></div>' +
          '<div class="settings-lang-grid">' +
            langs.map(function (lg) {
              var active = state.lang === lg.id;
              return '<button type="button" class="settings-lang-btn ' + (active ? 'active' : '') + '" data-settings-lang="' + lg.id + '">' +
                lg.flag +
                '<span>' + esc(lg.label) + '</span>' +
                '<small>' + lg.code + '</small>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="settings-section">' +
          '<div class="settings-section-title">' + svgIcon('clock', 'ui-icon-sm accent') + '<span>' + esc(t('settings.timezoneTitle')) + '</span></div>' +
          '<select id="settingsTzSelect" class="select-control" style="width:100%;">' +
            TIMEZONES.map(function (tz) {
              return '<option value="' + esc(tz.id) + '" ' + (tz.id === state.timeZone ? 'selected' : '') + '>' + esc(tz.label) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +

        '<div class="settings-section">' +
          '<div class="settings-section-title">' + svgIcon('zap', 'ui-icon-sm accent') + '<span>' + esc(t('settings.quickActions')) + '</span></div>' +
          '<div class="settings-actions-row">' +
            (unreadCount > 0
              ? '<button type="button" class="btn btn-outline btn-sm" id="settingsMarkReadBtn">' + svgIcon('check', 'ui-icon-sm accent') + '<span>' + esc(t('settings.markNotifsRead')) + '</span></button>'
              : '') +
            '<button type="button" class="btn btn-outline btn-sm" id="settingsClearRecentBtn" ' + (!state.recentMatches.length ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : '') + '>' +
              svgIcon('refresh', 'ui-icon-sm') + '<span>' + esc(t('settings.clearRecent')) + '</span>' +
            '</button>' +
            (!isPwaStandalone()
              ? '<button type="button" class="btn btn-outline btn-sm" id="settingsInstallPwaBtn">' + svgIcon('download', 'ui-icon-sm accent') + '<span>' + esc(t('pwa.installBtn')) + '</span></button>'
              : '') +
          '</div>' +
        '</div>' +

        '<div class="settings-modal-foot">' +
          '<button type="button" class="btn btn-outline btn-sm" id="settingsLogoutBtn" style="color:#fb7185;border-color:rgba(244,63,94,0.3);">' + svgIcon('arrowRight', 'ui-icon-sm') + '<span>' + esc(t('auth.logout')) + '</span></button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-close-modal>' + esc(t('common.close')) + '</button>' +
        '</div>' +
      '</div>'
    );

    var cardEl = document.getElementById('genericModalCard');
    if (!cardEl) return;

    cardEl.querySelectorAll('[data-settings-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setTheme(btn.getAttribute('data-settings-theme'));
        openSettingsModal();
      });
    });

    cardEl.querySelectorAll('[data-settings-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextLang = btn.getAttribute('data-settings-lang');
        if (nextLang && nextLang !== state.lang) {
          setLanguage(nextLang);
        }
        openSettingsModal();
      });
    });

    var tzSel = document.getElementById('settingsTzSelect');
    if (tzSel) {
      tzSel.addEventListener('change', function (e) {
        setTimeZone(e.target.value);
        openSettingsModal();
      });
    }

    var markBtn = document.getElementById('settingsMarkReadBtn');
    if (markBtn) {
      markBtn.addEventListener('click', function () {
        state.notifications = state.notifications.map(function (n) {
          return Object.assign({}, n, { read: true });
        });
        writeJson(STORAGE.notifs, state.notifications);
        renderNotificationsMenu();
        scheduleCloudSync();
        openSettingsModal();
      });
    }

    var clrBtn = document.getElementById('settingsClearRecentBtn');
    if (clrBtn && state.recentMatches.length) {
      clrBtn.addEventListener('click', function () {
        state.recentMatches = [];
        writeJson(STORAGE.recent, []);
        scheduleCloudSync();
        if (getRoute().name === 'home') renderHomeUserPanels();
        clrBtn.disabled = true;
        clrBtn.style.opacity = '0.7';
        clrBtn.innerHTML = svgIcon('check', 'ui-icon-sm accent') + '<span>' + esc(t('settings.recentCleared')) + '</span>';
      });
    }

    var pwaBtn = document.getElementById('settingsInstallPwaBtn');
    if (pwaBtn) {
      pwaBtn.addEventListener('click', function () {
        closeGenericModal();
        triggerPwaInstall();
      });
    }

    var outBtn = document.getElementById('settingsLogoutBtn');
    if (outBtn) {
      outBtn.addEventListener('click', function () {
        closeGenericModal();
        if (fbAuth) fbAuth.signOut();
      });
    }
  }

  function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-menu.open').forEach(function (el) {
      el.classList.remove('open');
    });
    document.querySelectorAll('.dropdown-wrap > .icon-btn[aria-expanded]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  // --- Feedback & Bug Reports Page ---
  function mergeFeedbackLists(serverItems, localItems) {
    var seen = {};
    var out = [];
    (serverItems || []).concat(localItems || []).forEach(function (item) {
      if (!item || !item.id || seen[item.id]) return;
      seen[item.id] = true;
      out.push(item);
    });
    out.sort(function (a, b) {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    return out;
  }

  function renderFeedbackPage() {
    var savedName = '';
    try { savedName = localStorage.getItem(STORAGE.feedbackAuthor) || ''; } catch (e) {}
    if (!savedName && state.user && state.user.displayName) {
      savedName = state.user.displayName;
    }
    var sections = ['general', 'live', 'matches', 'standings', 'news', 'teams', 'mobile'];
    var types = [
      { id: 'bug', icon: 'bug' },
      { id: 'suggestion', icon: 'sparkles' },
      { id: 'comment', icon: 'message' }
    ];

    var main = document.getElementById('appMain');
    main.innerHTML =
      '<div class="container page-wrap">' +
        '<div style="margin-bottom:22px;">' +
          '<h1 class="page-title">' + svgIcon('message', 'ui-icon-lg accent') + ' ' + esc(t('feedback.title')) + '</h1>' +
          '<p class="page-subtitle">' + esc(t('feedback.subtitle')) + '</p>' +
        '</div>' +
        '<div class="feedback-layout">' +
          '<div class="card">' +
            '<h2 class="card-title">' + svgIcon('send', 'accent') + ' ' + esc(t('feedback.formTitle')) + '</h2>' +
            '<form class="feedback-form" id="feedbackForm" novalidate>' +
              '<div class="form-field">' +
                '<label class="form-label" for="fbNameInput">' + esc(t('feedback.nameLabel')) + ' *</label>' +
                '<input type="text" id="fbNameInput" class="input-control" maxlength="60" placeholder="' + esc(t('feedback.namePlaceholder')) + '" value="' + esc(savedName) + '" required />' +
              '</div>' +
              '<div class="form-field">' +
                '<span class="form-label">' + esc(t('feedback.typeLabel')) + '</span>' +
                '<div class="feedback-type-grid" id="fbTypeGrid">' +
                  types.map(function (tp) {
                    return '<button type="button" class="feedback-type-btn ' + (state.feedbackForm.type === tp.id ? 'active' : '') + '" data-fb-type="' + tp.id + '">' +
                      svgIcon(tp.icon, 'ui-icon-sm') + '<span>' + esc(t('feedback.types.' + tp.id)) + '</span></button>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="form-field">' +
                '<label class="form-label" for="fbSectionSelect">' + esc(t('feedback.sectionLabel')) + '</label>' +
                '<select id="fbSectionSelect" class="select-control">' +
                  sections.map(function (sec) {
                    return '<option value="' + sec + '" ' + (state.feedbackForm.section === sec ? 'selected' : '') + '>' + esc(t('feedback.sections.' + sec)) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="form-field">' +
                '<span class="form-label">' + esc(t('feedback.ratingLabel')) + '</span>' +
                '<div class="rating-stars" id="fbRatingStars">' +
                  [1, 2, 3, 4, 5].map(function (n) {
                    var on = state.feedbackForm.rating >= n;
                    return '<button type="button" class="rating-star-btn ' + (on ? 'active' : '') + '" data-fb-star="' + n + '" aria-label="' + n + '">' +
                      svgIcon(on ? 'starFilled' : 'star') + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="form-field">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                  '<label class="form-label" for="fbMessageInput">' + esc(t('feedback.messageLabel')) + ' *</label>' +
                  '<span class="muted" id="fbCharCount">0 / 1000</span>' +
                '</div>' +
                '<textarea id="fbMessageInput" class="textarea-control" maxlength="1000" placeholder="' + esc(t('feedback.messagePlaceholder')) + '" required></textarea>' +
              '</div>' +
              '<div id="fbAlertSlot"></div>' +
              '<button type="submit" class="btn btn-primary" id="fbSubmitBtn">' +
                svgIcon('send', 'ui-icon-sm') + '<span>' + esc(t('feedback.submit')) + '</span>' +
              '</button>' +
            '</form>' +
          '</div>' +
          '<div>' +
            '<div class="section-head" style="margin-bottom:14px;">' +
              '<h2 class="section-title" style="font-size:1.15rem;">' + esc(t('feedback.listTitle')) + '</h2>' +
              '<div class="tab-group">' +
                ['all', 'bug', 'suggestion', 'comment'].map(function (f) {
                  var lbl = f === 'all' ? t('common.all') : t('feedback.types.' + f);
                  return '<button type="button" class="tab-btn ' + (state.feedbackFilter === f ? 'active' : '') + '" data-fb-filter="' + f + '">' + esc(lbl) + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div id="feedbackListSlot"><div class="skeleton" style="height:120px;margin-bottom:12px;"></div><div class="skeleton" style="height:120px;"></div></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    main.querySelectorAll('[data-fb-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.feedbackForm.type = btn.getAttribute('data-fb-type');
        main.querySelectorAll('[data-fb-type]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-fb-type') === state.feedbackForm.type);
        });
      });
    });

    document.getElementById('fbSectionSelect').addEventListener('change', function (e) {
      state.feedbackForm.section = e.target.value;
    });

    function paintStars() {
      main.querySelectorAll('[data-fb-star]').forEach(function (btn) {
        var val = Number(btn.getAttribute('data-fb-star'));
        var on = state.feedbackForm.rating >= val;
        btn.classList.toggle('active', on);
        btn.innerHTML = svgIcon(on ? 'starFilled' : 'star');
      });
    }

    main.querySelectorAll('[data-fb-star]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = Number(btn.getAttribute('data-fb-star'));
        state.feedbackForm.rating = state.feedbackForm.rating === val ? 0 : val;
        paintStars();
      });
    });

    var msgInput = document.getElementById('fbMessageInput');
    var charCount = document.getElementById('fbCharCount');
    msgInput.addEventListener('input', function () {
      charCount.textContent = msgInput.value.length + ' / 1000';
    });

    main.querySelectorAll('[data-fb-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.feedbackFilter = btn.getAttribute('data-fb-filter');
        main.querySelectorAll('[data-fb-filter]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-fb-filter') === state.feedbackFilter);
        });
        loadFeedbackList();
      });
    });

    document.getElementById('feedbackForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = document.getElementById('fbNameInput').value.trim();
      var msgVal = msgInput.value.trim();
      var alertSlot = document.getElementById('fbAlertSlot');
      var submitBtn = document.getElementById('fbSubmitBtn');

      if (nameVal.length < 2) {
        alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(t('feedback.errorName')) + '</div>';
        return;
      }
      if (msgVal.length < 5) {
        alertSlot.innerHTML = '<div class="feedback-alert error">' + esc(t('feedback.errorMessage')) + '</div>';
        return;
      }

      try { localStorage.setItem(STORAGE.feedbackAuthor, nameVal); } catch (err) {}
      alertSlot.innerHTML = '';
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span><span>' + esc(t('feedback.submitting')) + '</span>';

      var payload = {
        name: nameVal,
        category: state.feedbackForm.type,
        section: state.feedbackForm.section,
        rating: state.feedbackForm.rating,
        message: msgVal,
        pageUrl: window.location.href,
        lang: state.lang
      };

      function finishSubmit(savedItem) {
        var localList = readJson(STORAGE.feedback, []);
        localList.unshift(savedItem);
        writeJson(STORAGE.feedback, localList.slice(0, 100));
        msgInput.value = '';
        charCount.textContent = '0 / 1000';
        state.feedbackForm.rating = 0;
        paintStars();
        alertSlot.innerHTML = '<div class="feedback-alert success">' + esc(t('feedback.successMsg')) + '</div>';
        submitBtn.disabled = false;
        submitBtn.innerHTML = svgIcon('send', 'ui-icon-sm') + '<span>' + esc(t('feedback.submit')) + '</span>';
        loadFeedbackList();
      }

      apiPost('/feedback', payload)
        .then(function (res) {
          finishSubmit((res && res.item) || Object.assign({
            id: 'fb_local_' + Date.now(),
            status: 'received',
            createdAt: new Date().toISOString()
          }, payload));
        })
        .catch(function () {
          finishSubmit(Object.assign({
            id: 'fb_local_' + Date.now(),
            status: 'received',
            createdAt: new Date().toISOString()
          }, payload));
        });
    });

    loadFeedbackList();
  }

  function loadFeedbackList() {
    var slot = document.getElementById('feedbackListSlot');
    if (!slot) return;

    function renderItems(items) {
      var filtered = state.feedbackFilter === 'all'
        ? items
        : items.filter(function (it) { return it.category === state.feedbackFilter; });

      if (!filtered.length) {
        slot.innerHTML = '<div class="state-box">' + esc(t('feedback.empty')) + '</div>';
        return;
      }

      var iconMap = { bug: 'bug', suggestion: 'sparkles', comment: 'message' };
      slot.innerHTML = '<div class="feedback-list">' + filtered.map(function (it) {
        var cat = ['bug', 'suggestion', 'comment'].indexOf(it.category) !== -1 ? it.category : 'comment';
        var secKey = 'feedback.sections.' + (it.section || 'general');
        var secLabel = t(secKey) !== secKey ? t(secKey) : (it.section || '');
        var starsHtml = it.rating
          ? '<span class="inline-icon-wrap" style="color:#f59e0b;gap:2px;">' +
              Array(Math.min(5, Math.max(0, Number(it.rating)))).fill(svgIcon('starFilled', 'ui-icon-sm')).join('') +
            '</span>'
          : '';
        return '<article class="feedback-card">' +
          '<div class="feedback-card-head">' +
            '<div class="feedback-author">' +
              '<span class="feedback-author-avatar">' + esc(getPlayerInitials(it.name)) + '</span>' +
              '<div>' +
                '<div style="font-weight:700;font-size:0.9rem;">' + esc(it.name) + '</div>' +
                '<div class="muted">' + esc(formatDateTime(it.createdAt)) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="feedback-badges">' +
              '<span class="fb-pill fb-pill-' + cat + '">' + svgIcon(iconMap[cat], 'ui-icon-sm') + esc(t('feedback.types.' + cat)) + '</span>' +
              (secLabel ? '<span class="fb-pill fb-pill-section">' + esc(secLabel) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<p class="feedback-message">' + esc(it.message) + '</p>' +
          '<div class="feedback-card-foot">' +
            '<span class="inline-icon-wrap accent">' + svgIcon('check', 'ui-icon-sm') + esc(t('feedback.statusReceived')) + '</span>' +
            starsHtml +
          '</div>' +
        '</article>';
      }).join('') + '</div>';
    }

    var localItems = readJson(STORAGE.feedback, []);
    var urlStr = buildApiUrl('/feedback');
    fetchWithTimeout(urlStr, isLocalStaticPreview ? 1800 : 8000)
      .then(function (r) { return r.ok ? r.json() : { items: [] }; })
      .then(function (res) {
        if (getRoute().name !== 'feedback') return;
        renderItems(mergeFeedbackLists(res && res.items, localItems));
      })
      .catch(function () {
        if (getRoute().name !== 'feedback') return;
        renderItems(localItems);
      });
  }

  function scrollToContactSection() {
    setMobileDrawerOpen(false);
    var sec = document.getElementById('contactSection');
    if (sec) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // --- Router ---
  function renderRoute() {
    clearPoll();
    closeAllDropdowns();
    setMobileDrawerOpen(false);
    document.title = t('brand.pageTitle') + ' | sportzone.uz';
    renderNavbar();
    renderFooter();

    var route = getRoute();
    if (route.name === 'settings') {
      var mainEl = document.getElementById('appMain');
      if (mainEl && !mainEl.innerHTML.trim()) {
        renderHomePage();
      }
      setTimeout(function () {
        if (state.user) openSettingsModal();
        else openAuthModal('login');
      }, 30);
      return;
    }
    if (route.name === 'contact') {
      var appMain = document.getElementById('appMain');
      if (appMain && !appMain.innerHTML.trim()) {
        renderHomePage();
      }
      setTimeout(scrollToContactSection, 40);
      return;
    }
    switch (route.name) {
      case 'live': renderLivePage(); break;
      case 'matches': renderMatchesPage(route); break;
      case 'leagues': renderLeaguesPage(); break;
      case 'national': renderNationalTeamsPage(route); break;
      case 'standings': renderStandingsPage(route); break;
      case 'news': renderNewsPage(route); break;
      case 'teams': renderTeamsPage(route); break;
      case 'team': renderTeamDetailPage(route); break;
      case 'match': renderMatchDetailPage(route); break;
      case 'feedback': renderFeedbackPage(); break;
      default: renderHomePage(); break;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderAll() {
    renderRoute();
  }

  // --- Bootstrap ---
  function init() {
    // Dropdown toggles
    function wireDropdown(btnId, menuId) {
      var btn = document.getElementById(btnId);
      var menu = document.getElementById(menuId);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var wasOpen = menu.classList.contains('open');
        closeAllDropdowns();
        if (!wasOpen) {
          menu.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    }
    wireDropdown('tzToggleBtn', 'tzMenu');
    wireDropdown('notifToggleBtn', 'notifMenu');
    wireDropdown('langToggleBtn', 'langMenu');

    var authBtn = document.getElementById('authTriggerBtn');
    var authMenu = document.getElementById('authMenu');
    if (authBtn && authMenu) {
      authBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!state.user) {
          closeAllDropdowns();
          openAuthModal('login');
          return;
        }
        var wasOpen = authMenu.classList.contains('open');
        closeAllDropdowns();
        if (!wasOpen) {
          authMenu.classList.add('open');
          authBtn.setAttribute('aria-expanded', 'true');
        }
      });
    }

    document.addEventListener('click', function (e) {
      var contactAnchor = e.target.closest('a[href="#contact"]');
      if (contactAnchor) {
        e.preventDefault();
        scrollToContactSection();
      }
      if (!e.target.closest('.dropdown-wrap')) closeAllDropdowns();
      if (!e.target.closest('#navbar')) setMobileDrawerOpen(false);
    });

    document.querySelectorAll('#langMenu [data-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLanguage(btn.getAttribute('data-lang'));
      });
    });

    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
    document.getElementById('mobileMenuBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      var drawer = document.getElementById('mobileDrawer');
      setMobileDrawerOpen(!drawer.classList.contains('open'));
    });

    // Modals
    document.getElementById('openSearchBtn').addEventListener('click', openSearchModal);
    document.getElementById('closeSearchBtn').addEventListener('click', closeSearchModal);
    document.getElementById('globalSearchInput').addEventListener('input', handleGlobalSearchInput);
    document.getElementById('searchModal').addEventListener('click', function (e) {
      if (e.target.id === 'searchModal') closeSearchModal();
    });
    document.getElementById('genericModal').addEventListener('click', function (e) {
      if (e.target.id === 'genericModal') closeGenericModal();
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        var modal = document.getElementById('searchModal');
        if (modal.classList.contains('hidden')) openSearchModal();
        else closeSearchModal();
      } else if (e.key === 'Escape') {
        closeSearchModal();
        closeGenericModal();
        closeAllDropdowns();
        setMobileDrawerOpen(false);
      }
    });

    window.addEventListener('hashchange', renderRoute);

    state.countdownTimer = setInterval(updateCountdowns, 1000);

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      renderFooter();
      renderNavbar();
    });
    if ('serviceWorker' in navigator && window.location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    }

    initFirebase();

    // Render immediately with default leagues, then refresh leagues in background
    renderRoute();

    apiGet('/leagues')
      .then(function (res) {
        if (res && Array.isArray(res.leagues) && res.leagues.length) {
          state.leagues = res.leagues;
          if (getRoute().name === 'home') {
            renderHomeLeagueStrip();
          }
        }
      })
      .catch(function () {});
  }

  document.addEventListener('DOMContentLoaded', init);
})();
