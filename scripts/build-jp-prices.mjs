// Baut data/jp-prices.json: Cardmarket-Preise für japanische Karten.
// Quellen: tcgdex/cards-database (data-asia, enthält Cardmarket-Produkt-IDs je Karte)
// und Cardmarkets öffentliche Preisliste price_guide_6.json (Pokémon).
// Aufruf: node build-jp-prices.mjs <data-asia-Ordner> <price_guide_6.json> <Ausgabe.json>
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

const [dataDir, guideFile, outFile] = process.argv.slice(2);
if (!dataDir || !guideFile || !outFile) { console.error('Aufruf: node build-jp-prices.mjs <data-asia> <price_guide_6.json> <out.json>'); process.exit(1); }

const guideRaw = JSON.parse(readFileSync(guideFile, 'utf8'));
const rows = Array.isArray(guideRaw) ? guideRaw : (guideRaw.priceGuides || guideRaw.data || []);
const byId = new Map(rows.map(r => [Number(r.idProduct), r]));
console.log(`Preisliste: ${byId.size} Produkte`);

const num = v => (v === null || v === undefined || v === '' || isNaN(+v)) ? null : Math.round(+v * 100) / 100;

// Alle Kartendateien einsammeln: <Serie>/<Set>/<Nummer>.ts, Set-ID steht in <Serie>/<Set>.ts
const cards = []; // {id, ids:[[type, productId]]}
for (const serie of readdirSync(dataDir)) {
  const sDir = join(dataDir, serie);
  if (!statSync(sDir).isDirectory()) continue;
  for (const set of readdirSync(sDir)) {
    const setDir = join(sDir, set), setFile = setDir + '.ts';
    if (!statSync(setDir).isDirectory() || !existsSync(setFile)) continue;
    const m = readFileSync(setFile, 'utf8').match(/\bid:\s*['"]([^'"]+)['"]/);
    if (!m) continue;
    const setId = m[1];
    for (const f of readdirSync(setDir)) {
      if (!f.endsWith('.ts')) continue;
      const txt = readFileSync(join(setDir, f), 'utf8');
      if (!txt.includes('cardmarket')) continue;
      const vIdx = txt.indexOf('variants:');
      const ids = [];
      let type = 'normal';
      const scan = vIdx >= 0 ? txt.slice(vIdx) : txt;
      for (const mm of scan.matchAll(/type:\s*["'](\w+)["']|cardmarket:\s*(\d+)/g)) {
        if (mm[1]) type = mm[1]; else ids.push([type, Number(mm[2])]);
      }
      if (ids.length) cards.push({ id: `${setId}-${basename(f, '.ts')}`, ids });
    }
  }
}
console.log(`Japanische Karten mit Cardmarket-ID: ${cards.length}`);

// Kompaktes Format, Reihenfolge siehe "fields"
const fields = ['trend', 'avg', 'low', 'avg1', 'avg7', 'avg30', 'trend-holo', 'avg-holo', 'low-holo', 'avg30-holo'];
const out = {};
let priced = 0;
for (const c of cards) {
  const main = c.ids.find(x => x[0] !== 'reverse') || c.ids[0];
  const rev = c.ids.find(x => x[0] === 'reverse' && x[1] !== main[1]);
  const r = byId.get(main[1]);
  const rr = rev ? byId.get(rev[1]) : null;
  if (!r && !rr) continue;
  const b = r || {};
  const h = rr ? { trend: rr.trend, avg: rr.avg, low: rr.low, avg30: rr.avg30 }
               : { trend: b['trend-holo'], avg: b['avg-holo'], low: b['low-holo'], avg30: b['avg30-holo'] };
  const v = [b.trend, b.avg, b.low, b.avg1, b.avg7, b.avg30, h.trend, h.avg, h.low, h.avg30].map(num);
  if (v.every(x => x === null || x === 0)) continue;
  while (v.length && v[v.length - 1] === null) v.pop();
  out[c.id] = v;
  priced++;
}
const updated = guideRaw.createdAt || new Date().toISOString();
writeFileSync(outFile, JSON.stringify({ updated, source: 'Cardmarket price_guide_6.json + tcgdex/cards-database', fields, cards: out }));
console.log(`Geschrieben: ${outFile} mit ${priced} Karten mit Preis`);
