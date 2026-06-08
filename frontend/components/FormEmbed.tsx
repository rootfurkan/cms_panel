'use client';

import { useEffect, useMemo, useState } from 'react';

interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  width?: 'full' | 'half';
  options?: string;
}

interface FormResponse {
  id: number;
  name: string;
  fields: string;
}

interface Props {
  slug?: string;
  id?: number;
  className?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function FormEmbed({ slug, id, className }: Props) {
  const [form, setForm] = useState<FormResponse | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchForm = async () => {
      if (!slug && !id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const endpoint = id ? `${API_URL}/forms/${id}` : `${API_URL}/forms/slug/${slug}`;
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) throw new Error('FORM_NOT_FOUND');
        const data: FormResponse = await res.json();
        if (!mounted) return;

        const parsedFields: FormField[] = JSON.parse(data.fields || '[]');
        const initialValues: Record<string, string | boolean> = {};
        parsedFields.forEach((field) => {
          const isBool = field.type === 'checkbox' || field.type === 'toggle';
          initialValues[field.label] = isBool ? false : '';
        });

        setForm(data);
        setFields(parsedFields);
        setValues(initialValues);
      } catch {
        if (mounted) setError('Form yuklenemedi.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchForm();
    return () => { mounted = false; };
  }, [slug, id]);

  const hasFields = useMemo(() => fields.length > 0, [fields]);

  const setValue = (key: string, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const parseOptions = (field: FormField): string[] => {
    if (!field.options) return [];
    return field.options.split(',').map((item) => item.trim()).filter(Boolean);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/forms/${form.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error('SUBMIT_FAILED');
      setSent(true);
    } catch {
      setError('Form gonderilemedi. Lutfen tekrar deneyin.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className={className}>Form yukleniyor...</div>;
  }

  if (error && !form) {
    return <div className={className}>{error}</div>;
  }

  if (!form || !hasFields) {
    return <div className={className}>Form alani bulunamadi.</div>;
  }

  if (sent) {
    return <div className={className}>Mesajiniz alindi. Tesekkur ederiz.</div>;
  }

  return (
    <form onSubmit={submit} className={className || 'space-y-4'}>
      {fields.map((field) => {
        const val = values[field.label];
        const fullWidth = field.width !== 'half';

        if (field.type === 'textarea') {
          return (
            <div key={field.id} className={fullWidth ? 'w-full' : 'w-full md:w-[48%]'}>
              <label className="block text-sm mb-1">{field.label}</label>
              <textarea
                value={String(val || '')}
                onChange={(e) => setValue(field.label, e.target.value)}
                placeholder={field.placeholder}
                required={field.required}
                rows={4}
                className="w-full border rounded-md p-3 bg-transparent"
              />
            </div>
          );
        }

        if (field.type === 'select') {
          const options = parseOptions(field);
          return (
            <div key={field.id} className={fullWidth ? 'w-full' : 'w-full md:w-[48%]'}>
              <label className="block text-sm mb-1">{field.label}</label>
              <select
                value={String(val || '')}
                onChange={(e) => setValue(field.label, e.target.value)}
                required={field.required}
                className="w-full border rounded-md p-3 bg-transparent"
              >
                <option value="">{field.placeholder || 'Seciniz'}</option>
                {options.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          );
        }

        if (field.type === 'checkbox' || field.type === 'toggle') {
          return (
            <div key={field.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(val)}
                onChange={(e) => setValue(field.label, e.target.checked)}
                required={field.required}
              />
              <label className="text-sm">{field.label}</label>
            </div>
          );
        }

        return (
          <div key={field.id} className={fullWidth ? 'w-full' : 'w-full md:w-[48%]'}>
            <label className="block text-sm mb-1">{field.label}</label>
            <input
              type={field.type || 'text'}
              value={String(val || '')}
              onChange={(e) => setValue(field.label, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              className="w-full border rounded-md p-3 bg-transparent"
            />
          </div>
        );
      })}

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center px-5 py-2 rounded-md border text-sm disabled:opacity-60"
      >
        {submitting ? 'Gonderiliyor...' : 'Gonder'}
      </button>
    </form>
  );
}
