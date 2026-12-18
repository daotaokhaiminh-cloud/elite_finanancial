import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const RELATIVE_HTML_PATH = path.join('assets', 'aistudio', 'index_OTP_email_2_3aa559e4.html');
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const DIST_DIR = path.resolve(__dirname, 'dist');

function resolveOriginalHtmlPath(): string {
  const publicHtml = path.join(PUBLIC_DIR, RELATIVE_HTML_PATH);
  if (fs.existsSync(publicHtml)) {
    return publicHtml;
  }
  const distHtml = path.join(DIST_DIR, RELATIVE_HTML_PATH);
  if (fs.existsSync(distHtml)) {
    return distHtml;
  }
  return publicHtml;
}

async function startServer() {
  const app = express();
  const htmlPath = resolveOriginalHtmlPath();
  const isProd = process.env.NODE_ENV === 'production';

  // Serve the exact, byte-for-byte original HTML at the root entry point.
  app.get(['/', '/index.html'], (_req, res, next) => {
    if (!fs.existsSync(htmlPath)) {
      next();
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(htmlPath);
  });

  if (isProd) {
    if (fs.existsSync(DIST_DIR)) {
      app.use(express.static(DIST_DIR, { index: false }));
    }
    if (fs.existsSync(PUBLIC_DIR)) {
      app.use(express.static(PUBLIC_DIR, { index: false }));
    }
  } else {
    if (fs.existsSync(PUBLIC_DIR)) {
      app.use(express.static(PUBLIC_DIR, { index: false }));
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
