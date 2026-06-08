'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LanguageSwitch from '@/components/LanguageSwitch';

interface NavItem { id: number; label: string; url: string; children?: NavItem[]; }
interface Props { settings: Record<string, string>; translationEnabled?: boolean; }

export default function Navbar({ settings, translationEnabled }: Props) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navItems, setNavItems] = useState<NavItem[]>([]);

  // Anasayfa + scroll edilmemiş → şeffaf, beyaz metin; diğer her durum → açık zemin, koyu metin
  const isDark = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

useEffect(() => {
  fetch('http://localhost:3001/api/public/menus/location/header')
    .then(r => r.json())
    .then(d => {
      if (d?.items) setNavItems(d.items);
    })
    .catch(() => {});
}, []);

  const logo = settings.logo;
  const siteName = settings.site_name || 'Arkitek';

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-3 border-b'
          : 'py-6'
      }`}
        style={{
          backgroundColor: isDark ? 'transparent' : 'rgba(242,237,230,0.97)',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderColor: scrolled ? 'rgba(var(--theme-primary-rgb),0.2)' : 'transparent',
        }}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group z-10">
            {logo ? (
              <img src={logo} alt={siteName} className="h-9 w-auto object-contain" />
            ) : (
              <div className="flex items-center gap-2">
                <div className="relative w-7 h-7 flex-shrink-0">
                  <div
                    className="absolute inset-0 border rotate-45 transition-transform duration-700 group-hover:rotate-90"
                    style={{ borderColor: 'var(--theme-primary)' }}
                  />
                  <div
                    className="absolute inset-1.5 rotate-45 transition-transform duration-700 group-hover:rotate-0"
                    style={{ backgroundColor: 'var(--theme-primary)' }}
                  />
                </div>
                <span
                  className="font-display text-2xl tracking-widest transition-colors duration-300"
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    color: isDark ? 'white' : 'var(--theme-dark)',
                    letterSpacing: '0.15em',
                  }}
                >
                  {siteName}
                </span>
              </div>
            )}
          </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-10">
        {navItems.map((item) => (
            <div key={item.id} className="relative group">
            <Link
                href={item.url.startsWith('http') ? `/${item.url.split('/').slice(1).join('/')}` : item.url.startsWith('/') ? item.url : `/${item.url}`}
                className="relative text-xs tracking-[0.2em] uppercase font-medium transition-colors duration-300 flex items-center gap-1"
                style={{ color: isDark ? 'rgba(255,255,255,0.85)' : 'var(--theme-dark)' }}
            >
                {item.label}
                {item.children && item.children.length > 0 && (
                <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                )}
                <span
                className="absolute -bottom-0.5 left-0 h-px w-0 group-hover:w-full transition-all duration-300"
                style={{ backgroundColor: 'var(--theme-primary)' }}
                />
            </Link>

            {/* Submenu */}
            {item.children && item.children.length > 0 && (
                <div
                className="absolute top-full left-0 mt-3 min-w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-50"
                style={{ backgroundColor: 'var(--theme-dark)', border: '1px solid rgba(var(--theme-primary-rgb),0.2)' }}
                >
                {item.children.map((child: NavItem) => (
                    <Link
                    key={child.id}
                    href={child.url.startsWith('http') ? `/${child.url.split('/').slice(1).join('/')}` : child.url.startsWith('/') ? child.url : `/${child.url}`}
                    className="block px-5 py-3 text-xs tracking-[0.15em] uppercase font-medium transition-colors duration-200"
                    style={{ color: 'rgba(255,255,255,0.6)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--theme-primary)'; e.currentTarget.style.backgroundColor = 'rgba(var(--theme-primary-rgb),0.05)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                    {child.label}
                    </Link>
                ))}
                </div>
            )}
            </div>
        ))}
        </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-5">
            {translationEnabled && <LanguageSwitch isDark={isDark} />}
            <Link
              href="/iletisim"
              className="text-xs tracking-[0.2em] uppercase px-6 py-2.5 font-medium transition-all duration-300"
              style={{
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.6)' : 'var(--theme-dark)'}`,
                color: isDark ? 'white' : 'var(--theme-dark)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--theme-primary)';
                e.currentTarget.style.borderColor = 'var(--theme-primary)';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = isDark ? 'rgba(255,255,255,0.6)' : 'var(--theme-dark)';
                e.currentTarget.style.color = isDark ? 'white' : 'var(--theme-dark)';
              }}
            >
              İletişim
            </Link>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden z-10 transition-colors duration-300"
            style={{ color: isDark ? 'white' : 'var(--theme-dark)' }}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile fullscreen menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-center px-10"
            style={{ backgroundColor: 'var(--theme-dark)' }}
          >
            <div className="space-y-2">
              {navItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                >
                  <Link
                    href={item.url.startsWith('/') ? item.url : `/${item.url.split('/').slice(1).join('/')}`}
                    onClick={() => setMenuOpen(false)}
                    className="block font-display text-6xl text-white hover:text-gold transition-colors duration-200"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.05em', color: 'white' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--theme-primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'white'}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute bottom-10 left-10 text-xs tracking-widest uppercase"
              style={{ color: 'rgba(255,255,255,0.3)' }}
            >
              {settings.contact_email || ''}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}