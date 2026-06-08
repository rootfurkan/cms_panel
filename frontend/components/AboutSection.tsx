'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from '@/context/TranslationContext';

interface Props {
  data: Record<string, string>;
  settings: Record<string, string>;
}

export default function AboutSection({ data, settings }: Props) {
  const { lang } = useTranslation();
  const t = (tr: string, en: string) => lang === 'en' ? en : tr;
  const subtitle = data.hero_subtitle || 'Çözüm Ortağınız';
  const title = data.about_title || t('Hakkımızda', 'About Us');
  const description = data.about_description || t('Yılların deneyimiyle mimarlık ve tasarım alanında öncü çözümler sunuyoruz.', 'We offer pioneering solutions in architecture and design with years of experience.');
  const image = data.about_image || 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&q=80';
  const btn = data.about_btn_text || t('Daha Fazla', 'Learn More');
  const btnUrl = data.about_btn_url || '/hakkimizda';

  return (
    <section className="relative py-32 overflow-hidden grid-bg" style={{ backgroundColor: 'var(--theme-bg)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.16,1,0.3,1] }}
            className="relative"
          >
            <div className="relative overflow-hidden" style={{ aspectRatio: '6/4' }}>
              <img src={image} alt={title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 opacity-20" style={{ background: 'linear-gradient(135deg, #b8955a 0%, transparent 60%)' }} />
            </div>
            <div className="absolute -bottom-4 -right-4 w-3/4 h-3/4 border -z-10" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.3)' }} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16,1,0.3,1] }}
            className="space-y-8"
          >
            <div>
              <div className="flex items-center gap-4 mb-5">
                <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                  {data.about_badge || t('Biz Kimiz?', 'Who Are We?')}
                </span>
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
                  lineHeight: 1.05,
                  color: 'var(--theme-dark)',
                }}
              >
                {title.includes('\n') ? title.split('\n').map((line, i) => (
                  <span key={i}>{line}{i < title.split('\n').length - 1 ? <br /> : ''}</span>
                )) : <>{title}</>}
              </h2>
            </div>

            <p className="text-base leading-relaxed font-light" style={{ color: 'var(--theme-text)', whiteSpace: 'pre-line' }}>
              {description}
            </p>

            <Link
              href={btnUrl}
              className="group inline-flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-medium pt-2"
              style={{ color: 'var(--theme-dark)' }}
            >
              <span className="h-px w-8 group-hover:w-14 transition-all duration-400" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              {btn}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
