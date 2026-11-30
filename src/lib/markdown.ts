import type { ReactNode } from 'react';
import { createElement, Fragment } from 'react';
import { isSafeHref } from '@/lib/blocks/common';
import { slugify } from '@/lib/utils';

/**
 * A deliberately tiny markdown subset — `## heading`, `### subheading`,
 * `- bullets`, `1. numbered`, paragraphs, `**bold**`, `*italic*` and
 * `[text](href)` links.
 *
 * Written by hand rather than pulled from npm because the input comes from the
 * admin panel only: no HTML passthrough means no sanitiser to get wrong, and
 * the render output is React elements, never `dangerouslySetInnerHTML`.
 */

type Block =
  | { kind: 'h2' | 'h3' | 'p'; text: string }
  | { kind: 'ul' | 'ol'; items: string[] };

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  const chunks = source.replace(/\r\n/g, '\n').split(/\n{2,}/);

  for (const raw of chunks) {
    const chunk = raw.trim();
    if (!chunk) continue;

    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);

    /**
     * A paragraph ends wherever the *kind* of line changes, not only at a blank
     * line. Previously a heading immediately followed by a sentence swallowed
     * the sentence into the <h2>, and a list written straight under a line of
     * text turned into a paragraph full of hyphens — both of which happen
     * constantly when writing in the admin panel.
     */
    let paragraph: string[] = [];
    let list: { kind: 'ul' | 'ol'; items: string[] } | null = null;

    const flush = () => {
      if (paragraph.length) {
        blocks.push({ kind: 'p', text: paragraph.join(' ') });
        paragraph = [];
      }
      if (list) {
        blocks.push(list);
        list = null;
      }
    };

    for (const line of lines) {
      const bullet = /^[-*]\s+(.*)$/.exec(line);
      const numbered = /^\d+\.\s+(.*)$/.exec(line);

      if (line.startsWith('### ')) {
        flush();
        blocks.push({ kind: 'h3', text: line.slice(4) });
      } else if (line.startsWith('## ')) {
        flush();
        blocks.push({ kind: 'h2', text: line.slice(3) });
      } else if (bullet) {
        if (paragraph.length) flush();
        if (list?.kind !== 'ul') {
          if (list) flush();
          list = { kind: 'ul', items: [] };
        }
        list.items.push(bullet[1]);
      } else if (numbered) {
        if (paragraph.length) flush();
        if (list?.kind !== 'ol') {
          if (list) flush();
          list = { kind: 'ol', items: [] };
        }
        list.items.push(numbered[1]);
      } else {
        if (list) flush();
        paragraph.push(line);
      }
    }
    flush();
  }

  return blocks;
}

/**
 * Renders `**bold**`, `*italic*` and `[text](href)` inside a line.
 *
 * The link is the only construct here that can point anywhere, so the href is
 * checked against the same allow-list the page builder uses. A rejected link
 * degrades to its own text: the sentence still reads, and there is no way to
 * smuggle `javascript:` in through a body of copy.
 */
function inline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];

    if (token.startsWith('[')) {
      const split = token.indexOf('](');
      const label = token.slice(1, split);
      const href = token.slice(split + 2, -1);
      if (isSafeHref(href) && href) {
        const external = /^https?:/i.test(href);
        nodes.push(
          createElement(
            'a',
            {
              key: `${keyPrefix}-a${i}`,
              href,
              className: 'underline underline-offset-4 transition-colors hover:text-accent',
              ...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {}),
            },
            label,
          ),
        );
      } else {
        nodes.push(label);
      }
    } else if (token.startsWith('**')) {
      nodes.push(createElement('strong', { key: `${keyPrefix}-b${i}` }, token.slice(2, -2)));
    } else {
      nodes.push(createElement('em', { key: `${keyPrefix}-i${i}` }, token.slice(1, -1)));
    }
    last = match.index + token.length;
    i += 1;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** The text of a line with its inline markup removed. */
function plainInline(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*\*?/g, '');
}

export type MarkdownHeading = { id: string; text: string };

/**
 * The `##` headings of a body, each with the anchor `renderMarkdown` gives it
 * when asked to (`headingIds`): the contents list of a long page is built
 * from the same text, so the two can never disagree. Ids are unique within
 * the body.
 */
export function markdownHeadings(source: string): MarkdownHeading[] {
  const seen = new Map<string, number>();
  return parseMarkdown(source)
    .filter((block): block is { kind: 'h2'; text: string } => block.kind === 'h2')
    .map((block) => {
      const text = plainInline(block.text);
      const base = slugify(text) || 'sezione';
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return { id: count ? `${base}-${count + 1}` : base, text };
    });
}

/**
 * Render a markdown string as React elements. Class names are opt-in, and so
 * are heading anchors: two bodies on one page (sections of the page builder)
 * could otherwise give two headings the same id.
 */
export function renderMarkdown(
  source: string,
  classes?: Partial<Record<Block['kind'], string>>,
  options?: { headingIds?: boolean },
): ReactNode {
  const blocks = parseMarkdown(source);
  const anchors = options?.headingIds ? markdownHeadings(source) : [];
  let h2Index = 0;
  return createElement(
    Fragment,
    null,
    ...blocks.map((block, index) => {
      const key = `md-${index}`;
      if (block.kind === 'h2' && anchors.length) {
        const anchor = anchors[h2Index++];
        return createElement(block.kind, { key, id: anchor?.id, className: classes?.h2 }, ...inline(block.text, key));
      }
      if ('items' in block) {
        return createElement(
          block.kind,
          { key, className: classes?.[block.kind] },
          ...block.items.map((item, i) =>
            createElement('li', { key: `${key}-${i}` }, ...inline(item, `${key}-${i}`)),
          ),
        );
      }
      return createElement(
        block.kind,
        { key, className: classes?.[block.kind] },
        ...inline(block.text, key),
      );
    }),
  );
}

/** Plain-text version, used for meta descriptions and JSON-LD. */
export function markdownToPlainText(source: string, maxLength = 300): string {
  const text = source
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')
    .replace(/\*\*?/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).replace(/\s+\S*$/, '')}…`;
}
