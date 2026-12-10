import JSZip from 'jszip';

const rawProjectGlobs = import.meta.glob(
  [
    '/src/**/*.{ts,tsx,js,jsx,css,json}',
    '/public/**/*.json',
    '/server.ts',
    '/index.html',
    '/package.json',
    '/bun.lock',
    '/tsconfig.json',
    '/vite.config.ts',
    '/metadata.json',
    '/capacitor.config.json',
    '/README.md',
    '/APK_INSTRUCOES.md',
    '/.env.example',
    '/.gitignore',
    '/.github/**/*.{yml,yaml}',
    '/android/**/*.{gradle,properties,xml,java,pro}',
  ],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;

const assetProjectGlobs = import.meta.glob(
  '/public/**/*.{png,jpg,jpeg,webp,ico,svg,mp3,ogg,wav}',
  { query: '?url', import: 'default' },
) as Record<string, () => Promise<string>>;

function isZipMagicBytes(buf: ArrayBuffer): boolean {
  if (buf.byteLength < 4) return false;
  const view = new Uint8Array(buf, 0, 4);
  // Standard ZIP header "PK\x03\x04" (or empty archive "PK\x05\x06")
  return view[0] === 0x50 && view[1] === 0x4b;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 4000);
}

async function buildZipInBrowser(): Promise<{ blob: Blob; fileCount: number }> {
  const zip = new JSZip();
  let fileCount = 0;

  for (const [absPath, loader] of Object.entries(rawProjectGlobs)) {
    try {
      const content = await loader();
      const rel = absPath.replace(/^\/+/, '');
      zip.file(rel, content);
      fileCount += 1;
    } catch {
      // Skip unreadable entry if any
    }
  }

  for (const [absPath, loader] of Object.entries(assetProjectGlobs)) {
    try {
      const assetUrl = await loader();
      const res = await fetch(assetUrl);
      if (!res.ok) continue;
      const buf = await res.arrayBuffer();
      const rel = absPath.replace(/^\/+/, '');
      zip.file(rel, buf);
      fileCount += 1;
    } catch {
      // Skip asset if unreachable
    }
  }

  const zipBytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const copy = new Uint8Array(zipBytes.byteLength);
  copy.set(zipBytes);
  return {
    blob: new Blob([copy.buffer], { type: 'application/zip' }),
    fileCount,
  };
}

export async function downloadBrasilCraftZip(): Promise<{ fileCount: number | null; sizeKb: number; source: 'server' | 'client' }> {
  // 1. Try authenticated in-page fetch so mobile DownloadManager never receives an HTML auth redirect
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch('/api/download-zip', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        if (isZipMagicBytes(buf)) {
          const blob = new Blob([buf], { type: 'application/zip' });
          triggerBlobDownload(blob, 'BRASIL_CRAFT_COMPLETO.zip');
          const countHdr = Number(res.headers.get('X-Zip-File-Count') || '0') || null;
          return {
            fileCount: countHdr,
            sizeKb: Math.round(buf.byteLength / 1024),
            source: 'server',
          };
        }
      }
    } catch {
      // Fall through to client-side complete archive builder
    }
  }

  // 2. Guaranteed binary ZIP fallback built directly in the browser from all bundled project files
  const { blob, fileCount } = await buildZipInBrowser();
  triggerBlobDownload(blob, 'BRASIL_CRAFT_COMPLETO.zip');
  return {
    fileCount,
    sizeKb: Math.round(blob.size / 1024),
    source: 'client',
  };
}
