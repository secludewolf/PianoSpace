import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLessonMarkdown } from '../web/assets/learn-markdown.js';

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
