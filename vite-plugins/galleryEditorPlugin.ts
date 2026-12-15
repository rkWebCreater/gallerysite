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

// 2MB超のPNG/JPGはWebPへ軽量化、150KB超の画像は一覧用軽量サムネイルも自動生成
const IMAGE_OPTIMIZE_MIN_BYTES = 2 * 1024 * 1024;
const IMAGE_THUMB_MIN_BYTES = 150 * 1024;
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

async function extractImageThumb(imagePath: string, thumbPath: string): Promise<boolean> {
  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        imagePath,
        '-vf',
        "scale='min(640,iw)':-2,crop=iw:'min(ih,480)':0:0",
        '-q:v',
        '4',
        thumbPath,
      ],
      { windowsHide: true, timeout: 30_000 }
    );
    const stat = await fsp.stat(thumbPath);
    return stat.size > 0;
  } catch {
    await fsp.unlink(thumbPath).catch(() => {});
    return false;
  }
}

async function extractVideoPoster(videoPath: string, posterPath: string): Promise<boolean> {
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
        posterPath,
      ],
      { windowsHide: true, timeout: 30_000 }
    );
  };

  try {
    await run('0.5');
    const stat = await fsp.stat(posterPath);
    if (stat.size > 0) return true;
  } catch {
    // 0.5秒未満の短い動画は先頭フレームで再試行
  }

  try {
    await run('0');
    const stat = await fsp.stat(posterPath);
    return stat.size > 0;
  } catch {
    await fsp.unlink(posterPath).catch(() => {});
    return false;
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

          await moveFileSafe(sourceToSave, destPath);
          const savedStat = await fsp.stat(destPath);

          // 動画や大容量画像は一覧のドラッグ軽量化・即時表示のためサムネイル画像も自動生成
          const finalExt = path.extname(uniqueFilename).toLowerCase();
          const finalStem = uniqueFilename.slice(0, uniqueFilename.length - finalExt.length);
          if (VIDEO_EXTS.has(finalExt)) {
            await fsp.mkdir(postersDir, { recursive: true });
            await extractVideoPoster(destPath, path.join(postersDir, `${finalStem}.jpg`));
          } else if (
            finalExt !== '.svg' &&
            finalExt !== '.gif' &&
            savedStat.size >= IMAGE_THUMB_MIN_BYTES
          ) {
            await fsp.mkdir(postersDir, { recursive: true });
            await extractImageThumb(destPath, path.join(postersDir, `${finalStem}.jpg`));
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
