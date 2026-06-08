'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/context/TranslationContext';
import SloganMarquee from '@/components/SloganMarquee';

interface Props {
  data: Record<string, string>;
  settings: Record<string, string>;
}

export default function Hero({ data, settings }: Props) {
  const { lang } = useTranslation();
  const t = (tr: string, en: string) => lang === 'en' ? en : tr;
  const [loaded, setLoaded] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => { setLoaded(true); }, []);

  const heroType = data.hero_type || 'slider';
  const title = data.hero_title || settings.site_name || 'Mimarlik';
  const subtitle = data.hero_subtitle || 'Cozum Ortaginiz';
  const description = data.hero_description || 'Her projeyi ozgun bir deneyime donusturuyoruz.';
  const btn1Text = data.hero_btn_primary || 'Projelerimiz';
  const btn1Url = data.hero_btn_primary_url || '/projeler';
  const btn2Text = data.hero_btn_secondary || 'Hakkimizda';
  const btn2Url = data.hero_btn_secondary_url || '/hakkimizda';
  const videoUrl = data.hero_video || '';

  let slides: string[] = [];
  try { slides = JSON.parse(data.hero_slides || '[]'); } catch {}
  if (slides.length === 0 && data.hero_image) slides = [data.hero_image];
  if (slides.length === 0) slides = ['https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1920&q=80'];

  useEffect(() => {
    if (heroType !== 'slider' || slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((i) => (i + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroType, slides.length]);

  return (
    <>
      <section
        className="relative w-full overflow-hidden"
        style={{ height: '100svh', minHeight: '520px' }}
      >
        <div className="absolute inset-0">
          {heroType === 'video' && videoUrl ? (
            <>
              <video autoPlay muted loop playsInline className="w-full h-full object-cover">
                <source src={videoUrl} />
              </video>
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(105deg, rgba(10,10,10,0.75) 0%, rgba(10,10,10,0.45) 80%, rgba(10,10,10,0.3) 100%)' }}
              />
            </>
          ) : (
            <>
              <AnimatePresence mode="sync">
                <motion.img
                  key={slides[slideIndex]}
                  src={slides[slideIndex]}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                />
              </AnimatePresence>
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(105deg, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.5) 50%, rgba(10,10,10,0.2) 100%)' }}
              />
            </>
          )}
        </div>

        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        <div className="absolute top-24 left-6 w-8 h-8 border-t border-l opacity-40" style={{ borderColor: 'var(--theme-primary)' }} />
        <div className="absolute top-24 right-6 w-8 h-8 border-t border-r opacity-40" style={{ borderColor: 'var(--theme-primary)' }} />

        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-6 w-full pt-14 sm:pt-20">
            {loaded && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex items-center gap-4 mb-6"
              >
                <span className="h-px w-10 block" style={{ backgroundColor: 'var(--theme-primary)' }} />
                <span className="text-xs tracking-[0.35em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                  {subtitle}
                </span>
              </motion.div>
            )}

            {loaded && (
              <motion.h1
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="text-white mb-4 sm:mb-6"
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 'clamp(4rem, 7vw, 7.5rem)',
                  lineHeight: 0.92,
                  letterSpacing: '0.02em',
                }}
              >
                {title}
              </motion.h1>
            )}

            {loaded && (
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.6 }}
                className="text-base sm:text-lg font-light max-w-lg mb-8 sm:mb-10"
                style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.7 }}
              >
                {description}
              </motion.p>
            )}

            {loaded && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.75 }}
                className="flex flex-wrap items-center gap-3 sm:gap-4"
              >
                <Link
                  href={btn1Url}
                  className="group flex items-center gap-3 text-[11px] sm:text-xs tracking-[0.2em] uppercase font-medium px-5 py-3 sm:px-8 sm:py-4 transition-all duration-300"
                  style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'white'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--theme-primary)'; }}
                >
                  {btn1Text}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>

                <Link
                  href={btn2Url}
                  className="text-[11px] sm:text-xs tracking-[0.2em] uppercase font-medium px-5 py-3 sm:px-8 sm:py-4 border transition-all duration-300"
                  style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'white' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--theme-primary)'; e.currentTarget.style.color = 'var(--theme-primary)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)'; e.currentTarget.style.color = 'white'; }}
                >
                  {btn2Text}
                </Link>
              </motion.div>
            )}
          </div>
        </div>

        {heroType === 'slider' && slides.length > 1 && (
          <div className="absolute bottom-28 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlideIndex(i)}
                className="transition-all duration-400"
                style={{
                  width: i === slideIndex ? '24px' : '6px',
                  height: '6px',
                  backgroundColor: i === slideIndex ? 'var(--theme-primary)' : 'rgba(255,255,255,0.4)',
                  borderRadius: i === slideIndex ? '3px' : '50%',
                }}
              />
            ))}
          </div>
        )}

        {loaded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="absolute bottom-16 right-8 flex flex-col items-center gap-3 z-10"
          >
            <span
              className="text-xs tracking-[0.3em] uppercase"
              style={{ writingMode: 'vertical-rl', color: 'rgba(255,255,255,0.4)' }}
            >
              {t('Scroll', 'Scroll')}
            </span>
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
              <ArrowDown className="w-4 h-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
            </motion.div>
          </motion.div>
        )}
      </section>

      <SloganMarquee />
    </>
  );
}
