'use client';

import { motion } from 'framer-motion';
import ShortcodeContent from '@/components/ShortcodeContent';

interface Props {
  title: string;
  content: string;
  settings: Record<string, string>;
}

export default function GenericPage({ title, content, settings }: Props) {
  const siteName = settings.site_name || 'Arkitek';
  return (
    <main>
      {/* ── Hero banner ── */}
      <section
        className="relative pt-40 pb-10 overflow-hidden grid-bg"
        style={{ backgroundColor: 'var(--theme-bg)' }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 mb-6">
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                {siteName}
              </span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(3rem, 8vw, 6rem)',
                lineHeight: 1,
                color: 'var(--theme-dark)',
              }}
            >
              {title}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* ── İçerik ── */}
      {content && (
        <section className="py-24" style={{ backgroundColor: 'var(--theme-bg)' }}>
          <div className="max-w-4xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="
                prose prose-lg max-w-none
                prose-headings:font-semibold
                prose-h1:text-4xl prose-h2:text-3xl prose-h3:text-2xl
                prose-p:leading-relaxed prose-p:font-light
                prose-a:text-[#b8955a] prose-a:no-underline hover:prose-a:underline
                prose-blockquote:border-l-[#b8955a] prose-blockquote:italic
                prose-strong:font-semibold
                prose-ul:list-disc prose-ol:list-decimal
                prose-li:leading-relaxed
                prose-hr:border-[rgba(var(--theme-primary-rgb),0.3)]
                prose-code:bg-[rgba(var(--theme-primary-rgb),0.1)] prose-code:px-1.5 prose-code:rounded
              "
              style={{ color: '#2a1f14' }}
            >
              <ShortcodeContent content={content} />
            </motion.div>
          </div>
        </section>
      )}
    </main>
  );
}
