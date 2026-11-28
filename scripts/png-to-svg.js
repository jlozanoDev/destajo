#!/usr/bin/env node
// Convierte PNG a SVG usando sharp + ImageTracerJS (raster-to-vector tracing)
// Uso: node scripts/png-to-svg.js [archivo.png] [archivo.svg]
// Requiere: npm install sharp imagetracerjs  (una sola vez)

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const ImageTracer = require('imagetracerjs');

const DEFAULT_PNG = path.join(__dirname, '..', 'assets', 'icon.png');
const DEFAULT_SVG = path.join(__dirname, '..', 'assets', 'destajo.svg');

const [,, inputPng = DEFAULT_PNG, outputSvg = DEFAULT_SVG] = process.argv;

async function main() {
  if (!fs.existsSync(inputPng)) {
    console.error('❌ No existe', inputPng);
    process.exit(1);
  }

  console.log('📥 Leyendo', inputPng);

  // Opciones de trazado ajustadas para iconos simples
  const options = {
    ltres: 1,           // error threshold (1 = más preciso)
    qtres: 1,           // corner threshold
    pathomit: 8,        // omit paths shorter than 8px
    rightangleenhance: true,
    colorsampling: 2,   // 2 = dominantes
    numberofcolors: 16, // paleta limitada para icono
    mincolorratio: 0.02,
    colorquantcycles: 3,
    scale: 1,
    simplify: true,
    roundcoords: 1,
    viewbox: true,
    blurradius: 0,
    blurdelta: 20
  };

  console.log('🔄 Cargando imagen con sharp...');
  const { data, info } = await sharp(inputPng)
    .raw()
    .toBuffer({ resolveWithObject: true });

  console.log(`   ${info.width}×${info.height}, ${info.channels} canales`);

  const imageData = { data, width: info.width, height: info.height };

  console.log('🔄 Trazando a SVG...');
  const svgString = ImageTracer.imagedataToSVG(imageData, options);

  // Asegurar que el SVG tenga viewBox y dimensiones correctas (1024×1024)
  const finalSvg = svgString
    .replace(/width="[\d.]+"/, 'width="1024"')
    .replace(/height="[\d.]+"/, 'height="1024"')
    .replace(/viewBox="[^"]*"/, 'viewBox="0 0 1024 1024"');

  fs.writeFileSync(outputSvg, finalSvg);
  console.log('✅ SVG generado:', outputSvg);
  console.log('   Tamaño:', (finalSvg.length / 1024).toFixed(1), 'KB');
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});