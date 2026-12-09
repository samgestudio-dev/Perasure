/* Test helper: runs app data files (plain IIFEs on window) in one vm context, without a browser.
   load(['prototypes/app/coupons-data.js'], { loan: 'penalty' }) → that context's window (window.CS …).
   window.PS has only money(); PS_TUNE is the Tune values the file would read. Run the tests: node --test tools/tests/ */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function load(files, tune) {
  const money = (n, d) => { const k = d == null ? 2 : d; return '₱' + Number(n).toLocaleString('en-US', { minimumFractionDigits: k, maximumFractionDigits: k }); };
  const ctx = { console, Date, Math, PS_TUNE: tune || {}, PS: { money } };
  ctx.window = ctx;
  vm.createContext(ctx);
  files.forEach((f) => vm.runInContext(readFileSync(join(ROOT, f), 'utf8'), ctx, { filename: f }));
  return ctx;
}
