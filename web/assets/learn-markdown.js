// Safe, zero-dependency Markdown parser & DOM renderer for PianoSpace lessons.
// Never uses innerHTML on untrusted text; supports headings, paragraphs, lists,
// blockquotes, tables, relative images, inline formatting, and `pianospace` blocks.

export function parseLessonMarkdown(source) {
  const lines = String(source || '').replace(/\r\n?/g, '\n').split('\n');
  const nodes = [];
  const headings = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    // Fenced code block (including `pianospace` interactive blocks)
    const fence = /^```([A-Za-z0-9_-]*)[ \t]*$/.exec(line.trim());
    if (fence) {
      const lang = fence[1].toLowerCase();
      const body = [];
      i++;
      while (i < lines.length && !/^```[ \t]*$/.test(lines[i].trim())) {
        body.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      if (lang === 'pianospace') {
        const fields = Object.create(null);
        for (const raw of body) {
          const kv = /^([a-zA-Z]+)\s*:\s*(.+)$/.exec(raw.trim());
          if (kv) fields[kv[1].toLowerCase()] = kv[2].trim();
        }
        nodes.push({ kind: 'pianospace', blockType: fields.type || '', ref: fields.ref || '' });
      } else {
        nodes.push({ kind: 'code', lang, text: body.join('\n') });
      }
      continue;
    }

    // Heading (# .. ####)
    const head = /^(#{1,4})\s+(.+?)\s*#*$/.exec(line);
    if (head) {
      const level = head[1].length;
      const text = head[2].trim();
      const id = `sec-${headings.length + 1}`;
      headings.push({ id, level, text });
      nodes.push({ kind: 'heading', id, level, text });
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      nodes.push({ kind: 'hr' });
      i++;
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      nodes.push({ kind: 'blockquote', text: quoteLines.join('\n') });
      continue;
    }

    // Simple pipe table (header + separator + rows)
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const splitRow = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const header = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      nodes.push({ kind: 'table', header, rows });
      continue;
    }

    // Unordered or ordered list
    const ul = /^\s*[-*+]\s+(.+)$/.exec(line);
    const ol = /^\s*\d+\.\s+(.+)$/.exec(line);
    if (ul || ol) {
      const ordered = Boolean(ol);
      const pattern = ordered ? /^\s*\d+\.\s+(.+)$/ : /^\s*[-*+]\s+(.+)$/;
      const items = [];
      while (i < lines.length) {
        const m = pattern.exec(lines[i]);
        if (!m) break;
        items.push(m[1].trim());
        i++;
      }
      nodes.push({ kind: 'list', ordered, items });
      continue;
    }

    // Paragraph (collect until blank line or next block opener)
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i].trim()) &&
      !/^#{1,4}\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i++;
    }
    nodes.push({ kind: 'paragraph', text: para.join(' ') });
  }

  return { nodes, headings };
}

function appendInline(parent, text, resolveImage) {
  // Tokenize: images ![alt](src), inline code `code`, bold **text**, italic *text*
  const pattern = /!\[([^\]]*)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0, match;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parent.append(document.createTextNode(text.slice(last, match.index)));
    if (match[2] !== undefined) {
      const src = resolveImage ? resolveImage(match[2]) : null;
      if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = match[1] || '';
        img.loading = 'lazy';
        img.className = 'learn-md-img';
        parent.append(img);
      } else {
        parent.append(document.createTextNode(match[1] || ''));
      }
    } else if (match[3] !== undefined) {
      const code = document.createElement('code');
      code.textContent = match[3];
      parent.append(code);
    } else if (match[4] !== undefined) {
      const strong = document.createElement('strong');
      appendInline(strong, match[4], resolveImage);
      parent.append(strong);
    } else if (match[5] !== undefined) {
      const em = document.createElement('em');
      appendInline(em, match[5], resolveImage);
      parent.append(em);
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) parent.append(document.createTextNode(text.slice(last)));
}

export function renderLessonMarkdown(container, parsed, { resolveImage, renderBlock }) {
  container.replaceChildren();
  for (const node of parsed.nodes) {
    if (node.kind === 'heading') {
      const h = document.createElement(`h${node.level}`);
      h.id = node.id;
      appendInline(h, node.text, resolveImage);
      container.append(h);
    } else if (node.kind === 'paragraph') {
      const p = document.createElement('p');
      appendInline(p, node.text, resolveImage);
      container.append(p);
    } else if (node.kind === 'hr') {
      container.append(document.createElement('hr'));
    } else if (node.kind === 'blockquote') {
      const bq = document.createElement('blockquote');
      appendInline(bq, node.text, resolveImage);
      container.append(bq);
    } else if (node.kind === 'code') {
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = node.text;
      pre.append(code);
      container.append(pre);
    } else if (node.kind === 'list') {
      const list = document.createElement(node.ordered ? 'ol' : 'ul');
      for (const item of node.items) {
        const li = document.createElement('li');
        appendInline(li, item, resolveImage);
        list.append(li);
      }
      container.append(list);
    } else if (node.kind === 'table') {
      const wrap = document.createElement('div');
      wrap.className = 'learn-table-wrap';
      const table = document.createElement('table');
      const thead = document.createElement('thead');
      const tr = document.createElement('tr');
      for (const cell of node.header) {
        const th = document.createElement('th');
        appendInline(th, cell, resolveImage);
        tr.append(th);
      }
      thead.append(tr);
      table.append(thead);
      const tbody = document.createElement('tbody');
      for (const row of node.rows) {
        const r = document.createElement('tr');
        for (const cell of row) {
          const td = document.createElement('td');
          appendInline(td, cell, resolveImage);
          r.append(td);
        }
        tbody.append(r);
      }
      table.append(tbody);
      wrap.append(table);
      container.append(wrap);
    } else if (node.kind === 'pianospace') {
      const holder = document.createElement('div');
      holder.className = 'learn-block-slot';
      if (node.ref) holder.dataset.stepAnchor = node.ref;
      if (renderBlock) renderBlock(holder, node);
      container.append(holder);
    }
  }
}
