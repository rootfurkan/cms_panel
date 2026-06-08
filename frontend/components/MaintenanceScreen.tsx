import type { CSSProperties } from 'react';

interface Props {
  settings: Record<string, string>;
}

export default function MaintenanceScreen({ settings }: Props) {
  const title = settings.maintenance_title || 'Bakim Modu Aktif';
  const subtitle = settings.maintenance_subtitle || 'Kisa bir mola veriyoruz';
  const description =
    settings.maintenance_description ||
    'Sitemizi daha iyi hale getirmek icin calisiyoruz. Lutfen biraz sonra tekrar deneyin.';
  const image = settings.maintenance_image || '';

  const pageStyle: CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background:
      'radial-gradient(circle at 20% 20%, rgba(184,149,90,0.18) 0%, rgba(10,10,10,1) 42%), #0a0a0a',
    color: '#fff',
    padding: '24px',
  };

  return (
    <main style={pageStyle}>
      <section
        style={{
          width: '100%',
          maxWidth: 900,
          border: '1px solid rgba(255,255,255,0.12)',
          background: 'rgba(10,10,10,0.74)',
          backdropFilter: 'blur(6px)',
          padding: 32,
          display: 'grid',
          gap: 24,
          alignItems: 'center',
        }}
      >
        {image && (
          <img
            src={image}
            alt={title}
            style={{
              width: '100%',
              maxHeight: 340,
              objectFit: 'cover',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          />
        )}
        <div style={{ display: 'grid', gap: 12 }}>
          <p
            style={{
              margin: 0,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#b8955a',
              fontSize: 12,
            }}
          >
            {subtitle}
          </p>
          <h1 style={{ margin: 0, fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1.1 }}>{title}</h1>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.72)', fontSize: 16, lineHeight: 1.65 }}>
            {description}
          </p>
        </div>
      </section>
    </main>
  );
}

