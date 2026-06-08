import CodeRain from './CodeRain';

export default function LeftPanel() {
  return (
    <div
      className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative flex-col justify-between p-12 overflow-hidden"
      style={{ backgroundColor: '#0a0a0a' }}
    >
      {/* Canvas animasyonu */}
      <CodeRain />

      {/* Altta degrade — alıntı okunabilirliği için */}
      <div
        className="absolute inset-x-0 bottom-0 h-64 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(10,10,10,0.98) 0%, rgba(10,10,10,0.6) 60%, transparent 100%)',
          zIndex: 1,
        }}
      />

      {/* Logo */}
      <div className="relative" style={{ zIndex: 2 }}>
        <div className="flex items-center gap-3">
          <img src="/crm-logo.png" alt="" className="h-10 w-auto" />
        </div>
      </div>

      {/* Alıntı */}
      <div className="relative" style={{ zIndex: 2 }}>
        <div className="h-px w-12 mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.35)' }} />
        <blockquote>
          <i>
          <p
            className="text-xl font-light leading-relaxed mb-4 text-white"
            style={{ fontFamily: "'Georgia', serif", maxWidth: '480px' }}
          >
            "Her başarılı kurumun arkasında doğru yazılım kararı yatar."
          </p>
          </i>
        </blockquote>
      </div>
    </div>
  );
}
