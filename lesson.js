const repository = 'https://github.com/ItsHardikSoni/java8-tutorial';
const rawBase = 'https://raw.githubusercontent.com/ItsHardikSoni/java8-tutorial/master/';
const blobBase = `${repository}/blob/master/`;
const chapterPathPattern = /^\d{2}-[A-Za-z0-9-]+\/(?:Practice-Programs\/)?README\.md$/;
const path = new URLSearchParams(location.search).get('path') || '';
const titleElement = document.querySelector('#lesson-title');
const statusElement = document.querySelector('#lesson-status');
const bodyElement = document.querySelector('#lesson-body');
const tocElement = document.querySelector('#lesson-toc');
const githubLink = document.querySelector('#lesson-github-link');
const practiceLink = document.querySelector('#lesson-practice-link');

function githubBlobUrl(repoPath, hash = '') {
  const url = new URL(repoPath, blobBase);
  url.hash = hash;
  return url.href;
}

function readerUrl(repoPath, hash = '') {
  const url = new URL('lesson.html', location.href);
  url.searchParams.set('path', repoPath);
  url.hash = hash;
  return url.href;
}

function repoPathFromRawUrl(url) {
  const prefix = '/ItsHardikSoni/java8-tutorial/master/';
  if (url.origin !== new URL(rawBase).origin || !url.pathname.startsWith(prefix)) return null;
  return decodeURIComponent(url.pathname.slice(prefix.length));
}

function resolveMarkdownLink(target, sourcePath) {
  if (target.startsWith('#')) return { href: target, external: false };

  let url;
  try {
    url = new URL(target, new URL(sourcePath, rawBase));
  } catch {
    return { href: null, external: false };
  }

  if (!['http:', 'https:'].includes(url.protocol)) return { href: null, external: false };

  const repoPath = repoPathFromRawUrl(url);
  if (repoPath && chapterPathPattern.test(repoPath)) {
    return { href: readerUrl(repoPath, url.hash), external: false };
  }
  if (repoPath) return { href: githubBlobUrl(repoPath, url.hash), external: true };
  return { href: url.href, external: true };
}

function appendImage(parent, source, alt, sourcePath, attributes = {}) {
  let imageUrl;
  try {
    imageUrl = new URL(source, new URL(sourcePath, rawBase));
  } catch {
    return;
  }
  if (!['http:', 'https:'].includes(imageUrl.protocol)) return;
  const image = document.createElement('img');
  image.src = imageUrl.href;
  image.alt = alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.className = 'lesson-image';
  if (/^\d{1,4}$/.test(attributes.width || '')) image.width = Number(attributes.width);
  if (/^\d{1,4}$/.test(attributes.height || '')) image.height = Number(attributes.height);
  parent.append(image);
}

function appendInline(parent, text, sourcePath) {
  const tokenPattern = /(!?\[([^\]]*)\]\(([^)]+)\)|\*\*(.+?)\*\*|__(.+?)__|`([^`]+)`|\*(.+?)\*|_(.+?)_)/g;
  let lastIndex = 0;
  for (const match of text.matchAll(tokenPattern)) {
    if (match.index > lastIndex) parent.append(document.createTextNode(text.slice(lastIndex, match.index)));
    const token = match[0];
    if (token.startsWith('![')) {
      appendImage(parent, match[3].trim().split(/\s+["']/)[0], match[2], sourcePath);
    } else if (token.startsWith('[')) {
      const link = document.createElement('a');
      const target = resolveMarkdownLink(match[3].trim().split(/\s+["']/)[0], sourcePath);
      link.textContent = match[2];
      if (target.href) {
        link.href = target.href;
        if (target.external) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
      } else {
        parent.append(document.createTextNode(match[2]));
        lastIndex = match.index + token.length;
        continue;
      }
      parent.append(link);
    } else {
      const tagName = token.startsWith('**') || token.startsWith('__')
        ? 'strong'
        : token.startsWith('`')
          ? 'code'
          : 'em';
      const element = document.createElement(tagName);
      const content = match[4] || match[5] || match[6] || match[7] || match[8];
      element.textContent = content;
      parent.append(element);
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) parent.append(document.createTextNode(text.slice(lastIndex)));
}

function slugify(text) {
  return text.toLowerCase().trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function addHeadingId(heading, counts) {
  const slug = slugify(heading.textContent);
  const occurrence = counts.get(slug) || 0;
  counts.set(slug, occurrence + 1);
  heading.id = occurrence ? `${slug}-${occurrence}` : slug;
}

function isBlockStart(lines, index) {
  const line = lines[index];
  return /^#{1,6}\s/.test(line)
    || /^```/.test(line)
    || /^\s*(?:[-*+]|\d+\.)\s+/.test(line)
    || /^\s*>/.test(line)
    || /^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)
    || (/^\s*\|/.test(line) && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[index + 1] || ''));
}

function parseTableRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
}

function renderMarkdown(markdown, sourcePath) {
  const fragment = document.createDocumentFragment();
  const toc = [];
  const headingCounts = new Map();
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  let firstHeading = true;
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    const fence = line.match(/^\s*```([\w-]*)\s*$/);
    if (fence) {
      const codeLines = [];
      index += 1;
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      if (fence[1]) code.className = `language-${fence[1]}`;
      code.textContent = codeLines.join('\n');
      pre.append(code);
      fragment.append(pre);
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const heading = document.createElement(`h${level}`);
      appendInline(heading, headingMatch[2], sourcePath);
      addHeadingId(heading, headingCounts);
      if (firstHeading && level === 1) {
        titleElement.textContent = heading.textContent;
        firstHeading = false;
        index += 1;
        continue;
      }
      firstHeading = false;
      fragment.append(heading);
      if (level === 2 || level === 3) toc.push({ id: heading.id, label: heading.textContent, level });
      index += 1;
      continue;
    }

    if (/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)) {
      fragment.append(document.createElement('hr'));
      index += 1;
      continue;
    }

    if (/^\s*\|/.test(line) && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[index + 1] || '')) {
      const rows = [parseTableRow(line)];
      index += 2;
      while (index < lines.length && /^\s*\|/.test(lines[index])) {
        rows.push(parseTableRow(lines[index]));
        index += 1;
      }
      const wrapper = document.createElement('div');
      wrapper.className = 'lesson-table-wrap';
      const table = document.createElement('table');
      rows.forEach((row, rowIndex) => {
        const rowElement = document.createElement('tr');
        row.forEach(cellText => {
          const cell = document.createElement(rowIndex === 0 ? 'th' : 'td');
          appendInline(cell, cellText, sourcePath);
          rowElement.append(cell);
        });
        if (rowIndex === 0) {
          const head = document.createElement('thead');
          head.append(rowElement);
          table.append(head);
        } else {
          if (!table.tBodies.length) table.createTBody();
          table.tBodies[0].append(rowElement);
        }
      });
      wrapper.append(table);
      fragment.append(wrapper);
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quoteLines = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, '').trim());
        index += 1;
      }
      const quote = document.createElement('blockquote');
      appendInline(quote, quoteLines.join(' '), sourcePath);
      fragment.append(quote);
      continue;
    }

    if (/^\s*<img\b/i.test(line)) {
      const attributes = Object.fromEntries([...line.matchAll(/([\w-]+)=["']([^"']*)["']/g)].map(match => [match[1].toLowerCase(), match[2]]));
      if (attributes.src) {
        const wrapper = document.createElement('figure');
        appendImage(wrapper, attributes.src, attributes.alt || '', sourcePath, attributes);
        if (wrapper.childElementCount) fragment.append(wrapper);
      }
      index += 1;
      continue;
    }

    const listMatch = line.match(/^\s*(?:([-*+])|(\d+)\.)\s+(.+)$/);
    if (listMatch) {
      const ordered = Boolean(listMatch[2]);
      const list = document.createElement(ordered ? 'ol' : 'ul');
      if (ordered && listMatch[2] !== '1') list.start = Number(listMatch[2]);
      while (index < lines.length) {
        const itemMatch = lines[index].match(/^\s*(?:([-*+])|(\d+)\.)\s+(.+)$/);
        if (!itemMatch || Boolean(itemMatch[2]) !== ordered) break;
        const item = document.createElement('li');
        appendInline(item, itemMatch[3], sourcePath);
        list.append(item);
        index += 1;
      }
      fragment.append(list);
      continue;
    }

    const paragraphLines = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines, index)) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    const paragraph = document.createElement('p');
    appendInline(paragraph, paragraphLines.join(' '), sourcePath);
    fragment.append(paragraph);
  }

  return { fragment, toc };
}

function renderToc(items) {
  tocElement.replaceChildren();
  if (!items.length) {
    const hint = document.createElement('p');
    hint.className = 'lesson-sidebar-hint';
    hint.textContent = 'This lesson has no section headings.';
    tocElement.append(hint);
    return;
  }

  for (const item of items) {
    const link = document.createElement('a');
    link.className = `lesson-toc-link${item.level === 3 ? ' lesson-toc-sub' : ''}`;
    link.href = `#${item.id}`;
    link.textContent = item.label;
    tocElement.append(link);
  }
}

async function loadLesson() {
  if (!chapterPathPattern.test(path)) {
    statusElement.textContent = 'This lesson link is invalid. Return to the lessons list and choose a chapter.';
    return;
  }

  const sourceUrl = new URL(path, rawBase);
  githubLink.href = githubBlobUrl(path);
  const practicePath = path.replace(/\/(?:Practice-Programs\/)?README\.md$/, '/Practice-Programs/README.md');
  practiceLink.href = readerUrl(practicePath);
  document.querySelector('#lesson-kicker').textContent = `JAVA TRAIL · CHAPTER ${path.slice(0, 2)}`;

  try {
    const response = await fetch(sourceUrl);
    if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path}`);
    const markdown = await response.text();
    const { fragment, toc } = renderMarkdown(markdown, path);
    bodyElement.replaceChildren(fragment);
    bodyElement.hidden = false;
    statusElement.hidden = true;
    document.title = `${titleElement.textContent} — Java Trail`;
    renderToc(toc);
  } catch (error) {
    console.error('Unable to load lesson from GitHub.', error);
    statusElement.classList.add('lesson-status-error');
    statusElement.replaceChildren();
    const message = document.createElement('p');
    message.textContent = 'We couldn’t fetch this lesson from GitHub. Check your internet connection and try again.';
    const retry = document.createElement('button');
    retry.className = 'button button-primary';
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', loadLesson);
    const source = document.createElement('a');
    source.className = 'lesson-source-fallback';
    source.href = githubBlobUrl(path);
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = 'Open the formatted lesson on GitHub ↗';
    statusElement.append(message, retry, source);
  }
}

loadLesson();
