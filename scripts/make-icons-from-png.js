#!/usr/bin/env node
// Genera icon.ico (multi-resolution) y otros tamaños desde assets/icon.png
// Uso: node scripts/make-icons-from-png.js
// Requiere: npm install sharp  (una sola vez)

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const PNG_SRC = path.join(__dirname, '..', 'assets', 'icon.png');
const ICON_ICO = path.join(__dirname, '..', 'assets', 'icon.ico');
const ICON_PNG_256 = path.join(__dirname, '..', 'assets', 'icon-256.png');
const ICON_PNG_512 = path.join(__dirname, '..', 'assets', 'icon-512.png');

const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];

async function main() {
  if (!fs.existsSync(PNG_SRC)) {
    console.error('❌ No existe', PNG_SRC);
    process.exit(1);
  }

  console.log('📥 Leyendo', PNG_SRC);

  // Generar PNGs de referencia (256 y 512)
  await sharp(PNG_SRC)
    .resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(ICON_PNG_256);
  console.log('✅', ICON_PNG_256);

  await sharp(PNG_SRC)
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(ICON_PNG_512);
  console.log('✅', ICON_PNG_512);

  // Generar .ico multi-resolución
  // sharp no escribe .ico directamente; usamos un workaround:
  // creamos cada tamaño como PNG y luego los combinamos con un pequeño writer ICO.
  const buffers = await Promise.all(
    ICO_SIZES.map(size =>
      sharp(PNG_SRC)
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
    )
  );

  // Writer ICO simple (formato Microsoft ICO)
  const icoBuffer = createIcoBuffer(buffers, ICO_SIZES);
  fs.writeFileSync(ICON_ICO, icoBuffer);
  console.log('✅', ICON_ICO, `(${ICO_SIZES.join(', ')}px)`);
}

function createIcoBuffer(pngBuffers, sizes) {
  // Estructura ICO:
  // ICONDIR (6 bytes) + n * ICONDIRENTRY (16 bytes c/u) + datos PNG
  const numImages = sizes.length;
  const iconDir = Buffer.alloc(6);
  iconDir.writeUInt16LE(0, 0);           // reserved
  iconDir.writeUInt16LE(1, 2);           // type (1 = ICO)
  iconDir.writeUInt16LE(numImages, 4);   // count

  const entries = [];
  let offset = 6 + numImages * 16;

  for (let i = 0; i < numImages; i++) {
    const png = pngBuffers[i];
    const size = sizes[i];
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size === 256 ? 0 : size, 0);  // width (0 = 256)
    entry.writeUInt8(size === 256 ? 0 : size, 1);  // height (0 = 256)
    entry.writeUInt8(0, 2);         // color count
    entry.writeUInt8(0, 3);         // reserved
    entry.writeUInt16LE(1, 4);      // color planes
    entry.writeUInt16LE(32, 6);     // bits per pixel
    entry.writeUInt32LE(png.length, 8); // size of image data
    entry.writeUInt32LE(offset, 12);    // offset
    entries.push(entry);
    offset += png.length;
  }

  return Buffer.concat([iconDir, ...entries, ...pngBuffers]);
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});