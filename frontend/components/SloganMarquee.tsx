'use client';

const slogans = [
  'Mekanlara Kimlik, Markalara Hafiza',
  'Tasarimda Netlik, Uygulamada Guven',
  'Her Projede Kalici Etki',
  'Detaylarda Gizli Buyuk Fikirler',
  'Fonksiyon ve Estetik Ayni Cizgide',
  'Mimariyi Marka Deneyimine Donusturuyoruz',
];

export default function SloganMarquee() {
  const items = [...slogans, ...slogans];

  return (
    <section
      className="overflow-hidden border-y"
      style={{
        backgroundColor: 'var(--theme-bg-alt)',
        borderColor: 'rgba(var(--theme-primary-rgb), 0.18)',
      }}
    >
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-24" style={{ background: 'linear-gradient(90deg, var(--theme-bg-alt) 0%, rgba(var(--theme-bg-rgb),0) 100%)' }} />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-24" style={{ background: 'linear-gradient(270deg, var(--theme-bg-alt) 0%, rgba(var(--theme-bg-rgb),0) 100%)' }} />

        <div className="flex w-max anim-marquee py-4 sm:py-5">
          {items.map((slogan, index) => (
            <div
              key={`${slogan}-${index}`}
              className="mx-2 sm:mx-3 flex items-center gap-3 rounded-full border px-4 py-2 sm:px-6"
              style={{
                borderColor: 'rgba(var(--theme-primary-rgb), 0.22)',
                backgroundColor: 'rgba(255,255,255,0.55)',
                color: 'var(--theme-dark)',
              }}
            >
              <span
                className="block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--theme-primary)' }}
              />
              <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.28em] whitespace-nowrap">
                {slogan}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
