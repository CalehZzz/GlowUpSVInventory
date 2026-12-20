/**
 * Subida de fotos de producto: tipo de archivo, nombre y límites de tamaño.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('/* PICO_PRODUCT_IMAGE_UPLOAD_START');
const end = html.indexOf('/* PICO_PRODUCT_IMAGE_UPLOAD_END */');
assert.ok(start > 0 && end > start, 'marcadores de subida de fotos');
let src = html.slice(start, end);
src = src.replace(/\/\* PICO_PRODUCT_IMAGE_UPLOAD_START[\s\S]*?\*\//, '');
src = src.split('function formatImgUploadEta')[0];

const ctx = {
  window: { GLOWUPSV_CONFIG: { STORE_URL: 'https://glowupsv.com' } },
  URL,
  Uint8Array,
  Blob,
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  setTimeout,
  clearTimeout,
  Promise
};
vm.createContext(ctx);
vm.runInContext(src, ctx);

const {
  sanitizeProductImageFilename,
  isProductImageFile,
  readJpegDimensions,
  readPngDimensions,
  readHeicBrand,
  scaledProductImageSize
} = ctx;

assert.strictEqual(sanitizeProductImageFilename('Sérum Vitamina C'), 'Sérum-Vitamina-C.jpeg');
assert.strictEqual(sanitizeProductImageFilename('holiday'), '');
assert.strictEqual(isProductImageFile({ type: 'image/jpeg', name: 'foto.jpg' }), true);
assert.strictEqual(isProductImageFile({ type: '', name: 'IMG_1234.JPG' }), true);
assert.strictEqual(isProductImageFile({ type: 'application/octet-stream', name: 'foto.png' }), true);
assert.strictEqual(isProductImageFile({ type: '', name: 'nota.txt' }), false);
assert.strictEqual(isProductImageFile({ type: 'application/pdf', name: 'foto.jpg' }), false);
assert.strictEqual(isProductImageFile({ type: 'image/heic', name: 'IMG_1234.HEIC' }), true);
assert.strictEqual(isProductImageFile({ type: 'image/heif', name: 'photo.heif' }), true);
assert.strictEqual(isProductImageFile({ type: '', name: 'IMG_1234.HEIC' }), true);
assert.strictEqual(isProductImageFile({ type: '', name: 'photo.heif' }), true);
assert.strictEqual(isProductImageFile({ type: 'application/octet-stream', name: 'IMG_1234.HEIC' }), true);
assert.strictEqual(isProductImageFile({ type: 'application/octet-stream', name: '1AbCDriveFileId' }), false);
assert.strictEqual(isProductImageFile({ type: '', name: 'IMG_5195' }), false);

const heicHead = Buffer.from([
  0x00, 0x00, 0x00, 0x1c,
  0x66, 0x74, 0x79, 0x70,
  0x68, 0x65, 0x69, 0x63
]);
assert.strictEqual(readHeicBrand(heicHead), 'heic');
assert.strictEqual(readHeicBrand(Buffer.from('not-heic-bytes')), '');

const jpeg = Buffer.from([
  0xFF, 0xD8,
  0xFF, 0xC0, 0x00, 0x11, 0x08,
  0x0B, 0xD0, // height 3024
  0x0F, 0xC0, // width 4032
  0x03, 0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01
]);
const jpegSize = readJpegDimensions(jpeg);
assert.ok(jpegSize, 'JPEG SOF');
assert.strictEqual(jpegSize.width, 4032);
assert.strictEqual(jpegSize.height, 3024);

const png = Buffer.alloc(24);
png[0] = 0x89; png[1] = 0x50; png[2] = 0x4E; png[3] = 0x47;
png.writeUInt32BE(6000, 16);
png.writeUInt32BE(4000, 20);
const pngSize = readPngDimensions(png);
assert.ok(pngSize, 'PNG IHDR');
assert.strictEqual(pngSize.width, 6000);
assert.strictEqual(pngSize.height, 4000);

const scaled = scaledProductImageSize(4032, 3024);
assert.strictEqual(scaled.width, 2800);
assert.strictEqual(scaled.height, 2100);

const friendlyStart = html.indexOf('function friendlyImgUploadError');
assert.ok(friendlyStart > 0, 'friendlyImgUploadError');
const friendlySrc = html.slice(friendlyStart, html.indexOf('/* PICO_PRODUCT_IMAGE_UPLOAD_END */'));
vm.runInContext(friendlySrc, ctx);
assert.strictEqual(
  ctx.friendlyImgUploadError({ code: 'internal', message: 'internal' }),
  'No se pudo conectar con la subida de fotos. Inténtalo de nuevo.'
);
assert.strictEqual(
  ctx.friendlyImgUploadError({ message: 'Falta configurar GITHUB_TOKEN en Cloud Functions.' }),
  'Falta configurar la subida de fotos en el servidor'
);

console.log('product-image-upload.test.js ok');
