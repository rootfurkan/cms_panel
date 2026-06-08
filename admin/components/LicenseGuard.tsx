'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, ShieldX, Megaphone, Info, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import axios from 'axios';

const LICENSE_SERVER = process.env.NEXT_PUBLIC_LICENSE_SERVER || 'http://localhost:3002/api';
const MEDIA_BASE = LICENSE_SERVER.replace('/api', '');

const typeConfig: Record<string, { icon: any; className: string }> = {
  INFO: { icon: Info, className: 'bg-blue-50 border-blue-200 text-blue-800' },
  WARNING: { icon: AlertTriangle, className: 'bg-yellow-50 border-yellow-200 text-yellow-800' },
  SUCCESS: { icon: CheckCircle2, className: 'bg-green-50 border-green-200 text-green-800' },
  ERROR: { icon: XCircle, className: 'bg-red-50 border-red-200 text-red-800' },
  ANNOUNCEMENT: { icon: Megaphone, className: 'bg-purple-50 border-purple-200 text-purple-800' },
};

export default function LicenseGuard({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'valid' | 'invalid' | 'setup'>('loading');
  const [reason, setReason] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [currentMessage, setCurrentMessage] = useState<any>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem('license_key');
    if (!key) { setStatus('setup'); return; }
    verifyLicense(key);
  }, []);

  const verifyLicense = async (key: string) => {
    try {
      const domain = window.location.hostname;
      const res = await axios.get(`${LICENSE_SERVER}/licenses/verify/${key}?domain=${domain}`);
      if (res.data.valid) {
        setStatus('valid');
        localStorage.setItem('license_key', key);
        if (res.data.messages?.length > 0) {
          setMessages(res.data.messages);
          setCurrentMessage(res.data.messages[0]);
          setDontShowAgain(false);
        }
      } else {
        setStatus('invalid');
        setReason(res.data.reason || 'Geçersiz lisans');
      }
    } catch {
      setStatus('valid');
    }
  };

  const handleSaveLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseKey.trim()) return;
    setSaving(true);
    try {
      const domain = window.location.hostname;
      const res = await axios.get(`${LICENSE_SERVER}/licenses/verify/${licenseKey.trim()}?domain=${domain}`);
      if (res.data.valid) {
        localStorage.setItem('license_key', licenseKey.trim());
        setStatus('valid');
        if (res.data.messages?.length > 0) {
          setMessages(res.data.messages);
          setCurrentMessage(res.data.messages[0]);
          setDontShowAgain(false);
        }
      } else {
        setReason(res.data.reason || 'Geçersiz lisans');
        setStatus('invalid');
      }
    } catch {
      setReason('Lisans sunucusuna bağlanılamadı');
      setStatus('invalid');
    } finally {
      setSaving(false);
    }
  };

  const handleCloseMessage = async (msg: any) => {
    // Sadece "bir daha gösterme" seçiliyse okundu olarak işaretle
    if (dontShowAgain) {
      const key = localStorage.getItem('license_key');
      if (key) {
        try {
          await axios.post(`${LICENSE_SERVER}/licenses/${key}/read/${msg.id}`);
        } catch {}
      }
    }

    const remaining = messages.filter((m) => m.id !== msg.id);
    setMessages(remaining);
    if (remaining.length > 0) {
      setCurrentMessage(remaining[0]);
      setDontShowAgain(false);
    } else {
      setCurrentMessage(null);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-3">
          <Shield className="h-12 w-12 text-primary mx-auto animate-pulse" />
          <p className="text-muted-foreground">Lisans doğrulanıyor...</p>
        </div>
      </div>
    );
  }

  if (status === 'invalid') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4 max-w-sm">
          <ShieldX className="h-16 w-16 text-red-500 mx-auto" />
          <h1 className="text-xl font-bold">Lisans Geçersiz</h1>
          <p className="text-muted-foreground text-sm">{reason}</p>
          <Button variant="outline" onClick={() => { localStorage.removeItem('license_key'); setStatus('setup'); }}>
            Lisans Anahtarını Değiştir
          </Button>
        </div>
      </div>
    );
  }

  if (status === 'setup') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-sm border space-y-6">
          <div className="text-center">
            <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
            <h1 className="text-xl font-bold">Lisans Aktivasyonu</h1>
            <p className="text-muted-foreground text-sm mt-2">Paneli kullanmak için lisans anahtarınızı girin</p>
          </div>
          <form onSubmit={handleSaveLicense} className="space-y-4">
            <div className="space-y-2">
              <Label>Lisans Anahtarı</Label>
              <Input
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="font-mono"
                required
              />
            </div>
            {reason && <p className="text-sm text-red-500">{reason}</p>}
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? 'Doğrulanıyor...' : 'Lisansı Etkinleştir'}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}

      {currentMessage && (
        <Dialog open={!!currentMessage} onOpenChange={() => handleCloseMessage(currentMessage)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {(() => {
                  const cfg = typeConfig[currentMessage.type] || typeConfig.INFO;
                  const Icon = cfg.icon;
                  return <><Icon className="h-5 w-5" />{currentMessage.title}</>;
                })()}
              </DialogTitle>
            </DialogHeader>

            {currentMessage.image && (
              <div className="rounded-lg overflow-hidden border bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
                <img
                  src={`${MEDIA_BASE}${currentMessage.image}`}
                  alt=""
                  className="w-full max-h-72 object-contain"
                />
              </div>
            )}

            <div className={`p-4 rounded-lg border ${typeConfig[currentMessage.type]?.className || typeConfig.INFO.className}`}>
              <p className="text-sm whitespace-pre-wrap">{currentMessage.body}</p>
            </div>

            {messages.length > 1 && (
              <p className="text-xs text-muted-foreground text-center">{messages.length - 1} mesaj daha var</p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="dont-show-again"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="dont-show-again" className="text-sm text-muted-foreground cursor-pointer">
                Bir daha gösterme
              </label>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => handleCloseMessage(currentMessage)}>Kapat</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}