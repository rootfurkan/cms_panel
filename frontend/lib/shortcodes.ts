export type ContentToken =
  | { type: 'html'; content: string }
  | { type: 'form'; slug?: string; id?: number };

function parseAttributes(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))/g;
  let match: RegExpExecArray | null = attrRegex.exec(raw);

  while (match) {
    const key = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = value;
    match = attrRegex.exec(raw);
  }

  return attrs;
}

export function parseContentShortcodes(content: string): ContentToken[] {
  if (!content) return [];

  const tokens: ContentToken[] = [];
  const shortcodeRegex = /\[form\s+([^\]]+)\]/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null = shortcodeRegex.exec(content);

  while (match) {
    const [full, rawAttrs] = match;
    const start = match.index;
    const end = start + full.length;

    if (start > lastIndex) {
      tokens.push({ type: 'html', content: content.slice(lastIndex, start) });
    }

    const attrs = parseAttributes(rawAttrs);
    const id = attrs.id ? Number.parseInt(attrs.id, 10) : undefined;
    tokens.push({
      type: 'form',
      slug: attrs.slug,
      id: Number.isFinite(id) ? id : undefined,
    });

    lastIndex = end;
    match = shortcodeRegex.exec(content);
  }

  if (lastIndex < content.length) {
    tokens.push({ type: 'html', content: content.slice(lastIndex) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'html', content }];
}
