'use client';

import { CSSProperties } from 'react';
import { sanitizeHtml } from '@/lib/sanitize';
import { parseContentShortcodes } from '@/lib/shortcodes';
import FormEmbed from '@/components/FormEmbed';

interface Props {
  content: string;
  className?: string;
  style?: CSSProperties;
}

export default function ShortcodeContent({ content, className, style }: Props) {
  const tokens = parseContentShortcodes(content || '');

  return (
    <div className={className} style={style}>
      {tokens.map((token, index) => {
        if (token.type === 'form') {
          return (
            <div key={`form-${index}`} className="not-prose my-8">
              <FormEmbed
                slug={token.slug}
                id={token.id}
                className="space-y-4 border rounded-lg p-5"
              />
            </div>
          );
        }

        const clean = sanitizeHtml(token.content);
        if (!clean.trim()) return null;

        return (
          <div
            key={`html-${index}`}
            dangerouslySetInnerHTML={{ __html: clean }}
          />
        );
      })}
    </div>
  );
}
