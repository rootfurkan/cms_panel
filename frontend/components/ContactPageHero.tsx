'use client';

import { motion } from 'framer-motion';

interface Props {
  title: string;
  subtitle: string;
}

export default function ContactPageHero({ title, subtitle }: Props) {
  return (
    <section
      className="relative py-40 overflow-hidden grid-bg"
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
              Birlikte Çalışalım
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
          {subtitle && (
            <p
              className="mt-6 text-base font-light max-w-xl"
              style={{ color: 'var(--theme-text)' }}
            >
              {subtitle}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
