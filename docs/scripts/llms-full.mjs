// Runs after `next build`. Writes docs/out/llms-full.txt: llms.txt, then the FAQ and the README as plain text,
// so a language model can read everything about envpreflight in one request.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(import.meta.url), '../../..');
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n').trim();

const faq = JSON.parse(read('docs/src/lib/faq.json'))
  .map(({ q, a }) => `### ${q}\n\n${a}`)
  .join('\n\n');
// Drop badge lines; they are images and say nothing to a reader.
const readme = read('README.md')
  .split('\n')
  .filter((line) => !line.startsWith('[!['))
  .join('\n');

const text = [read('docs/public/llms.txt'), '## Frequently asked questions', faq, '## README', readme.replace(/^# /gm, '### ').replace(/^## /gm, '### ')].join('\n\n');
writeFileSync(join(root, 'docs/out/llms-full.txt'), `${text}\n`);
console.log(`llms-full: ${text.length} characters`);
