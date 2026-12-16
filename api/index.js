import { dispatchApiRequest } from '../lib/sport-api.js';

function setCorsHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    const query = { ...(req.query || {}) };
    const pathParam = query.__path;
    delete query.__path;

    let rawPath = '';
    if (Array.isArray(pathParam)) {
      rawPath = pathParam.join('/');
    } else if (typeof pathParam === 'string') {
      rawPath = pathParam;
    } else if (typeof req.url === 'string') {
      rawPath = req.url.split('?')[0].replace(/^\/api\/?/, '');
    }

    let parsedBody = undefined;
    if (req.method === 'POST' && req.body !== undefined && req.body !== '') {
      if (typeof req.body === 'string') {
        try {
          parsedBody = JSON.parse(req.body);
        } catch {
          return res.status(400).json({ error: 'Invalid JSON body' });
        }
      } else {
        parsedBody = req.body;
      }
    }

    const result = await dispatchApiRequest(rawPath, query, {
      method: req.method || 'GET',
      body: parsedBody
    });

    return res.status(result.status).json(result.body);
  } catch (err) {
    return res.status(502).json({ error: err?.message || 'Upstream request failed' });
  }
}
