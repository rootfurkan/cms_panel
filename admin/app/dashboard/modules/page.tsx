'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import api from '@/lib/api';

interface Module {
  id: number;
  name: string;
  slug: string;
  description: string;
  version: string;
  isActive: boolean;
}

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchModules(); }, []);

  const fetchModules = async () => {
    try {
      const res = await api.get('/modules');
      setModules(res.data);
    } catch {
      toast.error('Modüller yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (slug: string, isActive: boolean) => {
    try {
      await api.put(`/modules/${slug}/toggle`, { isActive });
      toast.success(isActive ? 'Modül aktifleştirildi' : 'Modül devre dışı bırakıldı');
      fetchModules();
    } catch {
      toast.error('İşlem başarısız');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Modüller</h1>
        <p className="text-muted-foreground">Sistem modüllerini aktif veya pasif yapın</p>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((mod) => (
            <Card key={mod.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-base">{mod.name}</CardTitle>
                  <Badge variant="outline" className="text-xs">v{mod.version}</Badge>
                </div>
                <Switch
                  checked={mod.isActive}
                  onCheckedChange={(checked) => handleToggle(mod.slug, checked)}
                />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{mod.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}