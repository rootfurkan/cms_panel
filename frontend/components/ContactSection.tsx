'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Send, Loader2 } from 'lucide-react';
import FormEmbed from '@/components/FormEmbed';
import { parseContentShortcodes } from '@/lib/shortcodes';

interface FormField {
  id: string; type: string; label: string;
  placeholder?: string; required?: boolean; width?: string;
  options?: string;
}
interface Props { settings: Record<string, string>; data?: Record<string, string>; }

export default function ContactSection({ settings, data = {} }: Props) {
  const [fields, setFields] = useState<FormField[]>([]);
  const [formId, setFormId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  let workingHours: { id: string; day: string; open: string; close: string }[] = [];
  try { workingHours = JSON.parse(settings.working_hours || '[]'); } catch {}

  const shortcodeRaw = data.contact_form_shortcode || settings.contact_form_shortcode || '';
  const formToken = parseContentShortcodes(shortcodeRaw).find((token) => token.type === 'form');

  useEffect(() => {
    if (formToken && formToken.type === 'form') return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/forms/slug/iletisim-formu`)
      .then(r => r.json())
      .then(d => {
        if (d?.id) {
          setFormId(d.id);
          const parsed: FormField[] = JSON.parse(d.fields);
          setFields(parsed);
          const initial: Record<string, any> = {};
          parsed.forEach(f => { initial[f.label] = f.type === 'checkbox' ? false : ''; });
          setFormData(initial);
        }
      })
      .catch(() => {});
  }, [formToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formId) return;
    setSending(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/forms/${formId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error();
      setSent(true);
    } catch {
      setError('Mesaj gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setSending(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 0', fontSize: '0.875rem', fontWeight: 300,
    background: 'transparent', color: 'white', border: 'none',
    borderBottom: '1px solid rgba(255,255,255,0.12)', outline: 'none',
    fontFamily: "'Outfit', sans-serif", transition: 'border-color 0.3s',
  };

const renderField = (field: FormField) => {
  const val = formData[field.label] ?? '';
  const onChange = (v: any) => setFormData(f => ({ ...f, [field.label]: v }));

  if (field.type === 'textarea') {
    return (
      <div key={field.id} className={field.width === 'full' ? 'col-span-1 sm:col-span-2' : 'col-span-1'}>
        <label className="block text-xs tracking-[0.2em] uppercase mb-2 font-medium" style={{ color: 'var(--theme-primary)' }}>
          {field.label} {field.required && '*'}
        </label>
        <textarea
          value={val}
          onChange={e => onChange(e.target.value)}
          required={field.required}
          placeholder={field.placeholder}
          rows={5}
          style={{ ...inputStyle, border: '1px solid rgba(255,255,255,0.12)', padding: '14px', resize: 'none', width: '100%' }}
          onFocus={e => e.target.style.borderColor = 'var(--theme-primary)'}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
        />
      </div>
    );
  }

  if (field.type === 'checkbox') {
    return (
      <div key={field.id} className="col-span-1 sm:col-span-2 flex items-center gap-3">
        <input
          type="checkbox"
          checked={!!val}
          onChange={e => onChange(e.target.checked)}
          required={field.required}
          style={{ width: '16px', height: '16px', accentColor: 'var(--theme-primary)', flexShrink: 0 }}
        />
        <label className="text-sm font-light" style={{ color: 'rgba(255,255,255,0.5)' }}>
          {field.label} {field.required && '*'}
        </label>
      </div>
    );
  }

if (field.type === 'select') {
  const options = field.options 
    ? field.options.split(',').map(s => s.trim()).filter(Boolean)
    : [];
  return (
    <div key={field.id} className={field.width === 'full' ? 'col-span-1 sm:col-span-2' : 'col-span-1'}>
      <label className="block text-xs tracking-[0.2em] uppercase mb-2 font-medium" style={{ color: 'var(--theme-primary)' }}>
        {field.label} {field.required && '*'}
      </label>
      <select
        value={val}
        onChange={e => onChange(e.target.value)}
        required={field.required}
        style={{
          ...inputStyle,
          cursor: 'pointer',
          appearance: 'none',
          WebkitAppearance: 'none',
          paddingRight: '32px',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23b8955a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 4px center',
        }}
        onFocus={e => e.target.style.borderBottomColor = 'var(--theme-primary)'}
        onBlur={e => e.target.style.borderBottomColor = 'rgba(255,255,255,0.12)'}
      >
        <option value="" disabled style={{ backgroundColor: 'var(--theme-dark)' }}>{field.placeholder || 'Seçiniz'}</option>
        {options.map((opt, i) => (
          <option key={i} value={opt} style={{ backgroundColor: 'var(--theme-dark)', color: 'white' }}>{opt}</option>
        ))}
      </select>
    </div>
  );
}

  if (field.type === 'date') {
    return (
      <div key={field.id} className={field.width === 'full' ? 'col-span-1 sm:col-span-2' : 'col-span-1'}>
        <label className="block text-xs tracking-[0.2em] uppercase mb-2 font-medium" style={{ color: 'var(--theme-primary)' }}>
          {field.label} {field.required && '*'}
        </label>
        <input
          type="date"
          value={val}
          onChange={e => onChange(e.target.value)}
          required={field.required}
          style={{
            ...inputStyle,
            colorScheme: 'dark',
          }}
          onFocus={e => e.target.style.borderBottomColor = 'var(--theme-primary)'}
          onBlur={e => e.target.style.borderBottomColor = 'rgba(255,255,255,0.12)'}
        />
      </div>
    );
  }

  if (field.type === 'radio') {
    let options: string[] = [];
    try { options = JSON.parse(field.placeholder || '[]'); } catch {
      options = (field.placeholder || '').split(',').map(s => s.trim()).filter(Boolean);
    }
    return (
      <div key={field.id} className={field.width === 'full' ? 'col-span-1 sm:col-span-2' : 'col-span-1'}>
        <label className="block text-xs tracking-[0.2em] uppercase mb-3 font-medium" style={{ color: 'var(--theme-primary)' }}>
          {field.label} {field.required && '*'}
        </label>
        <div className="flex flex-wrap gap-4">
          {options.map((opt, i) => (
            <label key={i} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={field.id}
                value={opt}
                checked={val === opt}
                onChange={() => onChange(opt)}
                required={field.required}
                style={{ accentColor: 'var(--theme-primary)' }}
              />
              <span className="text-sm font-light" style={{ color: 'rgba(255,255,255,0.6)' }}>{opt}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  // Default: text, email, tel, number, url
  return (
    <div key={field.id} className={field.width === 'full' ? 'col-span-1 sm:col-span-2' : 'col-span-1'}>
      <label className="block text-xs tracking-[0.2em] uppercase mb-2 font-medium" style={{ color: 'var(--theme-primary)' }}>
        {field.label} {field.required && '*'}
      </label>
      <input
        type={field.type}
        value={val}
        onChange={e => onChange(e.target.value)}
        required={field.required}
        placeholder={field.placeholder}
        style={inputStyle}
        onFocus={e => e.target.style.borderBottomColor = 'var(--theme-primary)'}
        onBlur={e => e.target.style.borderBottomColor = 'rgba(255,255,255,0.12)'}
      />
    </div>
  );
};

  return (
    <section className="relative py-32 overflow-hidden" style={{ backgroundColor: 'var(--theme-dark)' }}>
      <div className="blueprint-bg absolute inset-0" />
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg,transparent,#b8955a,transparent)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="flex items-center justify-center gap-4 mb-5">
            <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
            <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>{data.contact_eyebrow || 'Birlikte Çalışalım'}</span>
            <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', lineHeight: 1.05, color: 'white' }}
          >
            {data.contact_title || 'İletişime'}<br /><em style={{ color: 'var(--theme-primary)' }}>{data.contact_subtitle || 'Geçin'}</em>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-20">
          {/* Left info */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-2 space-y-10">
            {[
              { show: !!settings.address, icon: MapPin, label: 'Adres', value: settings.address, href: undefined },
              { show: !!settings.phone, icon: Phone, label: 'Telefon', value: settings.phone, href: `tel:${settings.phone}` },
              { show: !!(settings.contact_email || settings.email), icon: Mail, label: 'E-posta', value: settings.contact_email || settings.email, href: `mailto:${settings.contact_email || settings.email}` },
            ].filter(x => x.show).map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="flex gap-5">
                  <div className="w-11 h-11 border flex items-center justify-center flex-shrink-0" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.4)' }}>
                    <Icon className="w-4 h-4" style={{ color: 'var(--theme-primary)' }} />
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.2em] uppercase mb-1 font-medium" style={{ color: 'var(--theme-primary)' }}>{item.label}</p>
                    {item.href ? (
                      <a href={item.href} className="text-sm font-light" style={{ color: 'rgba(255,255,255,0.55)' }}>{item.value}</a>
                    ) : (
                      <p className="text-sm font-light leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>{item.value}</p>
                    )}
                  </div>
                </div>
              );
            })}
            {workingHours.length > 0 && (
              <div className="flex gap-5">
                <div className="w-11 h-11 border flex items-center justify-center flex-shrink-0" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.4)' }}>
                  <Clock className="w-4 h-4" style={{ color: 'var(--theme-primary)' }} />
                </div>
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase mb-3 font-medium" style={{ color: 'var(--theme-primary)' }}>Çalışma Saatleri</p>
                  <div className="space-y-1.5">
                    {workingHours.map(wh => (
                      <div key={wh.id} className="flex justify-between gap-8 text-sm font-light">
                        <span style={{ color: 'rgba(255,255,255,0.35)' }}>{wh.day}</span>
                        <span style={{ color: 'rgba(255,255,255,0.6)' }}>{wh.open} — {wh.close}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right form */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="lg:col-span-3">
            {formToken && formToken.type === 'form' ? (
              <FormEmbed
                slug={formToken.slug}
                id={formToken.id}
                className="space-y-5 border border-white/10 p-8"
              />
            ) : sent ? (
              <div className="flex flex-col items-center justify-center text-center py-20 space-y-5">
                <div className="w-16 h-16 border-2 flex items-center justify-center" style={{ borderColor: 'var(--theme-primary)' }}>
                  <Send className="w-6 h-6" style={{ color: 'var(--theme-primary)' }} />
                </div>
                <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '1.8rem', color: 'white' }}>Mesajınız İletildi</h3>
                <p className="text-sm font-light" style={{ color: 'rgba(255,255,255,0.45)' }}>En kısa sürede geri dönüş yapacağız.</p>
                <button onClick={() => setSent(false)} className="text-xs tracking-[0.2em] uppercase px-6 py-3 border mt-2" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.4)', color: 'var(--theme-primary)' }}>
                  Yeni Mesaj
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  {fields.map(f => renderField(f))}
                </div>
                {error && <p className="text-sm" style={{ color: '#c4603a' }}>{error}</p>}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-medium px-10 py-4 disabled:opacity-50 transition-all duration-300"
                    style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
                    onMouseEnter={e => { if (!sending) e.currentTarget.style.backgroundColor = 'white'; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--theme-primary)'; }}
                  >
                    {sending ? <><Loader2 className="w-4 h-4 animate-spin" /> Gönderiliyor</> : <><Send className="w-4 h-4" /> Gönder</>}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
