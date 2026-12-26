// Custom minimalist CPF split-bar & ceiling-cap icon for sg-cpf-split.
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

function inRoundedRect(x, y, x0, y0, w, h, r) {
  const rx = Math.max(x0 + r, Math.min(x0 + w - r, x));
  const ry = Math.max(y0 + r, Math.min(y0 + h - r, y));
  return x >= x0 && x <= x0 + w && y >= y0 && y <= y0 + h && Math.hypot(x - rx, y - ry) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const r = n * 0.04;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let color = 0x2f5746; // deep sage background
      // Ceiling line at top
      if (inRoundedRect(u, v, n * 0.18, n * 0.22, n * 0.64, n * 0.06, r * 0.7)) {
        color = 0xd9a441;
      } else if (inRoundedRect(u, v, n * 0.18, n * 0.36, n * 0.38, n * 0.14, r)) {
        // OA bar
        color = 0xf5f3ec;
      } else if (inRoundedRect(u, v, n * 0.59, n * 0.36, n * 0.23, n * 0.14, r)) {
        // SA/RA bar
        color = 0xd9a441;
      } else if (inRoundedRect(u, v, n * 0.18, n * 0.54, n * 0.64, n * 0.14, r)) {
        // MA bar (left) + split
        color = u < n * 0.44 ? 0x8fc1b5 : 0xf5f3ec;
      } else if (inRoundedRect(u, v, n * 0.18, n * 0.72, n * 0.46, n * 0.08, r * 0.8)) {
        // Take-home base bar
        color = 0xc9d7cf;
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
