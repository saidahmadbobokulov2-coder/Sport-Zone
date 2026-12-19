import { dispatchApiRequest } from '../../lib/sport-api.js';

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  try {
    const rawPath = (event.path || '')
      .replace(/^\/\.netlify\/functions\/api\/?/, '')
      .replace(/^\/api\/?/, '');
    let parsedBody = undefined;
    if (event.httpMethod === 'POST' && event.body) {
      try {
        parsedBody = JSON.parse(event.body);
      } catch {
        return {
          statusCode: 400,
          headers: CORS_HEADERS,
          body: JSON.stringify({ error: 'Invalid JSON body' })
        };
      }
    }
    const result = await dispatchApiRequest(rawPath, event.queryStringParameters || {}, {
      method: event.httpMethod || 'GET',
      body: parsedBody
    });
    return {
      statusCode: result.status,
      headers: CORS_HEADERS,
      body: JSON.stringify(result.body)
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: err?.message || 'Upstream request failed' })
    };
  }
}
