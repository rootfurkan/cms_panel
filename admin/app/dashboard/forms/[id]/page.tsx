'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, GripVertical, Trash2, Type, Mail, Phone, Hash, AlignLeft, List, CheckSquare, Calendar, ToggleLeft } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import api from '@/lib/api';

interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string;
  width: 'full' | 'half';
}

const FIELD_TYPES = [
  { type: 'text', label: 'Metin', icon: Type, description: 'Tek satır metin' },
  { type: 'email', label: 'Email', icon: Mail, description: 'Email adresi' },
  { type: 'tel', label: 'Telefon', icon: Phone, description: 'Telefon numarası' },
  { type: 'number', label: 'Sayı', icon: Hash, description: 'Sayısal değer' },
  { type: 'textarea', label: 'Uzun Metin', icon: AlignLeft, description: 'Çok satır metin' },
  { type: 'select', label: 'Seçim Kutusu', icon: List, description: 'Açılır liste' },
  { type: 'checkbox', label: 'Onay Kutusu', icon: CheckSquare, description: 'Tek onay' },
  { type: 'date', label: 'Tarih', icon: Calendar, description: 'Tarih seçici' },
  { type: 'toggle', label: 'Toggle', icon: ToggleLeft, description: 'Açık/Kapalı' },
];

function FieldPreview({ field }: { field: FormField }) {
  return (
    <div className="w-full">
      <Label className="text-sm mb-1 block">
        {field.label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {field.type === 'textarea' ? (
        <textarea className="w-full p-2 border rounded-md text-sm bg-gray-50 dark:bg-gray-800 min-h-[80px] resize-none" placeholder={field.placeholder} disabled />
      ) : field.type === 'select' ? (
        <select className="w-full p-2 border rounded-md text-sm bg-gray-50 dark:bg-gray-800" disabled>
          <option>{field.placeholder || 'Seçiniz...'}</option>
          {field.options?.split(',').map((opt) => <option key={opt}>{opt.trim()}</option>)}
        </select>
      ) : field.type === 'checkbox' ? (
        <div className="flex items-center gap-2">
          <input type="checkbox" disabled />
          <span className="text-sm text-muted-foreground">{field.placeholder || field.label}</span>
        </div>
      ) : field.type === 'toggle' ? (
        <div className="flex items-center gap-2">
          <div className="w-10 h-5 bg-gray-200 rounded-full" />
          <span className="text-sm text-muted-foreground">{field.placeholder || field.label}</span>
        </div>
      ) : (
        <input type={field.type} className="w-full p-2 border rounded-md text-sm bg-gray-50 dark:bg-gray-800" placeholder={field.placeholder} disabled />
      )}
    </div>
  );
}

export default function FormBuilderPage() {
  const { id } = useParams();
  const [formName, setFormName] = useState('');
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [saving, setSaving] = useState(false);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const draggedType = useRef<string | null>(null);
  const draggedFieldId = useRef<string | null>(null);

  useEffect(() => {
    api.get(`/forms/${id}`).then((res) => {
      setFormName(res.data.name);
      setFields(JSON.parse(res.data.fields || '[]'));
    }).catch(() => toast.error('Form yüklenemedi'));
  }, [id]);

  const handleDragStartType = (type: string) => {
    draggedType.current = type;
    draggedFieldId.current = null;
  };

  const handleDragStartField = (fieldId: string) => {
    draggedFieldId.current = fieldId;
    draggedType.current = null;
  };

  const handleDragOverField = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const isBottom = y > rect.height / 2;
    setDragOverId(isBottom ? `${targetId}-bottom` : `${targetId}-top`);
  };

  const handleDropOnCanvas = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedType.current) {
      const newField: FormField = {
        id: Date.now().toString(),
        type: draggedType.current,
        label: FIELD_TYPES.find((f) => f.type === draggedType.current)?.label || 'Alan',
        placeholder: '',
        required: false,
        width: 'full',
      };
      setFields((prev) => [...prev, newField]);
      setSelectedField(newField);
      draggedType.current = null;
    }
    setDragOverId(null);
  };

  const handleDropOnField = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const isBottom = dragOverId === `${targetId}-bottom`;

    if (draggedFieldId.current && draggedFieldId.current !== targetId) {
      const from = draggedFieldId.current;
      setFields((prev) => {
        const arr = [...prev];
        const fromIdx = arr.findIndex((f) => f.id === from);
        const [removed] = arr.splice(fromIdx, 1);
        const newToIdx = arr.findIndex((f) => f.id === targetId);
        const insertIdx = isBottom ? newToIdx + 1 : newToIdx;
        arr.splice(insertIdx, 0, removed);
        return arr;
      });
    } else if (draggedType.current) {
      const newField: FormField = {
        id: Date.now().toString(),
        type: draggedType.current,
        label: FIELD_TYPES.find((f) => f.type === draggedType.current)?.label || 'Alan',
        placeholder: '',
        required: false,
        width: 'full',
      };
      setFields((prev) => {
        const arr = [...prev];
        const toIdx = arr.findIndex((f) => f.id === targetId);
        const insertIdx = isBottom ? toIdx + 1 : toIdx;
        arr.splice(insertIdx, 0, newField);
        return arr;
      });
      setSelectedField(newField);
      draggedType.current = null;
    }
    setDragOverId(null);
  };

  const updateField = (id: string, key: string, value: any) => {
    setFields((prev) => prev.map((f) => f.id === id ? { ...f, [key]: value } : f));
    setSelectedField((prev) => prev?.id === id ? { ...prev, [key]: value } : prev);
  };

  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    if (selectedField?.id === id) setSelectedField(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/forms/${id}`, { name: formName, fields: JSON.stringify(fields) });
      toast.success('Form kaydedildi');
    } catch {
      toast.error('Kaydetme başarısız');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link href="/dashboard/forms">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <Input
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            className="text-lg font-bold border-none shadow-none p-0 h-auto focus-visible:ring-0 w-64"
          />
        </div>
        <Button onClick={handleSave} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Formu Kaydet'}</Button>
      </div>

      {/* 3 Kolon */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3.5fr 1.5fr', gap: 16, flex: 1, minHeight: 0 }}>

        {/* Sol: Alan Tipleri */}
        <div style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Card style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <CardHeader className="pb-2" style={{ flexShrink: 0 }}>
              <CardTitle className="text-sm">Form Öğeleri</CardTitle>
            </CardHeader>
            <CardContent style={{ overflowY: 'auto', flex: 1, padding: 12 }} className="space-y-2">
              {FIELD_TYPES.map((ft) => (
                <div
                  key={ft.type}
                  draggable
                  onDragStart={() => handleDragStartType(ft.type)}
                  style={{ userSelect: 'none' }}
                  className="flex items-center gap-2 p-2 border rounded-lg cursor-grab active:cursor-grabbing hover:bg-primary/5 hover:border-primary transition-colors"
                >
                  <ft.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium">{ft.label}</p>
                    <p className="text-xs text-muted-foreground">{ft.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Orta: Kanvas */}
        <div style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Card style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <CardHeader className="pb-2" style={{ flexShrink: 0 }}>
              <CardTitle className="text-sm">Form Önizleme</CardTitle>
              <p className="text-xs text-muted-foreground">Öğeleri sürükleyip buraya bırakın. Mavi çizgi nereye ekleneceğini gösterir.</p>
            </CardHeader>
            <CardContent
              style={{ overflowY: 'auto', flex: 1, padding: 16 }}
              onDragOver={(e) => { e.preventDefault(); if (!dragOverId) setDragOverId('canvas'); }}
              onDragLeave={(e) => { if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setDragOverId(null); }}
              onDrop={handleDropOnCanvas}
            >
              {fields.length === 0 ? (
                <div
                  className={`border-2 border-dashed rounded-lg text-center text-muted-foreground flex flex-col items-center justify-center transition-colors ${dragOverId === 'canvas' ? 'border-primary bg-primary/5' : ''}`}
                  style={{ minHeight: 300, padding: 48 }}
                >
                  <Type className="h-8 w-8 mb-2 opacity-30" />
                  <p className="text-sm">Sol taraftan form öğelerini sürükleyip buraya bırakın</p>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap gap-3">
                    {fields.map((field) => (
                      <div
                        key={field.id}
                        draggable
                        onDragStart={() => handleDragStartField(field.id)}
                        onDragOver={(e) => handleDragOverField(e, field.id)}
                        onDrop={(e) => handleDropOnField(e, field.id)}
                        onDragLeave={() => setDragOverId(null)}
                        onClick={() => setSelectedField(field)}
                        style={{
                          width: field.width === 'half' ? 'calc(50% - 6px)' : '100%',
                          userSelect: 'none',
                        }}
                        className={`group relative border-2 rounded-lg p-3 cursor-pointer transition-all
                          ${selectedField?.id === field.id ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'}
                          ${dragOverId === `${field.id}-top` ? 'border-t-4 border-t-blue-500' : ''}
                          ${dragOverId === `${field.id}-bottom` ? 'border-b-4 border-b-blue-500' : ''}
                        `}
                      >
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                          <button onClick={(e) => { e.stopPropagation(); removeField(field.id); }}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </button>
                        </div>
                        <FieldPreview field={field} />
                      </div>
                    ))}
                  </div>
                  <div style={{ paddingTop: 16 }}>
                    <button className="px-6 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium" disabled>
                      Gönder
                    </button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sağ: Alan Ayarları */}
        <div style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Card style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <CardHeader className="pb-2" style={{ flexShrink: 0 }}>
              <CardTitle className="text-sm">Alan Ayarları</CardTitle>
            </CardHeader>
            <CardContent style={{ overflowY: 'auto', flex: 1, padding: 12 }}>
              {!selectedField ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  Düzenlemek için bir alan seçin
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Etiket</Label>
                    <Input
                      value={selectedField.label}
                      onChange={(e) => updateField(selectedField.id, 'label', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Placeholder</Label>
                    <Input
                      value={selectedField.placeholder || ''}
                      onChange={(e) => updateField(selectedField.id, 'placeholder', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Genişlik</Label>
                    <Select
                      value={selectedField.width}
                      onValueChange={(v) => updateField(selectedField.id, 'width', v as 'full' | 'half')}
                    >
                      <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full">Tam Genişlik</SelectItem>
                        <SelectItem value="half">Yarım Genişlik</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {selectedField.type === 'select' && (
                    <div className="space-y-1">
                      <Label className="text-xs">Seçenekler (virgülle ayırın)</Label>
                      <Input
                        value={selectedField.options || ''}
                        onChange={(e) => updateField(selectedField.id, 'options', e.target.value)}
                        placeholder="Seçenek 1, Seçenek 2"
                        className="h-8 text-sm"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="required"
                      checked={selectedField.required}
                      onChange={(e) => updateField(selectedField.id, 'required', e.target.checked)}
                    />
                    <Label htmlFor="required" className="text-xs cursor-pointer">Zorunlu alan</Label>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded text-xs text-muted-foreground">
                      <p><span className="font-medium">Tür:</span> {FIELD_TYPES.find((f) => f.type === selectedField.type)?.label}</p>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={() => removeField(selectedField.id)}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />Alanı Sil
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}