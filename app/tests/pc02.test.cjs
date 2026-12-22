const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const wwwDir = path.join(__dirname, '..', 'www');

test('pc02: app/www/aktywa.js no longer exists', () => {
  assert.equal(fs.existsSync(path.join(wwwDir, 'aktywa.js')), false,
    'aktywa.js should be deleted');
});

test('pc02: app/www/index.html does not reference aktywa.js', () => {
  const html = fs.readFileSync(path.join(wwwDir, 'index.html'), 'utf8');
  assert.equal(html.includes('aktywa.js'), false,
    'index.html must not load aktywa.js');
});