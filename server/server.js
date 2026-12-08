
// Video Downloader API gateway (Node 20+, Express).
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const dir = path.dirname(fileURLToPath(import.meta.url));
const { PORT = 3000, ALLOWED_ORIGINS = '', PROVIDER_API_URL, PROVIDER_API_KEY, CONTACT_WEBHOOK_URL } = process.env;

const HOSTS = {
  youtube: ['youtube.com', 'youtu.be'],
  tiktok: ['tiktok.com'],
  instagram: ['instagram.com'],
  facebook: ['facebook.com', 'fb.watch', 'fb.com']
};

const OEMBED = {
  youtube: u => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(u)}`,
  tiktok: u => `https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}`
};

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'", 'https://fonts.googleapis.com'],
  fontSrc: ['https://fonts.gstatic.com'],
  imgSrc: ["'self'", 'https:', 'data:', 'blob:'],
  connectSrc: ["'self'", 'https:'],
  mediaSrc: ["'self'", 'https:']
} } }));

const origins = ALLOWED_ORIGINS.split(',').map(s => s.trim()).filter(Boolean);
app.use('/api', cors({ origin: origins.length ? origins : false }));
app.use(express.json({ limit: '10kb' }));
app.use('/api', rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a minute.' }
}));

function validate(raw) {
  if (typeof raw !== 'string' || raw.length > 2048) return null;
  let u;
  try { u = new URL(raw); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
  const h = u.hostname.toLowerCase().replace(/^www\./, '');
  const platform = Object.keys(HOSTS).find(k =>
    HOSTS[k].some(d => h === d || h.endsWith('.' + d))
  );
  return platform ? { platform, url: u.href } : null;
}

async function getJson(url, opts = {}) {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

app.post('/api/info', async (req, res) => {
  const v = validate(req.body?.url);
  if (!v) return res.status(400).json({ error: 'Unsupported or invalid link.' });

  const out = {
    platform: v.platform,
    title: '',
    author: '',
    thumbnail: '',
    formats: []
  };

  if (OEMBED[v.platform]) {
    try {
      const o = await getJson(OEMBED[v.platform](v.url));
      Object.assign(out, {
        title: o.title || '',
        author: o.author_name || '',
        thumbnail: o.thumbnail_url || ''
      });
    } catch {}
  }

  if (!PROVIDER_API_URL || !PROVIDER_API_KEY) {
    out.notice = 'No licensed download provider is configured on this server, so only the preview is shown.';
    return res.json(out);
  }

  try {
    const p = await getJson(PROVIDER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${PROVIDER_API_KEY}`
      },
      body: JSON.stringify({ url: v.url })
    });

    out.title ||= p.title || '';
    out.author ||= p.author || '';
    out.thumbnail ||= p.thumbnail || '';
    out.formats = (Array.isArray(p.formats) ? p.formats : [])
      .filter(f => typeof f?.url === 'string' && f.url.startsWith('https://'))
      .slice(0, 12)
      .map(f => ({
        label: String(f.label || 'Video').slice(0, 40),
        url: f.url,
        size: f.size ? String(f.size).slice(0, 20) : '',
        ext: /^[a-z0-9]{2,4}$/i.test(f.ext) ? f.ext : 'mp4'
      }));

    if (!out.formats.length) {
      out.notice = 'The service returned no downloadable formats for this video.';
    }
    res.json(out);
  } catch {
    res.status(502).json({
      error: 'The download service is unavailable or refused this link.'
    });
  }
});

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body || {};

  if (
    [name, email, message].some(x => typeof x !== 'string' || !x.trim()) ||
    !/^\S+@\S+\.\S+$/.test(email)
  ) {
    return res.status(400).json({ error: 'Invalid form.' });
  }

  if (!CONTACT_WEBHOOK_URL) {
    return res.status(503).json({ error: 'Contact is not configured.' });
  }

  try {
    await fetch(CONTACT_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `Contact from ${name.slice(0, 80)} <${email.slice(0, 120)}>:\n${message.slice(0, 1500)}`
      }),
      signal: AbortSignal.timeout(8000)
    });
    res.json({ ok: true });
  } catch {
    res.status(502).json({ error: 'Could not deliver message.' });
  }
});

for (const f of ['style.css', 'script.js']) {
  app.get('/' + f, (_, r) => r.sendFile(path.join(dir, '..', f)));
}

app.get('/', (_, r) => r.sendFile(path.join(dir, '..', 'index.html')));

app.listen(PORT, () => console.log(`Video Downloader on http://localhost:${PORT}`));
