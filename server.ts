import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { DEFAULT_PORTFOLIO, sanitizePortfolio } from './src/data/defaultPortfolio.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;

interface StoredAdminAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

const attemptBuckets = new Map<string, { count: number; resetAt: number }>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readPortfolioFromDisk() {
  ensureDataDir();
  if (!fs.existsSync(PORTFOLIO_FILE)) {
    fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(DEFAULT_PORTFOLIO, null, 2), 'utf8');
    return DEFAULT_PORTFOLIO;
  }
  try {
    const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf8');
    return sanitizePortfolio(JSON.parse(raw));
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

function writePortfolioToDisk(data: unknown) {
  ensureDataDir();
  const sanitized = sanitizePortfolio(data);
  const tmpFile = `${PORTFOLIO_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(sanitized, null, 2), 'utf8');
  fs.renameSync(tmpFile, PORTFOLIO_FILE);
  return sanitized;
}

function getEnvPasscode(): string {
  return (process.env.PORTFOLIO_ADMIN_PASSCODE || '').trim();
}

function readAuthFromDisk(): StoredAdminAuth | null {
  if (!fs.existsSync(AUTH_FILE)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as Partial<StoredAdminAuth>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString()
      };
    }
    return null;
  } catch {
    return null;
  }
}

function constantTimeDigestCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptPasscode(passcode: string, stored: StoredAdminAuth): boolean {
  const derived = crypto.scryptSync(passcode, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'portfolio-owner',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex')
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as { exp?: number };
    return typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = attemptBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    attemptBuckets.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (bucket.count >= 10) {
    return false;
  }
  bucket.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/portfolio', (_req, res) => {
    const portfolio = readPortfolioFromDisk();
    res.json(portfolio);
  });

  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = getEnvPasscode();
    const diskAuth = readAuthFromDisk();
    res.json({
      configured: Boolean(envPasscode) || Boolean(diskAuth),
      usingEnvPasscode: Boolean(envPasscode)
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      res.status(409).json({ error: 'Passcode is already configured via environment secret.' });
      return;
    }
    if (readAuthFromDisk()) {
      res.status(409).json({ error: 'Passcode has already been claimed.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }
    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    const record: StoredAdminAuth = {
      salt,
      hash,
      claimedAt: new Date().toISOString()
    };
    try {
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { encoding: 'utf8', flag: 'wx' });
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'EEXIST') {
        res.status(409).json({ error: 'Passcode has already been claimed.' });
        return;
      }
      throw err;
    }
    res.json({ token: signToken() });
  });

  app.post('/api/admin/change-passcode', (req, res) => {
    if (!verifyToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized or expired session.' });
      return;
    }
    const clientIp = req.ip || 'local';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      res.status(409).json({
        error: 'Passcode is controlled by PORTFOLIO_ADMIN_PASSCODE in environment secrets.'
      });
      return;
    }

    const currentPasscode =
      typeof req.body?.currentPasscode === 'string' ? req.body.currentPasscode.trim() : '';
    const newPasscode =
      typeof req.body?.newPasscode === 'string' ? req.body.newPasscode.trim() : '';

    if (!currentPasscode) {
      res.status(400).json({ error: 'Current passcode is required.' });
      return;
    }
    if (newPasscode.length < 6 || newPasscode.length > 128) {
      res.status(400).json({ error: 'New passcode must be between 6 and 128 characters.' });
      return;
    }

    const diskAuth = readAuthFromDisk();
    if (!diskAuth) {
      res.status(409).json({ error: 'No saved passcode found. Refresh and claim a passcode first.' });
      return;
    }
    if (!verifyScryptPasscode(currentPasscode, diskAuth)) {
      res.status(403).json({ error: 'Current passcode is incorrect.' });
      return;
    }

    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(newPasscode, salt, 64).toString('hex');
    const record: StoredAdminAuth = {
      salt,
      hash,
      claimedAt: new Date().toISOString()
    };
    const tmpAuthFile = `${AUTH_FILE}.tmp`;
    fs.writeFileSync(tmpAuthFile, JSON.stringify(record, null, 2), 'utf8');
    fs.renameSync(tmpAuthFile, AUTH_FILE);

    res.json({ ok: true, token: signToken() });
  });

  app.post('/api/admin/verify', (req, res) => {
    const clientIp = req.ip || 'local';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      if (!constantTimeDigestCompare(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid passcode.' });
        return;
      }
      res.json({ token: signToken() });
      return;
    }

    const diskAuth = readAuthFromDisk();
    if (!diskAuth) {
      res.status(409).json({ error: 'No passcode configured yet. Claim your passcode first.' });
      return;
    }
    if (!verifyScryptPasscode(passcode, diskAuth)) {
      res.status(401).json({ error: 'Invalid passcode.' });
      return;
    }
    res.json({ token: signToken() });
  });

  app.put('/api/portfolio', (req, res) => {
    if (!verifyToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized or expired session.' });
      return;
    }
    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }
    const saved = writePortfolioToDisk(req.body);
    res.json(saved);
  });

  app.post('/api/portfolio/reset', (req, res) => {
    if (!verifyToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized or expired session.' });
      return;
    }
    const reset = writePortfolioToDisk(DEFAULT_PORTFOLIO);
    res.json(reset);
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
