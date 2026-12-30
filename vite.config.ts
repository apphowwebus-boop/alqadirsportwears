import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Serves packed image bundles from assets-pack/ during dev and extracts
      // every individual asset into dist/ on build so GitHub stays compact
      // while the live site and production build remain 100% identical.
      {
        name: 'serve-and-unpack-asset-packs',
        configureServer(server) {
          const packDir = path.resolve(__dirname, 'assets-pack');
          const indexPath = path.join(packDir, 'index.json');
          let index: Record<string, [string, number, number, string]> | null = null;
          const packBuffers = new Map<string, Buffer>();

          const loadIndex = () => {
            if (index) return index;
            if (!fs.existsSync(indexPath)) return null;
            index = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
            return index;
          };

          server.middlewares.use((req, res, next) => {
            const rawUrl = req.url;
            if (!rawUrl || !rawUrl.startsWith('/assets/')) {
              return next();
            }
            const cleanPath = decodeURIComponent(rawUrl.split('?')[0]);
            const map = loadIndex();
            const entry = map?.[cleanPath];
            if (!entry) {
              return next();
            }
            const [packName, offset, length, mime] = entry;
            let buf = packBuffers.get(packName);
            if (!buf) {
              const packFile = path.join(packDir, packName);
              if (!fs.existsSync(packFile)) return next();
              buf = fs.readFileSync(packFile);
              packBuffers.set(packName, buf);
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', mime);
            res.setHeader('Content-Length', String(length));
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            if (req.method === 'HEAD') {
              res.end();
              return;
            }
            res.end(buf.subarray(offset, offset + length));
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const packDir = path.resolve(__dirname, 'assets-pack');
          const indexPath = path.join(packDir, 'index.json');
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(indexPath) || !fs.existsSync(distDir)) return;

          const map = JSON.parse(fs.readFileSync(indexPath, 'utf-8')) as Record<
            string,
            [string, number, number, string]
          >;
          const packBuffers = new Map<string, Buffer>();
          for (const [relUrl, [packName, offset, length]] of Object.entries(map)) {
            let buf = packBuffers.get(packName);
            if (!buf) {
              const packFile = path.join(packDir, packName);
              if (!fs.existsSync(packFile)) continue;
              buf = fs.readFileSync(packFile);
              packBuffers.set(packName, buf);
            }
            const outPath = path.join(distDir, relUrl.replace(/^\/+/, ''));
            fs.mkdirSync(path.dirname(outPath), {recursive: true});
            fs.writeFileSync(outPath, buf.subarray(offset, offset + length));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
