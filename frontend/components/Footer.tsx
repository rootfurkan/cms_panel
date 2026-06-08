'use client'
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { sanitizeSvgIcon } from '@/lib/sanitize';

interface Props {
  settings: Record<string, string>;
}

interface SocialItem {
  id: string;
  platform: string;
  url: string;
  icon: string;
}

export default function Footer({ settings }: Props) {
  const siteName = settings.site_name || 'Arkitek';
  const description = settings.site_description || '';
  const address = settings.address || '';
  const phone = settings.phone || '';
  const email = settings.contact_email || settings.email || '';

  let socials: SocialItem[] = [];
  try { socials = JSON.parse(settings.social_links || '[]'); } catch {}

  const [footerLinks, setFooterLinks] = useState<{ id: number; label: string; url: string }[]>([]);

  useEffect(() => {
    fetch('http://localhost:3001/api/public/menus/location/footer')
      .then(r => r.json())
      .then(d => { if (d?.items) setFooterLinks(d.items); })
      .catch(() => {});
  }, []);

  const quickLinks = footerLinks.length > 0 ? footerLinks : [
    { id: 1, url: '/hakkimizda', label: 'Hakkımızda' },
    { id: 2, url: '/projeler', label: 'Projeler' },
    { id: 3, url: '/hizmetler', label: 'Hizmetler' },
    { id: 4, url: '/blog', label: 'Blog' },
    { id: 5, url: '/iletisim', label: 'İletişim' },
  ];

  return (
    <footer style={{ backgroundColor: 'var(--theme-dark)', color: 'white' }}>
      <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, #b8955a, transparent)' }} />

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px' }}>
        {/* GRID: mobil alt alta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand col */}
          <div className="lg:col-span-2 flex flex-col gap-6 items-start text-left">
            {settings.logo ? (
              <img
                src={settings.logo}
                alt={siteName}
                style={{
                  height: '44px',
                  width: 'auto',
                  objectFit: 'contain',
                  filter: 'brightness(0) invert(1)',
                  display: 'block',          // ✅ kaymayı engeller
                  alignSelf: 'flex-start',   // ✅ sola hizalar
                }}
              />
            ) : (
              <span
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: '2rem',
                  letterSpacing: '0.1em',
                  color: 'white',
                  alignSelf: 'flex-start', // ✅ sola hizalar
                }}
              >
                {siteName}
              </span>
            )}

            {description && (
              <p style={{ fontSize: '0.875rem', lineHeight: '1.7', color: 'rgba(255,255,255,0.45)', fontWeight: 300, maxWidth: '340px' }}>
                {description}
              </p>
            )}

            {/* Socials */}
            {socials.length > 0 && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      width: '38px',
                      height: '38px',
                      border: '1px solid rgba(255,255,255,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'rgba(255,255,255,0.4)',
                      transition: 'all 0.3s',
                      textDecoration: 'none',
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--theme-primary)';
                      (e.currentTarget as HTMLAnchorElement).style.color = 'var(--theme-primary)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(255,255,255,0.15)';
                      (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.4)';
                    }}
                  >
                    {/* ✅ ikonları geri getiren kısım */}
                    <span
                      style={{
                        width: '16px',
                        height: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      dangerouslySetInnerHTML={{ __html: sanitizeSvgIcon(s.icon) }}
                    />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div className="flex flex-col gap-4 items-start text-left">
            <h4 style={{ fontSize: '0.7rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>
              Hızlı Linkler
            </h4>
            {quickLinks.map((link) => (
              <Link
                key={link.id}
                href={link.url.startsWith('/') ? link.url : `/${link.url.split('/').slice(1).join('/')}`}
                style={{
                  fontSize: '0.875rem',
                  color: 'rgba(255,255,255,0.45)',
                  textDecoration: 'none',
                  fontWeight: 300,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'color 0.3s'
                }}
                onMouseEnter={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'var(--theme-primary)'}
                onMouseLeave={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.45)'}
              >
                <span style={{ display: 'block', height: '1px', width: '14px', backgroundColor: 'rgba(255,255,255,0.2)', flexShrink: 0 }} />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-4 items-start text-left">
            <h4 style={{ fontSize: '0.7rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>
              İletişim
            </h4>

            {address && (
              <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.45)', fontWeight: 300, lineHeight: 1.6 }}>
                {address}
              </p>
            )}
            {phone && (
              <a
                href={`tel:${phone}`}
                style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.45)', textDecoration: 'none', fontWeight: 300, transition: 'color 0.3s' }}
                onMouseEnter={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'var(--theme-primary)'}
                onMouseLeave={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.45)'}
              >
                {phone}
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.45)', textDecoration: 'none', fontWeight: 300, transition: 'color 0.3s' }}
                onMouseEnter={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'var(--theme-primary)'}
                onMouseLeave={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.45)'}
              >
                {email}
              </a>
            )}
          </div>
        </div>

        {/* Bottom */}
        <div style={{ marginTop: '64px', paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.05em' }}>
            © {new Date().getFullYear()} {siteName}. Tüm hakları saklıdır.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'block', width: '16px', height: '1px', backgroundColor: 'var(--theme-primary)' }} />
            <span style={{ fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)' }}>
              Mimarlık & Tasarım
            </span>
            <span style={{ display: 'block', width: '16px', height: '1px', backgroundColor: 'var(--theme-primary)' }} />
          </div>
        </div>
      </div>
    </footer>
  );
}