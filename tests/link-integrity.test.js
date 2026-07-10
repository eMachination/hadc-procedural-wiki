import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const wikiDir = join(root, 'wiki');

function idsFor(html) {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
}

test('wiki html links point to existing local html pages and anchors', () => {
  const files = readdirSync(wikiDir).filter((file) => file.endsWith('.html'));
  assert.ok(files.length >= 25);
  const htmlByFile = Object.fromEntries(files.map((file) => [file, readFileSync(join(wikiDir, file), 'utf8')]));
  for (const file of files) {
    const html = htmlByFile[file];
    const matches = [...html.matchAll(/href="\.\/([^"#]+\.html)(#[^"]*)?"/g)];
    for (const match of matches) {
      const targetFile = match[1];
      assert.ok(existsSync(join(wikiDir, targetFile)), `${file} links to missing ${targetFile}`);
      if (match[2]) {
        const targetId = match[2].slice(1);
        assert.ok(idsFor(htmlByFile[targetFile]).has(targetId), `${file} links to missing anchor ${targetFile}#${targetId}`);
      }
    }
  }
});

test('root index core page links point to existing wiki html pages', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const matches = [...html.matchAll(/href="\.\/wiki\/([^"#]+\.html)(#[^"]*)?"/g)];
  assert.ok(matches.length >= 8);
  for (const match of matches) {
    const targetFile = match[1];
    assert.ok(existsSync(join(wikiDir, targetFile)), `index.html links to missing wiki/${targetFile}`);
    if (match[2]) {
      const targetId = match[2].slice(1);
      const targetHtml = readFileSync(join(wikiDir, targetFile), 'utf8');
      assert.ok(idsFor(targetHtml).has(targetId), `index.html links to missing anchor wiki/${targetFile}#${targetId}`);
    }
  }
});

test('external companion project links are present where expected', () => {
  assert.match(readFileSync(join(wikiDir, 'cam-commonmarkxl.html'), 'utf8'), /href="https:\/\/github\.com\/eMachination\/CommonMarkXL"/);
  assert.match(readFileSync(join(wikiDir, 'iterative-yaml.html'), 'utf8'), /href="https:\/\/github\.com\/eMachination\/iterative-diy"/);
  const standardHtml = readFileSync(join(wikiDir, 'hadc-standard.html'), 'utf8');
  assert.match(standardHtml, /href="https:\/\/github\.com\/eMachination\/CommonMarkXL"/);
  assert.match(standardHtml, /href="https:\/\/github\.com\/eMachination\/iterative-diy"/);
  const indexHtml = readFileSync(join(root, 'index.html'), 'utf8');
  assert.match(indexHtml, /href="https:\/\/github\.com\/eMachination\/CommonMarkXL"/);
  assert.match(indexHtml, /href="https:\/\/github\.com\/eMachination\/iterative-diy"/);
});
