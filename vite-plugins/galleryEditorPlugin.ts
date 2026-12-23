import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const execFileAsync = promisify(execFile);

const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v']);
const OPTIMIZABLE_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg']);
const ALLOWED_MEDIA_EXTS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.avif',
  '.gif',
  '.svg',
  ...VIDEO_EXTS,
]);

// 2MB超のPNG/JPGはWebPへ軽量化
const IMAGE_OPTIMIZE_MIN_BYTES = 2 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 200 * 1024 * 1024; // 200MB上限（誤アップロードやディスク枯渇防止）
const LOCAL_HOST_RE = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

interface RawMetaPayload {
  title?: unknown;
  category?: unknown;
  year?: unknown;
  description?: unknown;
  tools?: unknown;
  alt?: unknown;
}

interface CleanGalleryMeta {
  title?: string;
  category?: string;
  year?: string;
  description?: string;
  tools?: string[];
  alt?: string;
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function isSafeSingleFilename(name: string): boolean {
  if (!name || name.length > 200) return false;
  if (name.includes('/') || name.includes('\\') || name.includes('..') || name.includes('\0')) {
    return false;
  }
  return path.basename(name) === name;
}

function isLocalRequest(req: IncomingMessage): boolean {
  const host = req.headers.host;
  if (!host || !LOCAL_HOST_RE.test(host)) {
    return false;
  }
  const origin = req.headers.origin;
  if (origin) {
    try {
      const parsed = new URL(origin);
      if (!LOCAL_HOST_RE.test(parsed.host)) {
        return false;
      }
    } catch {
      return false;
    }
  }
  return true;
}

function sanitizeUploadFilename(rawName: string): string {
  const base = path.basename(rawName).trim();
  return base
    .replace(/[<>:"/\\|?*\x00-\x1f]+/g, '-')
    .replace(/\s+/g, '_')
    .replace(/\.{2,}/g, '.');
}

function cleanMeta(raw: RawMetaPayload): CleanGalleryMeta {
  const result: CleanGalleryMeta = {};
  const strFields = ['title', 'category', 'year', 'description', 'alt'] as const;

  for (const field of strFields) {
    const val = raw[field];
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed) {
        result[field] = trimmed;
      }
    }
  }

  if (Array.isArray(raw.tools)) {
    const tools = raw.tools
      .filter((t): t is string => typeof t === 'string')
      .map((t) => t.trim())
      .filter(Boolean);
    if (tools.length > 0) {
      result.tools = tools;
    }
  }

  return result;
}

function readJsonBody(req: IncomingMessage, maxBytes = 1024 * 1024): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('リクエストサイズが大きすぎます'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('JSONの解析に失敗しました'));
      }
    });

    req.on('error', reject);
  });
}

async function resolveUniqueFilename(dir: string, filename: string): Promise<string> {
  const ext = path.extname(filename);
  const stem = filename.slice(0, filename.length - ext.length) || 'gallery-item';
  let candidate = `${stem}${ext}`;
  let suffix = 2;

  while (true) {
    try {
      await fsp.access(path.join(dir, candidate));
      candidate = `${stem}-${suffix}${ext}`;
      suffix += 1;
    } catch {
      return candidate;
    }
  }
}

function streamRequestToFile(
  req: IncomingMessage,
  destPath: string,
  maxBytes = MAX_UPLOAD_BYTES
): Promise<void> {
  return new Promise((resolve, reject) => {
    const ws = fs.createWriteStream(destPath);
    let settled = false;
    let total = 0;

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      req.unpipe(ws);
      ws.destroy();
      fsp.unlink(destPath).catch(() => {});
      reject(err);
    };

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        fail(new Error('アップロードサイズが上限（200MB）を超えています'));
        req.resume();
      }
    });

    req.on('aborted', () => fail(new Error('アップロードが中断されました')));
    req.on('error', fail);
    ws.on('error', fail);
    ws.on('finish', () => {
      if (settled) return;
      settled = true;
      resolve();
    });

    req.pipe(ws);
  });
}

async function writeFileAtomic(destPath: string, content: string): Promise<void> {
  const tempPath = `${destPath}.${process.pid}.${Date.now()}.tmp`;
  await fsp.writeFile(tempPath, content, 'utf8');
  try {
    await fsp.rename(tempPath, destPath);
  } catch (err) {
    await fsp.unlink(tempPath).catch(() => {});
    throw err;
  }
}

async function moveFileSafe(src: string, dest: string): Promise<void> {
  try {
    await fsp.rename(src, dest);
  } catch {
    await fsp.copyFile(src, dest);
    await fsp.unlink(src).catch(() => {});
  }
}

interface PosterCacheEntry {
  size: number;
  mtimeMs: number;
}

type PosterCache = Record<string, PosterCacheEntry>;

interface SyncLogger {
  info: (msg: string) => void;
  warn: (msg: string) => void;
}

const recentlyUploadedVideos = new Map<string, number>();
let ffmpegAvailableCache: boolean | null = null;

function normalizePathKey(filePath: string): string {
  return path.resolve(filePath).toLowerCase();
}

function getPosterCachePath(root: string): string {
  return path.resolve(root, 'node_modules/.cache/gallery-video-posters.json');
}

async function isFfmpegAvailable(): Promise<boolean> {
  if (ffmpegAvailableCache !== null) {
    return ffmpegAvailableCache;
  }
  try {
    await execFileAsync('ffmpeg', ['-version'], { windowsHide: true, timeout: 5_000 });
    ffmpegAvailableCache = true;
  } catch {
    ffmpegAvailableCache = false;
  }
  return ffmpegAvailableCache;
}

async function readPosterCache(cachePath: string): Promise<PosterCache> {
  try {
    const raw = await fsp.readFile(cachePath, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as PosterCache;
    }
  } catch {
    // キャッシュ未作成や破損時は空オブジェクトとして扱う
  }
  return {};
}

async function writePosterCache(cachePath: string, cache: PosterCache): Promise<void> {
  try {
    await fsp.mkdir(path.dirname(cachePath), { recursive: true });
    await writeFileAtomic(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
  } catch {
    // 読み取り専用環境などではキャッシュ保存をスキップ
  }
}

async function extractVideoPoster(videoPath: string, posterPath: string): Promise<boolean> {
  const tempPosterPath = path.join(
    os.tmpdir(),
    `gallery-poster-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`
  );

  const run = async (seekSeconds: string) => {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-ss',
        seekSeconds,
        '-i',
        videoPath,
        '-frames:v',
        '1',
        '-vf',
        "scale='min(960,iw)':-2",
        '-q:v',
        '4',
        tempPosterPath,
      ],
      { windowsHide: true, timeout: 30_000 }
    );
  };

  try {
    let extracted = false;
    try {
      await run('0.5');
      const stat = await fsp.stat(tempPosterPath);
      extracted = stat.size > 0;
    } catch {
      // 0.5秒未満の短い動画は先頭フレームで再試行
    }

    if (!extracted) {
      await run('0');
      const stat = await fsp.stat(tempPosterPath);
      extracted = stat.size > 0;
    }

    if (!extracted) {
      return false;
    }

    await fsp.mkdir(path.dirname(posterPath), { recursive: true });
    await moveFileSafe(tempPosterPath, posterPath);
    return true;
  } catch {
    return false;
  } finally {
    await fsp.unlink(tempPosterPath).catch(() => {});
  }
}

async function syncAllVideoPosters(root: string, logger?: SyncLogger): Promise<void> {
  const galleryDir = path.resolve(root, 'src/assets/gallery');
  const videosDir = path.join(galleryDir, 'videos');
  const postersDir = path.join(galleryDir, 'posters');
  const cachePath = getPosterCachePath(root);

  let entries: fs.Dirent[];
  try {
    entries = await fsp.readdir(videosDir, { withFileTypes: true });
  } catch {
    return;
  }

  const videoFiles = entries
    .filter((entry) => entry.isFile() && VIDEO_EXTS.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name);

  const cache = await readPosterCache(cachePath);
  const activeStems = new Set<string>();
  const nextCache: PosterCache = {};
  let warnedMissingFfmpeg = false;
  const isCi = Boolean(process.env.CI);

  for (const filename of videoFiles) {
    const ext = path.extname(filename);
    const stem = filename.slice(0, filename.length - ext.length);
    activeStems.add(stem.toLowerCase());

    const videoPath = path.join(videosDir, filename);
    const posterPath = path.join(postersDir, `${stem}.jpg`);

    const videoStat = await fsp.stat(videoPath).catch(() => null);
    if (!videoStat || videoStat.size === 0) continue;

    const posterStat = await fsp.stat(posterPath).catch(() => null);
    const cached = cache[filename];

    const needsRegen =
      !posterStat ||
      posterStat.size === 0 ||
      (!isCi && Boolean(cached) && (cached.size !== videoStat.size || cached.mtimeMs !== videoStat.mtimeMs)) ||
      (!isCi && !cached && Boolean(posterStat) && videoStat.mtimeMs > posterStat.mtimeMs + 1000);

    if (needsRegen) {
      if (!(await isFfmpegAvailable())) {
        if (!warnedMissingFfmpeg) {
          logger?.warn('[gallery-poster] ffmpeg が見つからないためポスター自動更新をスキップしました');
          warnedMissingFfmpeg = true;
        }
        continue;
      }

      const ok = await extractVideoPoster(videoPath, posterPath);
      if (ok) {
        nextCache[filename] = { size: videoStat.size, mtimeMs: videoStat.mtimeMs };
        logger?.info(`[gallery-poster] Updated posters/${stem}.jpg`);
      }
    } else {
      nextCache[filename] = { size: videoStat.size, mtimeMs: videoStat.mtimeMs };
    }
  }

  try {
    const posterEntries = await fsp.readdir(postersDir, { withFileTypes: true });
    for (const entry of posterEntries) {
      if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== '.jpg') continue;
      const stem = entry.name.slice(0, entry.name.length - 4);
      if (!activeStems.has(stem.toLowerCase())) {
        await fsp.unlink(path.join(postersDir, entry.name)).catch(() => {});
        logger?.info(`[gallery-poster] Removed orphaned posters/${entry.name}`);
      }
    }
  } catch {
    // posters ディレクトリ未作成時は無視
  }

  if (!isCi) {
    await writePosterCache(cachePath, nextCache);
  }
}

async function optimizeVideoWithFfmpeg(inputPath: string, outputPath: string): Promise<boolean> {
  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        inputPath,
        '-vf',
        "scale='trunc(min(1440,iw)/2)*2':-2",
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '25',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        outputPath,
      ],
      { windowsHide: true, timeout: 180_000 }
    );
    const stat = await fsp.stat(outputPath);
    return stat.size > 0;
  } catch {
    await fsp.unlink(outputPath).catch(() => {});
    return false;
  }
}

async function optimizeImageWithFfmpeg(inputPath: string, outputPath: string): Promise<boolean> {
  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        inputPath,
        '-vf',
        "scale='min(1920,iw)':-2",
        '-c:v',
        'libwebp',
        '-quality',
        '84',
        outputPath,
      ],
      { windowsHide: true, timeout: 60_000 }
    );
    const stat = await fsp.stat(outputPath);
    return stat.size > 0;
  } catch {
    await fsp.unlink(outputPath).catch(() => {});
    return false;
  }
}

export function videoPosterSyncPlugin(): Plugin {
  let root = process.cwd();
  let logger: SyncLogger | undefined;
  let initialSyncDone = false;

  return {
    name: 'gallery-video-poster-sync',
    configResolved(config) {
      root = config.root;
      logger = config.logger;
    },
    async buildStart() {
      if (initialSyncDone) return;
      initialSyncDone = true;
      await syncAllVideoPosters(root, logger);
    },
    configureServer(server) {
      const galleryDir = path.resolve(server.config.root, 'src/assets/gallery');
      const videosDir = path.join(galleryDir, 'videos');
      const postersDir = path.join(galleryDir, 'posters');
      const cachePath = getPosterCachePath(server.config.root);
      const normalizedVideosDir = normalizePathKey(videosDir);

      const debounceTimers = new Map<string, NodeJS.Timeout>();
      let taskQueue: Promise<void> = Promise.resolve();
      let warnedMissingFfmpeg = false;

      server.watcher.add(videosDir);

      const enqueue = (task: () => Promise<void>) => {
        const next = taskQueue.then(task);
        taskQueue = next.catch(() => {});
        return next;
      };

      const isDirectVideoFile = (filePath: string): boolean => {
        if (normalizePathKey(path.dirname(filePath)) !== normalizedVideosDir) {
          return false;
        }
        return VIDEO_EXTS.has(path.extname(filePath).toLowerCase());
      };

      const handleVideoAddOrChange = (filePath: string) => {
        if (!isDirectVideoFile(filePath)) return;

        const key = normalizePathKey(filePath);
        const uploadedAt = recentlyUploadedVideos.get(key);
        if (uploadedAt !== undefined && Date.now() - uploadedAt < 3_000) {
          recentlyUploadedVideos.delete(key);
          return;
        }

        const existingTimer = debounceTimers.get(key);
        if (existingTimer) {
          clearTimeout(existingTimer);
        }

        const timer = setTimeout(() => {
          debounceTimers.delete(key);
          void enqueue(async () => {
            const filename = path.basename(filePath);
            const ext = path.extname(filename);
            const stem = filename.slice(0, filename.length - ext.length);
            const posterPath = path.join(postersDir, `${stem}.jpg`);

            const videoStat = await fsp.stat(filePath).catch(() => null);
            if (!videoStat || videoStat.size === 0) return;

            if (!(await isFfmpegAvailable())) {
              if (!warnedMissingFfmpeg) {
                server.config.logger.warn(
                  '[gallery-poster] ffmpeg が見つからないためポスター自動更新をスキップしました'
                );
                warnedMissingFfmpeg = true;
              }
              return;
            }

            const ok = await extractVideoPoster(filePath, posterPath);
            if (!ok) return;

            const cache = await readPosterCache(cachePath);
            cache[filename] = { size: videoStat.size, mtimeMs: videoStat.mtimeMs };
            await writePosterCache(cachePath, cache);

            server.config.logger.info(`[gallery-poster] Updated posters/${stem}.jpg`);
            server.ws.send({ type: 'full-reload' });
          });
        }, 400);

        debounceTimers.set(key, timer);
      };

      const handleVideoUnlink = (filePath: string) => {
        if (!isDirectVideoFile(filePath)) return;

        const key = normalizePathKey(filePath);
        const existingTimer = debounceTimers.get(key);
        if (existingTimer) {
          clearTimeout(existingTimer);
          debounceTimers.delete(key);
        }

        void enqueue(async () => {
          const filename = path.basename(filePath);
          const ext = path.extname(filename);
          const stem = filename.slice(0, filename.length - ext.length);
          const lowerStem = stem.toLowerCase();

          let hasSiblingWithSameStem = false;
          try {
            const entries = await fsp.readdir(videosDir, { withFileTypes: true });
            hasSiblingWithSameStem = entries.some((entry) => {
              if (!entry.isFile()) return false;
              const entryExt = path.extname(entry.name);
              if (!VIDEO_EXTS.has(entryExt.toLowerCase())) return false;
              const entryStem = entry.name.slice(0, entry.name.length - entryExt.length);
              return entryStem.toLowerCase() === lowerStem;
            });
          } catch {
            // videos ディレクトリ削除時などは後続でポスター削除
          }

          const cache = await readPosterCache(cachePath);
          if (filename in cache) {
            delete cache[filename];
            await writePosterCache(cachePath, cache);
          }

          if (!hasSiblingWithSameStem) {
            const posterPath = path.join(postersDir, `${stem}.jpg`);
            try {
              await fsp.unlink(posterPath);
              server.config.logger.info(`[gallery-poster] Removed posters/${stem}.jpg`);
              server.ws.send({ type: 'full-reload' });
            } catch (err) {
              const code = (err as NodeJS.ErrnoException | undefined)?.code;
              if (code !== 'ENOENT') {
                server.config.logger.warn(`[gallery-poster] Failed to remove posters/${stem}.jpg`);
              }
            }
          }
        });
      };

      server.watcher.on('add', handleVideoAddOrChange);
      server.watcher.on('change', handleVideoAddOrChange);
      server.watcher.on('unlink', handleVideoUnlink);

      server.httpServer?.once('close', () => {
        for (const timer of debounceTimers.values()) {
          clearTimeout(timer);
        }
        debounceTimers.clear();
      });
    },
  };
}

export function galleryEditorPlugin(): Plugin {
  return {
    name: 'local-gallery-editor',
    apply: 'serve',
    configureServer(server) {
      const galleryDir = path.resolve(server.config.root, 'src/assets/gallery');
      const imagesDir = path.join(galleryDir, 'images');
      const videosDir = path.join(galleryDir, 'videos');
      const postersDir = path.join(galleryDir, 'posters');
      const metaFilePath = path.join(galleryDir, 'gallery-meta.json');
      // 連続保存時の Read-Modify-Write 競合を防ぐ直列キュー
      let metaWriteQueue: Promise<void> = Promise.resolve();

      async function existsInGallery(filename: string): Promise<boolean> {
        const candidates = [path.join(imagesDir, filename), path.join(videosDir, filename)];
        for (const candidate of candidates) {
          try {
            await fsp.access(candidate);
            return true;
          } catch {
            // 次の候補フォルダを確認
          }
        }
        return false;
      }

      server.middlewares.use('/__dev/gallery/meta', async (req, res) => {
        if (!isLocalRequest(req)) {
          sendJson(res, 403, { error: 'ローカルホスト以外からの編集操作は許可されていません' });
          return;
        }
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method Not Allowed' });
          return;
        }

        try {
          const body = (await readJsonBody(req)) as {
            filename?: unknown;
            meta?: RawMetaPayload;
          };

          if (typeof body.filename !== 'string' || !isSafeSingleFilename(body.filename)) {
            sendJson(res, 400, { error: 'ファイル名が不正です' });
            return;
          }

          const filename = body.filename;
          if (!(await existsInGallery(filename))) {
            sendJson(res, 404, { error: `対象ファイルが見つかりません: ${filename}` });
            return;
          }

          const cleaned = cleanMeta(body.meta ?? {});
          const writeTask = metaWriteQueue.then(async () => {
            let currentMap: Record<string, CleanGalleryMeta> = {};
            try {
              const rawText = await fsp.readFile(metaFilePath, 'utf8');
              currentMap = JSON.parse(rawText) as Record<string, CleanGalleryMeta>;
            } catch {
              currentMap = {};
            }

            if (Object.keys(cleaned).length > 0) {
              currentMap[filename] = cleaned;
            } else {
              delete currentMap[filename];
            }

            await fsp.mkdir(galleryDir, { recursive: true });
            await writeFileAtomic(metaFilePath, `${JSON.stringify(currentMap, null, 2)}\n`);
          });
          metaWriteQueue = writeTask.catch(() => {});
          await writeTask;

          sendJson(res, 200, { ok: true, filename, meta: cleaned });
        } catch (err) {
          const message = err instanceof Error ? err.message : '保存に失敗しました';
          sendJson(res, 500, { error: message });
        }
      });

      server.middlewares.use('/__dev/gallery/upload', async (req, res) => {
        if (!isLocalRequest(req)) {
          sendJson(res, 403, { error: 'ローカルホスト以外からのアップロードは許可されていません' });
          return;
        }
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method Not Allowed' });
          return;
        }

        const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'portfolio-gallery-'));
        try {
          const url = new URL(req.url ?? '', 'http://localhost');
          const rawFilename = url.searchParams.get('filename') ?? '';
          const shouldOptimize = url.searchParams.get('optimize') !== '0';
          const sanitized = sanitizeUploadFilename(rawFilename);

          if (!isSafeSingleFilename(sanitized)) {
            sendJson(res, 400, { error: 'アップロードするファイル名が不正です' });
            return;
          }

          const ext = path.extname(sanitized).toLowerCase();
          if (!ALLOWED_MEDIA_EXTS.has(ext)) {
            sendJson(res, 400, {
              error: `非対応のファイル形式です（${ext || '拡張子なし'}）`,
            });
            return;
          }

          const rawTempPath = path.join(tempDir, sanitized);
          await streamRequestToFile(req, rawTempPath);

          const originalStat = await fsp.stat(rawTempPath);
          const originalSize = originalStat.size;
          const stem = sanitized.slice(0, sanitized.length - ext.length) || 'gallery-item';

          let sourceToSave = rawTempPath;
          let targetFilename = sanitized;
          let optimized = false;

          if (shouldOptimize && VIDEO_EXTS.has(ext)) {
            const optimizedPath = path.join(tempDir, `${stem}.mp4`);
            const ok = await optimizeVideoWithFfmpeg(rawTempPath, optimizedPath);
            if (ok) {
              sourceToSave = optimizedPath;
              targetFilename = `${stem}.mp4`;
              optimized = true;
            }
          } else if (
            shouldOptimize &&
            OPTIMIZABLE_IMAGE_EXTS.has(ext) &&
            originalSize >= IMAGE_OPTIMIZE_MIN_BYTES
          ) {
            const optimizedPath = path.join(tempDir, `${stem}.webp`);
            const ok = await optimizeImageWithFfmpeg(rawTempPath, optimizedPath);
            if (ok) {
              const optStat = await fsp.stat(optimizedPath);
              if (optStat.size < originalSize) {
                sourceToSave = optimizedPath;
                targetFilename = `${stem}.webp`;
                optimized = true;
              }
            }
          }

          const targetExt = path.extname(targetFilename).toLowerCase();
          const targetDir = VIDEO_EXTS.has(targetExt) ? videosDir : imagesDir;
          await fsp.mkdir(targetDir, { recursive: true });
          const uniqueFilename = await resolveUniqueFilename(targetDir, targetFilename);
          const destPath = path.join(targetDir, uniqueFilename);

          const finalExt = path.extname(uniqueFilename).toLowerCase();
          if (VIDEO_EXTS.has(finalExt)) {
            recentlyUploadedVideos.set(normalizePathKey(destPath), Date.now());
          }

          await moveFileSafe(sourceToSave, destPath);
          const savedStat = await fsp.stat(destPath);

          // 動画のみ一覧のドラッグ軽量化・即時表示のためサムネイル画像を自動生成（画像は元ファイルをそのまま使用）
          const finalStem = uniqueFilename.slice(0, uniqueFilename.length - finalExt.length);
          if (VIDEO_EXTS.has(finalExt)) {
            await fsp.mkdir(postersDir, { recursive: true });
            const ok = await extractVideoPoster(destPath, path.join(postersDir, `${finalStem}.jpg`));
            if (ok) {
              const cachePath = getPosterCachePath(server.config.root);
              const cache = await readPosterCache(cachePath);
              cache[uniqueFilename] = { size: savedStat.size, mtimeMs: savedStat.mtimeMs };
              await writePosterCache(cachePath, cache);
            }
          }

          sendJson(res, 200, {
            ok: true,
            filename: uniqueFilename,
            originalSize,
            savedSize: savedStat.size,
            optimized,
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'アップロードに失敗しました';
          sendJson(res, 500, { error: message });
        } finally {
          await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
        }
      });
    },
  };
}
