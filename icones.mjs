// Gera os icones do app: uma regua de metal com a marca de hoje.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
function png(n) {
  const px = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n; let c = [23, 25, 27];
    if (v > 0.32 && v < 0.68) {
      const g = 222 - 46 * Math.abs(v - 0.44) / 0.24; c = [g - 3, g, g + 2];
      const i = Math.round((u - 0.02) / 0.08), perto = Math.abs(u - 0.02 - i * 0.08) < 0.009;
      if (perto && v > (i % 3 === 0 ? 0.48 : 0.57)) c = [40, 44, 47];
    }
    if (Math.abs(u - 0.5) < 0.024 && v > 0.24 && v < 0.76) c = [224, 160, 52];
    px.set(c.map((k) => Math.max(0, Math.min(255, Math.round(k)))), y * (n * 3 + 1) + 1 + x * 3);
  }
  const bloco = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), k = Buffer.alloc(4); l.writeUInt32BE(d.length); k.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, k]); };
  const h = Buffer.alloc(13); h.writeUInt32BE(n, 0); h.writeUInt32BE(n, 4); h[8] = 8; h[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', h), bloco('IDAT', deflateSync(px)), bloco('IEND', Buffer.alloc(0))]);
}
for (const n of [180, 192, 512]) writeFileSync(new URL(`./site/icones/${n}.png`, import.meta.url), png(n));
