export interface SectionDef {
  id: string;
  label: string;
}

/** Tüm kayıtlı bölümler — yeni bölüm eklemek için buraya bir satır ekle */
export const SECTION_DEFS: SectionDef[] = [
  { id: 'hero',       label: 'Hero' },
  { id: 'stats',      label: 'İstatistikler' },
  { id: 'about',      label: 'Hakkımızda' },
  { id: 'services',   label: 'Hizmetler' },
  { id: 'portfolio',  label: 'Projeler' },
  { id: 'blog',       label: 'Blog & Haberler' },
  { id: 'cta',        label: 'CTA Blokları' },
  { id: 'gallery',    label: 'Galeri' },
  { id: 'references', label: 'Referanslar' },
  { id: 'contact',    label: 'İletişim' },
];

export interface SectionConfig {
  id: string;
  visible: boolean;
}

/** pageData.sections_config JSON'unu parse eder.
 *  Kaydedilmiş config'de olmayan yeni bölümleri sona ekler (visible: true).
 */
export function parseSectionsConfig(raw?: string): SectionConfig[] {
  let saved: SectionConfig[] = [];
  try {
    const parsed = JSON.parse(raw || '');
    if (Array.isArray(parsed) && parsed.length > 0) saved = parsed;
  } catch {}

  if (saved.length === 0) {
    return SECTION_DEFS.map(s => ({ id: s.id, visible: true }));
  }

  // Kayıtlı config'de olmayan yeni section'ları sona ekle
  const savedIds = new Set(saved.map(s => s.id));
  const missing = SECTION_DEFS
    .filter(def => !savedIds.has(def.id))
    .map(def => ({ id: def.id, visible: true }));

  return [...saved, ...missing];
}
