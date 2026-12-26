// Original minimalist house-roof + ledger emblem for fr-frais-notaire.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.052;
  const r = stroke * 0.5;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      // House gable roof + base frame + two clean ledger lines inside
      const d1 = distToSegment(u * n, v * n, n * 0.22, n * 0.44, n * 0.50, n * 0.21);
      const d2 = distToSegment(u * n, v * n, n * 0.50, n * 0.21, n * 0.78, n * 0.44);
      const d3 = distToSegment(u * n, v * n, n * 0.29, n * 0.40, n * 0.29, n * 0.76);
      const d4 = distToSegment(u * n, v * n, n * 0.71, n * 0.40, n * 0.71, n * 0.76);
      const d5 = distToSegment(u * n, v * n, n * 0.29, n * 0.76, n * 0.71, n * 0.76);
      const l1 = distToSegment(u * n, v * n, n * 0.40, n * 0.51, n * 0.60, n * 0.51);
      const l2 = distToSegment(u * n, v * n, n * 0.40, n * 0.62, n * 0.54, n * 0.62);
      const minD = Math.min(d1, d2, d3, d4, d5, l1, l2);
      const ink = minD <= r;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
