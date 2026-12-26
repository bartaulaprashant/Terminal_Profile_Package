import fs from 'node:fs/promises';
import { inflateSync } from 'node:zlib';

const RAMP = ' .:-=+*#%@';

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

// Decode the bundled 8-bit RGBA PNG without native dependencies.
function decodePng(buffer) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buffer.subarray(0, 8).equals(signature)) throw new Error('Portrait must be a PNG image.');

  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const chunks = [];

  for (let offset = 8; offset < buffer.length;) {
    const size = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + size);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      if (data[12] !== 0) throw new Error('Interlaced portrait PNGs are not supported.');
    } else if (type === 'IDAT') chunks.push(data);
    else if (type === 'IEND') break;
    offset += size + 12;
  }

  if (!width || !height || bitDepth !== 8 || colorType !== 6) {
    throw new Error('Portrait PNG must use 8-bit RGBA colour.');
  }

  const stride = width * 4;
  const inflated = inflateSync(Buffer.concat(chunks));
  const pixels = Buffer.alloc(height * stride);
  let input = 0;

  for (let y = 0; y < height; y += 1) {
    const filter = inflated[input++];
    const row = y * stride;
    const previous = row - stride;

    for (let x = 0; x < stride; x += 1) {
      const raw = inflated[input++];
      const left = x >= 4 ? pixels[row + x - 4] : 0;
      const above = y > 0 ? pixels[previous + x] : 0;
      const upperLeft = y > 0 && x >= 4 ? pixels[previous + x - 4] : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = above;
      else if (filter === 3) predictor = Math.floor((left + above) / 2);
      else if (filter === 4) predictor = paeth(left, above, upperLeft);
      else if (filter !== 0) throw new Error(`Unsupported PNG filter: ${filter}`);
      pixels[row + x] = (raw + predictor) & 255;
    }
  }
  return { width, height, pixels };
}

/** Convert the transparent portrait into plain printable ASCII characters. */
export async function renderPortrait(fileUrl, columns = 58) {
  const image = decodePng(await fs.readFile(fileUrl));
  const width = Math.max(24, Math.min(76, Math.floor(columns)));
  // Terminal glyphs are roughly twice as tall as they are wide.
  const height = Math.max(18, Math.round(width * image.height / image.width * 0.52));
  const rows = [];

  for (let y = 0; y < height; y += 1) {
    let row = '';
    for (let x = 0; x < width; x += 1) {
      const sx = Math.min(image.width - 1, Math.floor((x + 0.5) * image.width / width));
      const sy = Math.min(image.height - 1, Math.floor((y + 0.5) * image.height / height));
      const offset = (sy * image.width + sx) * 4;
      const alpha = image.pixels[offset + 3] / 255;

      // Transparent background stays genuinely empty; no image or colour escape codes.
      if (alpha < 0.28) {
        row += ' ';
        continue;
      }

      const red = image.pixels[offset];
      const green = image.pixels[offset + 1];
      const blue = image.pixels[offset + 2];
      const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
      const shade = Math.max(0, Math.min(RAMP.length - 1,
        Math.round(Math.pow(luminance, 0.8) * (RAMP.length - 1))));
      row += RAMP[shade];
    }
    rows.push(row.replace(/\s+$/, ''));
  }

  // Remove empty rows at the top/bottom while retaining internal transparent gaps.
  while (rows.length && !rows[0].trim()) rows.shift();
  while (rows.length && !rows[rows.length - 1].trim()) rows.pop();
  return rows;
}
