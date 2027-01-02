// src/ dagi bo'laklarni bitta oyin.html ga yig'adi (index.html — uni ochadigan yengil kirish sahifasi). Kutubxona kerak emas, faqat Node.js.
//   node yig.mjs            — yig'ish
//   node yig.mjs --kuzat    — src/ o'zgarsa, o'zi qayta yig'adi (to'xtatish: Ctrl+C)
//   node yig.mjs --tekshir  — ikkala fayl src/ ga mosligini tekshiradi, hech narsa yozmaydi
import { readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync, watch } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ILDIZ = fileURLToPath(new URL('.', import.meta.url)), SRC = join(ILDIZ, 'src'), FAYLLAR = { 'oyin.html': 'sahifa.html', 'index.html': 'kirish.html' };
const matn = yol => { const t = readFileSync(join(SRC, yol), 'utf8').replace(/\r\n/g, '\n'); return t.endsWith('\n') ? t : t + '\n'; };

/* js/ dagi fayllar raqami bo'yicha ketma-ket ulanadi va bitta umumiy modul bo'ladi */
function kod() {
  const fayllar = readdirSync(join(SRC, 'js')).filter(f => f.endsWith('.js')).sort(), xarita = [];
  let js = '', qator = 1;
  for (const f of fayllar) { const t = matn(`js/${f}`); xarita.push([qator, f]); js += t; qator += t.split('\n').length - 1; }
  return { js, xarita };
}

/* Sintaksis xatosi bo'lsa, qaysi fayl va qaysi qatorda ekanini aytadi */
function tekshir({ js, xarita }) {
  const papka = mkdtempSync(join(tmpdir(), 'urganch-')), fayl = join(papka, 'oyin.mjs');
  try { writeFileSync(fayl, js); execFileSync(process.execPath, ['--check', fayl], { stdio: 'pipe' }); }
  catch (e) {
    const x = String(e.stderr), n = +(x.match(/oyin\.mjs:(\d+)/)?.[1] ?? 0), [bosh, nom] = xarita.findLast(([q]) => q <= n) ?? [1, '?'];
    throw new Error(`src/js/${nom}:${n - bosh + 1}\n${x.split('\n').slice(1, 5).join('\n')}`);
  } finally { rmSync(papka, { recursive: true, force: true }); }
}

/* @@fayl@@ belgisi o'rniga faylning ichi qo'yiladi: rasm va shrift base64 ko'rinishida */
function yig(manba) {
  const qoy = s => s.replace(/@@([\w./-]+)@@/g, (_, yol) => {
    if (yol === 'js') { const k = kod(); tekshir(k); return k.js.slice(0, -1); }
    if (/\.(webp|woff2|png|jpg|mp3|bin)$/.test(yol)) return readFileSync(join(SRC, yol)).toString('base64');
    const t = matn(yol).slice(0, -1); return extname(yol) === '.json' ? t.replaceAll('</', '<\\/') : qoy(t);
  });
  return qoy(matn(manba));
}

function ishla() {
  for (const [nom, manba] of Object.entries(FAYLLAR)) {
    const yol = join(ILDIZ, nom), eski = (() => { try { return readFileSync(yol, 'utf8'); } catch { return ''; } })(), html = yig(manba);
    if (process.argv.includes('--tekshir')) { if (html !== eski) throw new Error(`${nom} src/ ga mos emas. Yig'ing: node yig.mjs`); console.log(`${nom} src/ ga mos`); continue; }
    if (html !== eski) writeFileSync(yol, html);
    console.log(`${html === eski ? "O'zgarish yo'q" : "Yig'ildi"}: ${nom}, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
  }
}

const xavfsiz = () => { try { ishla(); return true; } catch (e) { console.error('Xato: ' + e.message); return false; } };
if (!xavfsiz()) process.exitCode = 1;
if (process.argv.includes('--kuzat')) { let t; process.exitCode = 0; console.log('src/ kuzatilyapti…'); watch(SRC, { recursive: true }, () => { clearTimeout(t); t = setTimeout(xavfsiz, 150); }); }
