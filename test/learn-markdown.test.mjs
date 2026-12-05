import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLessonMarkdown, renderLessonMarkdown } from '../web/assets/learn-markdown.js';

test('parseLessonMarkdown parses headings, lists, tables, blockquotes, and pianospace blocks', () => {
  const md = [
    '# 第 1 课',
    '',
    '欢迎来到 **琴间** `C4` 课程。',
    '',
    '> 保持手腕放松',
    '',
    '- 要点一',
    '- 要点二',
    '',
    '| 音名 | 唱名 |',
    '| --- | --- |',
    '| C4 | Do |',
    '',
    '```pianospace',
    'type: demo',
    'ref: DEMO-01',
    '```',
    '',
    '```pianospace',
    'type: self-check',
    'ref: CHK-01',
    '```',
  ].join('\n');

  const parsed = parseLessonMarkdown(md);
  assert.equal(parsed.headings.length, 1);
  assert.equal(parsed.headings[0].text, '第 1 课');
  assert.deepEqual(parsed.nodes.map(n => n.kind), [
    'heading', 'paragraph', 'blockquote', 'list', 'table', 'pianospace', 'pianospace',
  ]);
  assert.deepEqual(parsed.nodes[5], { kind: 'pianospace', blockType: 'demo', ref: 'DEMO-01' });
  assert.deepEqual(parsed.nodes[6], { kind: 'pianospace', blockType: 'self-check', ref: 'CHK-01' });
});

test('parseLessonMarkdown keeps raw HTML as plain text without HTML node type', () => {
  const parsed = parseLessonMarkdown('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>');
  assert.equal(parsed.nodes.every(n => n.kind === 'paragraph'), true);
  assert.equal(parsed.nodes[0].text, '<script>alert(1)</script>');
});

test('renderLessonMarkdown renders inline code nested inside bold and italic without literal backticks', () => {
  const mkEl = (tag) => {
    const node = {
      tag,
      children: [],
      dataset: {},
      append(...items) { this.children.push(...items); },
      replaceChildren() { this.children = []; },
    };
    return node;
  };
  const prevDoc = globalThis.document;
  globalThis.document = {
    createElement: (tag) => mkEl(tag),
    createTextNode: (text) => ({ tag: '#text', text }),
  };
  try {
    const root = mkEl('div');
    const parsed = parseLessonMarkdown('牢记 **永久调号 `F♯`** 与 *轻柔 `p`*。');
    renderLessonMarkdown(root, parsed, {});
    const p = root.children[0];
    assert.equal(p.tag, 'p');
    const strong = p.children.find(c => c.tag === 'strong');
    const em = p.children.find(c => c.tag === 'em');
    assert.ok(strong && strong.children.some(c => c.tag === 'code' && c.textContent === 'F♯'));
    assert.ok(em && em.children.some(c => c.tag === 'code' && c.textContent === 'p'));
    const allText = JSON.stringify(p);
    assert.equal(allText.includes('`'), false);
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});
