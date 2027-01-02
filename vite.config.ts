import process from 'node:process';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { galleryEditorPlugin, videoPosterSyncPlugin } from './vite-plugins/galleryEditorPlugin';

function resolveSiteUrl(): string | null {
  const candidates = [
    process.env.VITE_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    process.env.URL,
    process.env.CF_PAGES_URL,
  ];

  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (!trimmed) continue;

    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withProtocol);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      const pathname = parsed.pathname.replace(/\/+$/, '');
      return `${parsed.origin}${pathname}`;
    } catch {
      continue;
    }
  }

  return null;
}

/** 公開URLが環境変数で提供されているビルド環境では OGP 画像・URL・canonical を絶対URLへ変換する */
function ogMetaUrlPlugin(): Plugin {
  return {
    name: 'rk-og-meta-url',
    transformIndexHtml(html) {
      const siteUrl = resolveSiteUrl();
      if (!siteUrl) return html;

      const updatedHtml = html.replaceAll('content="/og-image.png"', `content="${siteUrl}/og-image.png"`);
      const hasOgUrl = /property=["']og:url["']/i.test(updatedHtml);
      const hasCanonical = /rel=["']canonical["']/i.test(updatedHtml);

      const tags: Array<{
        tag: string;
        attrs: Record<string, string>;
        injectTo: 'head';
      }> = [];

      if (!hasOgUrl) {
        tags.push({
          tag: 'meta',
          attrs: { property: 'og:url', content: `${siteUrl}/` },
          injectTo: 'head',
        });
      }

      if (!hasCanonical) {
        tags.push({
          tag: 'link',
          attrs: { rel: 'canonical', href: `${siteUrl}/` },
          injectTo: 'head',
        });
      }

      if (tags.length === 0) return updatedHtml;

      return {
        html: updatedHtml,
        tags,
      };
    },
  };
}

export default defineConfig({
  plugins: [react(), ogMetaUrlPlugin(), videoPosterSyncPlugin(), galleryEditorPlugin()],
});
