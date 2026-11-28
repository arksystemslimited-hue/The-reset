import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn, ChildProcess } from 'child_process';
import { renderOgCardPng } from './server-og.ts';
import { resolveArticleForSeo, getRouteSeoAsync } from './server-seo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_SNAPSHOTS_DIR = path.join(__dirname, 'data', 'snapshots');
const PUBLIC_SNAPSHOTS_DIR = path.join(__dirname, 'public', 'snapshots');

const CHROMIUM_CANDIDATES = [
  process.env.CHROMIUM_PATH,
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].filter(Boolean) as string[];

function findChromiumBinary(): string | null {
  for (const p of CHROMIUM_CANDIDATES) {
    try {
      if (fs.existsSync(p)) return p;
    } catch {
      // ignore
    }
  }
  return null;
}

export function normalizeSnapshotPath(rawPath: string): string {
  const withoutQuery = String(rawPath || '/').split('?')[0].split('#')[0].trim();
  const collapsed = withoutQuery.replace(/\/+/g, '/');
  let clean = collapsed === '/' ? '/' : collapsed.replace(/\/$/, '') || '/';

  if (clean === '/programme' || clean === '/experiences') clean = '/programmes';
  if (clean === '/organisations') clean = '/institutional';

  // Private or API routes map back to homepage snapshot
  if (
    clean.startsWith('/admin') ||
    clean.startsWith('/companion') ||
    clean.startsWith('/api')
  ) {
    return '/';
  }

  return clean;
}

export function getSnapshotKey(normalizedPath: string): string {
  const clean = normalizeSnapshotPath(normalizedPath);
  if (clean === '/') return 'home';
  if (clean.startsWith('/insights/')) {
    const slug = decodeURIComponent(clean.replace('/insights/', ''));
    const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'article';
    return `article__${safeSlug}`;
  }
  return clean.slice(1).replace(/[^a-zA-Z0-9_-]/g, '__').slice(0, 120) || 'home';
}

export function invalidateSnapshotCache(targetPath: string) {
  const key = getSnapshotKey(targetPath);
  memoryCache.delete(key);
  try {
    const diskPath = path.join(DATA_SNAPSHOTS_DIR, `${key}.png`);
    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }
  } catch {
    // ignore
  }
}

const memoryCache = new Map<string, { buf: Buffer; createdAt: number }>();
const SNAPSHOT_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Persistent lazy Chromium CDP manager
let cdpProcess: ChildProcess | null = null;
let cdpPort: number | null = null;
let cdpBootPromise: Promise<number | null> | null = null;

async function ensureCdpBrowser(): Promise<number | null> {
  if (cdpProcess && !cdpProcess.killed && cdpProcess.exitCode === null && cdpPort) {
    return cdpPort;
  }
  if (cdpBootPromise) return cdpBootPromise;

  const bin = findChromiumBinary();
  if (!bin) return null;

  cdpBootPromise = new Promise<number | null>((resolve) => {
    const userDataDir = '/tmp/thereset-snap-cdp';
    try {
      if (!fs.existsSync(userDataDir)) fs.mkdirSync(userDataDir, { recursive: true });
    } catch {
      // ignore
    }

    const proc = spawn(
      bin,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--disable-background-networking',
        '--disable-default-apps',
        '--disable-extensions',
        '--mute-audio',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        '--window-size=1200,630',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );

    let settled = false;
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          proc.kill();
        } catch {}
        cdpBootPromise = null;
        resolve(null);
      }
    }, 8000);

    const onData = (chunk: Buffer) => {
      const text = chunk.toString('utf-8');
      const match = text.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//i);
      if (match && !settled) {
        settled = true;
        clearTimeout(timeout);
        cdpProcess = proc;
        cdpPort = parseInt(match[1], 10);
        cdpBootPromise = null;
        resolve(cdpPort);
      }
    };

    proc.stderr?.on('data', onData);
    proc.stdout?.on('data', onData);
    proc.on('exit', () => {
      if (cdpProcess === proc) {
        cdpProcess = null;
        cdpPort = null;
      }
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        cdpBootPromise = null;
        resolve(null);
      }
    });
  });

  return cdpBootPromise;
}

class CdpSession {
  private ws: WebSocket;
  private nextId = 1;
  private pending = new Map<number, { resolve: (val: any) => void; reject: (err: any) => void }>();

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(String(event.data));
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id)!;
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || 'CDP error'));
          else resolve(msg.result);
        }
      } catch {
        // ignore
      }
    });
    ws.addEventListener('close', () => {
      for (const { reject } of this.pending.values()) {
        reject(new Error('CDP socket closed'));
      }
      this.pending.clear();
    });
  }

  static async connect(wsUrl: string): Promise<CdpSession> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      const timer = setTimeout(() => {
        try {
          ws.close();
        } catch {}
        reject(new Error('CDP WebSocket connect timeout'));
      }, 4000);
      ws.addEventListener('open', () => {
        clearTimeout(timer);
        resolve(new CdpSession(ws));
      });
      ws.addEventListener('error', (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });
  }

  send(method: string, params: Record<string, any> = {}): Promise<any> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout on ${method}`));
      }, 9000);
      this.pending.set(id, {
        resolve: (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

async function captureViaCdp(targetUrl: string): Promise<Buffer | null> {
  const debugPort = await ensureCdpBrowser();
  if (!debugPort) return null;

  let targetId = '';
  let session: CdpSession | null = null;
  try {
    const newTargetRes = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, {
      method: 'PUT',
      signal: AbortSignal.timeout(4000),
    });
    if (!newTargetRes.ok) return null;
    const targetInfo = (await newTargetRes.json()) as { id: string; webSocketDebuggerUrl: string };
    targetId = targetInfo.id;

    session = await CdpSession.connect(targetInfo.webSocketDebuggerUrl);
    await session.send('Page.enable');
    await session.send('Emulation.setDeviceMetricsOverride', {
      width: 1200,
      height: 630,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await session.send('Page.navigate', { url: targetUrl });

    // Wait for React mount, async article resolution, fonts, and paint settle
    const startMs = Date.now();
    while (Date.now() - startMs < 9000) {
      const evalRes = await session.send('Runtime.evaluate', {
        returnByValue: true,
        awaitPromise: true,
        expression: `
          (async () => {
            if (document.readyState !== 'complete') return { ready: false };
            const root = document.getElementById('root');
            const text = (root && root.innerText ? root.innerText : '').trim();
            if (text.length < 40) return { ready: false };
            if (text.includes('Loading article from The Commons')) return { ready: false };
            if (document.fonts && document.fonts.ready) {
              try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch {}
            }
            const imgs = Array.from(document.querySelectorAll('img')).slice(0, 8);
            const allImgsDone = imgs.every(img => img.complete);
            return { ready: allImgsDone };
          })()
        `,
      });
      if (evalRes?.result?.value?.ready) break;
      await new Promise((r) => setTimeout(r, 180));
    }

    // Brief final animation & paint settle (scroll top to ensure clean framing)
    await session.send('Runtime.evaluate', {
      expression: 'window.scrollTo(0, 0);',
    });
    await new Promise((r) => setTimeout(r, 380));

    const shot = await session.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
    });
    if (!shot?.data) return null;
    return Buffer.from(shot.data, 'base64');
  } catch (err) {
    console.warn('CDP page snapshot notice:', (err as Error)?.message);
    return null;
  } finally {
    session?.close();
    if (targetId && debugPort) {
      fetch(`http://127.0.0.1:${debugPort}/json/close/${targetId}`, {
        signal: AbortSignal.timeout(1500),
      }).catch(() => {});
    }
  }
}

async function captureViaCli(targetUrl: string): Promise<Buffer | null> {
  const bin = findChromiumBinary();
  if (!bin) return null;
  const tmpFile = `/tmp/thereset_snap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.png`;
  try {
    await new Promise<void>((resolve, reject) => {
      const proc = spawn(
        bin,
        [
          '--headless=new',
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--hide-scrollbars',
          '--window-size=1200,630',
          '--virtual-time-budget=4000',
          `--screenshot=${tmpFile}`,
          targetUrl,
        ],
        { stdio: 'ignore' }
      );
      const timer = setTimeout(() => {
        try {
          proc.kill();
        } catch {}
        reject(new Error('CLI screenshot timeout'));
      }, 12000);
      proc.on('exit', (code) => {
        clearTimeout(timer);
        if (code === 0 && fs.existsSync(tmpFile)) resolve();
        else reject(new Error(`CLI screenshot exited ${code}`));
      });
      proc.on('error', (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });
    return fs.readFileSync(tmpFile);
  } catch {
    return null;
  } finally {
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {}
  }
}

// Serialized capture queue so concurrent crawler hits share in-flight work
const inflightCaptures = new Map<string, Promise<Buffer>>();
let queueTail: Promise<void> = Promise.resolve();

function enqueueCapture<T>(task: () => Promise<T>): Promise<T> {
  const run = queueTail.then(task, task);
  queueTail = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export async function getOrCapturePageSnapshot(
  rawPath: string,
  localServerPort: number,
  options?: { forceRefresh?: boolean }
): Promise<{ buffer: Buffer; source: 'memory' | 'disk' | 'static' | 'live' | 'fallback'; key: string }> {
  const normalizedPath = normalizeSnapshotPath(rawPath);
  const key = getSnapshotKey(normalizedPath);
  const forceRefresh = Boolean(options?.forceRefresh);

  if (!forceRefresh) {
    // 1. In-memory cache
    const mem = memoryCache.get(key);
    if (mem && Date.now() - mem.createdAt < SNAPSHOT_TTL_MS) {
      return { buffer: mem.buf, source: 'memory', key };
    }

    // 2. Writable runtime snapshot cache (data/snapshots)
    const diskPath = path.join(DATA_SNAPSHOTS_DIR, `${key}.png`);
    try {
      if (fs.existsSync(diskPath)) {
        const stat = fs.statSync(diskPath);
        if (Date.now() - stat.mtimeMs < SNAPSHOT_TTL_MS && stat.size > 1024) {
          const buf = fs.readFileSync(diskPath);
          memoryCache.set(key, { buf, createdAt: Date.now() });
          return { buffer: buf, source: 'disk', key };
        }
      }
    } catch {
      // ignore
    }

    // 3. Committed pre-rendered page snapshots (public/snapshots)
    const staticPath = path.join(PUBLIC_SNAPSHOTS_DIR, `${key}.png`);
    try {
      if (fs.existsSync(staticPath)) {
        const stat = fs.statSync(staticPath);
        if (stat.size > 1024) {
          const buf = fs.readFileSync(staticPath);
          memoryCache.set(key, { buf, createdAt: Date.now() });
          return { buffer: buf, source: 'static', key };
        }
      }
    } catch {
      // ignore
    }
  }

  // Deduplicate concurrent captures for the same route
  const existingInflight = inflightCaptures.get(key);
  if (existingInflight && !forceRefresh) {
    const buf = await existingInflight;
    return { buffer: buf, source: 'live', key };
  }

  const capturePromise = enqueueCapture(async (): Promise<Buffer> => {
    const targetUrl = `http://127.0.0.1:${localServerPort}${normalizedPath}${
      normalizedPath.includes('?') ? '&' : '?'
    }snapshot=1`;

    let pngBuf = await captureViaCdp(targetUrl);
    if (!pngBuf) {
      pngBuf = await captureViaCli(targetUrl);
    }

    if (pngBuf && pngBuf.length > 1024) {
      try {
        if (!fs.existsSync(DATA_SNAPSHOTS_DIR)) {
          fs.mkdirSync(DATA_SNAPSHOTS_DIR, { recursive: true });
        }
        fs.writeFileSync(path.join(DATA_SNAPSHOTS_DIR, `${key}.png`), pngBuf);
      } catch {
        // ignore disk write issues
      }
      memoryCache.set(key, { buf: pngBuf, createdAt: Date.now() });
      return pngBuf;
    }

    // Editorial SVG->PNG fallback if Chromium unavailable
    if (normalizedPath.startsWith('/insights/')) {
      const slug = normalizedPath.replace('/insights/', '');
      const article = await resolveArticleForSeo(slug);
      if (article) {
        return renderOgCardPng(`fallback:${key}`, {
          kind: 'article',
          kicker: 'THE RESET · THE COMMONS',
          category: article.category || 'Reflection',
          title: article.title,
          summary: article.summary || article.metaDescription,
          metaLeft: `${article.author?.name || 'The Reset Editorial Team'} · ${article.readingTimeMinutes || 5} min read`,
          metaRight: 'thereset.co.ke',
        });
      }
    }

    const seo = await getRouteSeoAsync(normalizedPath, 'https://thereset.co.ke');
    return renderOgCardPng(`fallback:${key}`, {
      kind: 'content',
      kicker: 'THE RESET · A SPACE FOR BECOMING',
      category: normalizedPath === '/' ? 'Official Home' : normalizedPath.slice(1).toUpperCase(),
      title: seo.title,
      summary: seo.description,
      metaLeft: 'GROW · DISCOVER · CONNECT · MOVE',
      metaRight: 'thereset.co.ke',
    });
  });

  inflightCaptures.set(key, capturePromise);
  try {
    const buf = await capturePromise;
    return { buffer: buf, source: 'live', key };
  } finally {
    inflightCaptures.delete(key);
  }
}
