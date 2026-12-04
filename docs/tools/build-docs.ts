// Baut Installationsanleitung, Benutzerhandbuch und Neuerungen als PDF:  node docs/tools/build-docs.ts
import { mkdirSync, writeFileSync, existsSync, statSync, rmSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { ROOT } from './lib.ts';
import { anleitung } from './anleitung.ts';
import { handbuch } from './handbuch.ts';
import { neuerungen } from './neuerungen.ts';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BUILD = join(ROOT, 'docs', 'build');
mkdirSync(BUILD, { recursive: true });

const docs = [
  { html: 'anleitung.html', pdf: 'Installationsanleitung.pdf', content: anleitung },
  { html: 'handbuch.html', pdf: 'Benutzerhandbuch.pdf', content: handbuch },
  { html: 'neuerungen.html', pdf: 'Neuerungen.pdf', content: neuerungen },
];

async function print(htmlFile: string, pdfFile: string): Promise<void> {
  if (existsSync(pdfFile)) rmSync(pdfFile);
  const profile = mkdtempSync(join(tmpdir(), 'smm-pdf-'));
  const p = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`,
    '--allow-file-access-from-files', '--no-pdf-header-footer', '--virtual-time-budget=4000',
    `--print-to-pdf=${pdfFile}`, `file://${htmlFile}`,
  ], { stdio: 'ignore' });
  // Chrome beendet sich nicht immer → warten, bis die PDF stabil ist
  let last = -1;
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (existsSync(pdfFile)) {
      const size = statSync(pdfFile).size;
      if (size > 0 && size === last) break;
      last = size;
    }
  }
  p.kill();
  await new Promise((r) => setTimeout(r, 800));
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
}

const only = process.argv[2];
for (const d of docs) {
  if (only && !d.pdf.toLowerCase().includes(only)) continue;
  const html = join(BUILD, d.html);
  writeFileSync(html, d.content);
  const pdf = join(ROOT, 'docs', d.pdf);
  await print(html, pdf);
  console.log(existsSync(pdf) ? `${d.pdf}  ${(statSync(pdf).size / 1024).toFixed(0)} KB` : `FEHLER: ${d.pdf}`);
}
