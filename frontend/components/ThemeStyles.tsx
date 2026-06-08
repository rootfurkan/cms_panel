const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function getThemeSettings(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${API_URL}/public/settings/group/theme`, { cache: 'no-store' });
    const data = await res.json();
    if (Array.isArray(data)) {
      return data.reduce((acc: Record<string, string>, item: any) => {
        acc[item.key] = item.value;
        return acc;
      }, {});
    }
    if (data && typeof data === 'object') return data;
    return {};
  } catch { return {}; }
}

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '184, 149, 90';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export default async function ThemeStyles() {
  const s = await getThemeSettings();

  const primary       = s.theme_primary        || '#b8955a';
  const dark          = s.theme_dark           || '#0a0a0a';
  const bg            = s.theme_bg             || '#f2ede6';
  const bgAlt         = s.theme_bg_alt         || '#f7f4ef';
  const bgDark        = s.theme_bg_dark        || '#0a0a0a';
  const text          = s.theme_text           || '#5a4a3a';
  const textMuted     = s.theme_text_muted     || '#8c7b6b';
  const textDark      = s.theme_text_dark      || '#2a1f14';
  const fontHeading   = s.theme_font_heading   || "'DM Serif Display', Georgia, serif";
  const fontBody      = s.theme_font_body      || "'Outfit', system-ui, sans-serif";
  const googleFonts   = s.theme_google_fonts   || '';

  const primaryRgb = hexToRgb(primary);
  const darkRgb    = hexToRgb(dark);
  const bgRgb      = hexToRgb(bg);

  const css = `
:root {
  --theme-primary: ${primary};
  --theme-primary-rgb: ${primaryRgb};
  --theme-dark: ${dark};
  --theme-dark-rgb: ${darkRgb};
  --theme-bg: ${bg};
  --theme-bg-rgb: ${bgRgb};
  --theme-bg-alt: ${bgAlt};
  --theme-bg-dark: ${bgDark};
  --theme-text: ${text};
  --theme-text-muted: ${textMuted};
  --theme-text-dark: ${textDark};
  --font-heading: ${fontHeading};
  --font-body: ${fontBody};
}
body { font-family: var(--font-body); background: var(--theme-bg); color: var(--theme-dark); }
::-webkit-scrollbar-thumb { background: var(--theme-primary) !important; }
::-webkit-scrollbar-track { background: var(--theme-dark) !important; }
.grid-bg {
  background-image:
    linear-gradient(rgba(var(--theme-primary-rgb),0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(var(--theme-primary-rgb),0.07) 1px, transparent 1px);
}
.grid-bg-dark {
  background-image:
    linear-gradient(rgba(var(--theme-primary-rgb),0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(var(--theme-primary-rgb),0.1) 1px, transparent 1px);
}
  `.trim();

  return (
    <>
      {googleFonts && (
        // eslint-disable-next-line @next/next/no-page-custom-font
        <link rel="stylesheet" href={googleFonts} />
      )}
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </>
  );
}
