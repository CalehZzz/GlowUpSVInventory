/**
 * Motor de búsqueda de productos (misma lógica que la tienda).
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('/* PICO_PRODUCT_SEARCH_START');
const end = html.indexOf('/* PICO_PRODUCT_SEARCH_END */');
assert.ok(start > 0 && end > start, 'marcadores de búsqueda');
let src = html.slice(start, end);
src = src.replace(/\/\* PICO_PRODUCT_SEARCH_START[\s\S]*?\*\//, '');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src, ctx);

const {
  productMatchesSearch,
  scoreProductSearch,
  filterProductsBySearch,
  _searchFold,
  _parseSearchQuery
} = ctx;

assert.strictEqual(_searchFold('Sérum café'), 'serum cafe');
assert.strictEqual(_parseSearchQuery('Aceite Barba').compact, 'aceitebarba');

const cafe = { name: 'Sérum café', desc: 'tono cálido', categoria: 'Piel' };
const porta = { name: 'Aceite barba sándalo', desc: 'para barba', categoria: 'Barba' };
const arduino = { name: 'Arcilla mate', desc: 'cabello', categoria: 'Cabello' };
const onlyDesc = { name: 'Otro', desc: 'incluye arcilla en la nota', categoria: 'Misc' };

assert.ok(productMatchesSearch(cafe, 'serum'));
assert.ok(productMatchesSearch(cafe, 'sérum'));
assert.ok(productMatchesSearch(porta, 'aceite barba'));
assert.ok(productMatchesSearch(porta, 'aceitebarba'));
assert.ok(productMatchesSearch(arduino, 'arcila')); // typo ±1

const ranked = filterProductsBySearch([onlyDesc, arduino], 'arcilla');
assert.strictEqual(ranked.searching, true);
assert.strictEqual(ranked.list[0], arduino, 'nombre gana a mención en descripción');
assert.ok(scoreProductSearch(arduino, 'arcilla') > scoreProductSearch(onlyDesc, 'arcilla'));

assert.strictEqual(productMatchesSearch(cafe, 'zzzz'), false);
assert.deepStrictEqual(filterProductsBySearch([cafe], '').searching, false);

console.log('product-search-rules: ok');
