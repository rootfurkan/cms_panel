'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

interface Props {
  data: Record<string, string>;
}

function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export default function StatsSection({ data }: Props) {
  const stats = [
    {
      value: parseInt(data.stat_projects || '150'),
      suffix: '+',
      label: data.stat_projects_label || 'Proje',
    },
    {
      value: parseInt(data.stat_customers || '500'),
      suffix: '+',
      label: data.stat_customers_label || 'Müşteri',
    },
    {
      value: parseInt(data.stat_experience || '25'),
      suffix: '',
      label: data.stat_experience_label || 'Yıl Deneyim',
    },
    {
      value: parseInt(data.stat_extra || '48'),
      suffix: '',
      label: data.stat_extra_label || 'Ödül',
    },
  ];

  return (
    <section className="relative py-20 blueprint-bg overflow-hidden">
      {/* Gold lines */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg,transparent,#b8955a,transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg,transparent,#b8955a,transparent)' }} />

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0" style={{ maxWidth: '100%' }}>
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="relative text-center py-8 md:py-0 px-4"
            >
              {i > 0 && (
                <div
                  className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-px h-16"
                  style={{ backgroundColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                />
              )}
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 'clamp(3rem, 6vw, 5rem)',
                  color: 'var(--theme-primary)',
                  lineHeight: 1,
                  letterSpacing: '0.02em',
                }}
              >
                <Counter target={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-xs tracking-[0.2em] uppercase mt-2 font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}