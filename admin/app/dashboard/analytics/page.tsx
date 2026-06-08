'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Users, Eye, Clock, TrendingUp, Globe, Monitor, Smartphone, Tablet } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '@/lib/api';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe'];

const generateDemoData = (days: number) => {
  const data = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
      sessions: Math.floor(Math.random() * 300) + 100,
      users: Math.floor(Math.random() * 200) + 80,
      pageviews: Math.floor(Math.random() * 600) + 200,
    });
  }
  return data;
};

const demoTrafficSources = [
  { name: 'Organik Arama', value: 45 },
  { name: 'Direkt', value: 25 },
  { name: 'Sosyal Medya', value: 15 },
  { name: 'Referans', value: 10 },
  { name: 'Diğer', value: 5 },
];

const demoTopPages = [
  { page: '/', views: 1240, duration: '2:34' },
  { page: '/hakkimizda', views: 843, duration: '3:12' },
  { page: '/hizmetler', views: 654, duration: '2:45' },
  { page: '/iletisim', views: 521, duration: '1:58' },
  { page: '/blog', views: 412, duration: '4:21' },
  { page: '/portfolyo', views: 389, duration: '3:45' },
];

const demoDevices = [
  { name: 'Masaüstü', value: 52, icon: Monitor },
  { name: 'Mobil', value: 38, icon: Smartphone },
  { name: 'Tablet', value: 10, icon: Tablet },
];

const demoCountries = [
  { country: 'Türkiye', sessions: 2840, flag: '🇹🇷' },
  { country: 'Almanya', sessions: 342, flag: '🇩🇪' },
  { country: 'ABD', sessions: 289, flag: '🇺🇸' },
  { country: 'İngiltere', sessions: 198, flag: '🇬🇧' },
  { country: 'Fransa', sessions: 156, flag: '🇫🇷' },
];

export default function AnalyticsPage() {
  const [ga4Id, setGa4Id] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [showDemoWarning, setShowDemoWarning] = useState(false);
  const [range, setRange] = useState('30');
  const [chartData, setChartData] = useState(generateDemoData(30));

useEffect(() => {
  api.get('/settings').then((res) => {
    const settings = res.data;
    const headCode = settings.find((s: any) => s.key === 'head_code')?.value || '';
    const hasGa4 = headCode.includes('gtag') || headCode.includes('analytics') || headCode.includes('G-');
    setIsConnected(hasGa4);
    if (!hasGa4) setShowDemoWarning(true);
  }).catch(() => {
    setShowDemoWarning(true);
  });
}, []);

  useEffect(() => {
    setChartData(generateDemoData(parseInt(range)));
  }, [range]);

  const totalUsers = chartData.reduce((s, d) => s + d.users, 0);
  const totalSessions = chartData.reduce((s, d) => s + d.sessions, 0);
  const totalPageviews = chartData.reduce((s, d) => s + d.pageviews, 0);
  const avgSessionDuration = '2:47';
  const bounceRate = '42.3%';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Analitik</h1>
          <p className="text-muted-foreground">Site ziyaretçi istatistikleri</p>
        </div>
        <div className="flex items-center gap-3">
          {!isConnected && (
            <Badge variant="outline" className="text-yellow-600 border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 cursor-pointer" onClick={() => setShowDemoWarning(true)}>
              <AlertTriangle className="h-3 w-3 mr-1" />Demo Veriler
            </Badge>
          )}
          {isConnected && (
            <Badge variant="default" className="bg-green-500">
              GA4 Bağlı
            </Badge>
          )}
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-36 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Son 7 Gün</SelectItem>
              <SelectItem value="14">Son 14 Gün</SelectItem>
              <SelectItem value="30">Son 30 Gün</SelectItem>
              <SelectItem value="90">Son 90 Gün</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Özet Kartlar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { title: 'Toplam Kullanıcı', value: totalUsers.toLocaleString('tr-TR'), icon: Users, color: 'text-blue-500', change: '+12.5%' },
          { title: 'Oturum', value: totalSessions.toLocaleString('tr-TR'), icon: TrendingUp, color: 'text-purple-500', change: '+8.2%' },
          { title: 'Sayfa Görüntüleme', value: totalPageviews.toLocaleString('tr-TR'), icon: Eye, color: 'text-indigo-500', change: '+15.1%' },
          { title: 'Ort. Oturum Süresi', value: avgSessionDuration, icon: Clock, color: 'text-green-500', change: '+2.3%' },
          { title: 'Hemen Çıkma', value: bounceRate, icon: Globe, color: 'text-orange-500', change: '-3.1%' },
        ].map((stat) => (
          <Card key={stat.title}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <span className={`text-xs font-medium ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{stat.change}</span>
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Ziyaretçi Grafiği */}
      <Card>
        <CardHeader><CardTitle>Ziyaretçi Trendi</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="users" name="Kullanıcı" stroke="#6366f1" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="sessions" name="Oturum" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="pageviews" name="Sayfa Görüntüleme" stroke="#a78bfa" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* Trafik Kaynakları */}
        <Card>
          <CardHeader><CardTitle>Trafik Kaynakları</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={demoTrafficSources} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                    {demoTrafficSources.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {demoTrafficSources.map((source, index) => (
                  <div key={source.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                      <span>{source.name}</span>
                    </div>
                    <span className="font-medium">{source.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cihaz Dağılımı */}
        <Card>
          <CardHeader><CardTitle>Cihaz Dağılımı</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {demoDevices.map((device) => (
              <div key={device.name}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <device.icon className="h-4 w-4 text-muted-foreground" />
                    <span>{device.name}</span>
                  </div>
                  <span className="font-medium">{device.value}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${device.value}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* En Çok Ziyaret Edilen Sayfalar */}
        <Card>
          <CardHeader><CardTitle>En Çok Ziyaret Edilen Sayfalar</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Sayfa</th>
                  <th className="text-right py-2 font-medium">Görüntüleme</th>
                  <th className="text-right py-2 font-medium">Ort. Süre</th>
                </tr>
              </thead>
              <tbody>
                {demoTopPages.map((page) => (
                  <tr key={page.page} className="border-b last:border-0">
                    <td className="py-2 text-primary">{page.page}</td>
                    <td className="py-2 text-right">{page.views.toLocaleString('tr-TR')}</td>
                    <td className="py-2 text-right text-muted-foreground">{page.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Ülke Dağılımı */}
        <Card>
          <CardHeader><CardTitle>Ülke Dağılımı</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={demoCountries} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="country" tick={{ fontSize: 11 }} width={60} />
                <Tooltip />
                <Bar dataKey="sessions" name="Oturum" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Demo Uyarı Modal */}
      <Dialog open={showDemoWarning} onOpenChange={setShowDemoWarning}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Demo Veriler Gösteriliyor
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Şu anda gösterilen veriler <strong>örnek demo verilerdir</strong> ve gerçek site istatistiklerinizi yansıtmamaktadır.
            </p>
            <p className="text-sm text-muted-foreground">
              Gerçek ziyaretçi verilerinizi görmek için Google Analytics 4 hesabınızı bağlayın.
            </p>
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm space-y-1">
              <p className="font-medium">GA4 Bağlamak İçin:</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>Google Analytics hesabı oluşturun</li>
                <li>GA4 Property oluşturun</li>
                <li>Veri akışı ekleyin, script kodunu kopyalayın</li>
                <li>Ayarlar → Kod sekmesine gidin</li>
                <li>Script kodunu &lt;head&gt; alanına yapıştırın</li>
              </ol>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowDemoWarning(false)}>Tamam, Anladım</Button>
              <Button onClick={() => { setShowDemoWarning(false); window.location.href = '/dashboard/settings'; }}>
                Ayarlara Git
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}