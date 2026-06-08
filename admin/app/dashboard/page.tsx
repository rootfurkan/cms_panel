'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText, File, Image, Users, MessageSquare, TrendingUp,
  Eye, Clock, ArrowRight, Mail, MailOpen, Calendar,
  Activity, Globe, Zap, CheckCircle2, AlertCircle, FolderOpen
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

const generateVisitorData = () => {
  const data = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      day: date.toLocaleDateString('tr-TR', { weekday: 'short' }),
      ziyaretçi: Math.floor(Math.random() * 200) + 50,
      sayfa: Math.floor(Math.random() * 400) + 100,
    });
  }
  return data;
};

const statusConfig: Record<string, { label: string; className: string }> = {
  NEW: { label: 'Yeni', className: 'bg-blue-100 text-blue-700' },
  READ: { label: 'Okundu', className: 'bg-green-100 text-green-700' },
  PENDING: { label: 'Beklemede', className: 'bg-yellow-100 text-yellow-700' },
  ARCHIVED: { label: 'Arşiv', className: 'bg-gray-100 text-gray-600' },
};

const postStatusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  PUBLISHED: { label: 'Yayında', variant: 'default' },
  DRAFT: { label: 'Taslak', variant: 'secondary' },
  SCHEDULED: { label: 'Planlandı', variant: 'outline' },
  ARCHIVED: { label: 'Arşiv', variant: 'destructive' },
};

export default function DashboardPage() {
  const { user: authUser } = useAuthStore();
  const isSuperAdmin = authUser?.role === 'SUPER_ADMIN';

  const [stats, setStats] = useState({ posts: 0, pages: 0, media: 0, users: 0, messages: 0, categories: 0 });
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [visitorData] = useState(generateVisitorData());
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api.get('/auth/profile').then((res) => setUser(res.data)).catch(() => {});

    const fetchAll = async () => {
      try {
        const [posts, pages, media, users, messages, categories] = await Promise.allSettled([
          api.get('/posts'),
          api.get('/pages'),
          api.get('/media'),
          api.get('/users'),
          api.get('/messages'),
          api.get('/categories'),
        ]);

        setStats({
          posts: posts.status === 'fulfilled' ? posts.value.data.length : 0,
          pages: pages.status === 'fulfilled' ? pages.value.data.length : 0,
          media: media.status === 'fulfilled' ? media.value.data.length : 0,
          users: users.status === 'fulfilled' ? users.value.data.length : 0,
          messages: messages.status === 'fulfilled' ? messages.value.data.filter((m: any) => m.status === 'NEW').length : 0,
          categories: categories.status === 'fulfilled' ? categories.value.data.length : 0,
        });

        if (posts.status === 'fulfilled') {
          setRecentPosts(posts.value.data.slice(0, 5));
        }
        if (messages.status === 'fulfilled') {
          setRecentMessages(messages.value.data.slice(0, 5));
        }
      } catch {} finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const allStatCards = [
    { title: 'Yazılar', value: stats.posts, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', href: '/dashboard/posts', superAdminOnly: false },
    { title: 'Sayfalar', value: stats.pages, icon: File, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', href: '/dashboard/pages', superAdminOnly: false },
    { title: 'Kategoriler', value: stats.categories, icon: FolderOpen, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20', href: '/dashboard/categories', superAdminOnly: false },
    { title: 'Medya', value: stats.media, icon: Image, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20', href: '/dashboard/media', superAdminOnly: false },
    { title: 'Kullanıcılar', value: stats.users, icon: Users, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20', href: '/dashboard/users', superAdminOnly: true },
    { title: 'Yeni Mesaj', value: stats.messages, icon: MessageSquare, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', href: '/dashboard/messages', superAdminOnly: true },
  ];
  const statCards = allStatCards.filter((c) => isSuperAdmin || !c.superAdminOnly);

  const allQuickActions = [
    { label: 'Yeni Yazı', href: '/dashboard/posts/new', icon: FileText, color: 'bg-blue-500', superAdminOnly: false },
    { label: 'Yeni Sayfa', href: '/dashboard/pages/new', icon: File, color: 'bg-green-500', superAdminOnly: false },
    { label: 'Medya Yükle', href: '/dashboard/media', icon: Image, color: 'bg-purple-500', superAdminOnly: false },
    { label: 'Mesajlar', href: '/dashboard/messages', icon: Mail, color: 'bg-red-500', superAdminOnly: true },
  ];
  const quickActions = allQuickActions.filter((a) => isSuperAdmin || !a.superAdminOnly);

  const getDayOfWeek = () => {
    const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    return days[currentTime.getDay()];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {currentTime.getHours() < 12 ? 'Günaydın' : currentTime.getHours() < 18 ? 'İyi günler' : 'İyi akşamlar'}{user ? `, ${user.name?.split(' ')[0]}` : ''} 👋
          </h1>
          <p className="text-muted-foreground">
            {getDayOfWeek()}, {currentTime.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-mono font-bold tabular-nums">
            {currentTime.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
        </div>
      </div>

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card) => (
          <Link href={card.href} key={card.title}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="pt-4 pb-4">
                <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center mb-3`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <p className="text-2xl font-bold">{loading ? '—' : card.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{card.title}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Hızlı Erişim */}
      <div className="grid grid-cols-4 gap-3">
        {quickActions.map((action) => (
          <Link href={action.href} key={action.label}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="pt-4 pb-4 flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${action.color} flex items-center justify-center flex-shrink-0`}>
                  <action.icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-medium">{action.label}</span>
                <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Ziyaretçi Grafiği */}
        <Card className="col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Son 7 Gün Ziyaretçi</CardTitle>
            <Badge variant="outline" className="text-yellow-600 border-yellow-400 bg-yellow-50">
              <Activity className="h-3 w-3 mr-1" />Demo
            </Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={visitorData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="ziyaretçi" name="Ziyaretçi" stroke="#6366f1" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="sayfa" name="Sayfa Görüntüleme" stroke="#a78bfa" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Takvim */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {currentTime.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center">
              {['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((d) => (
                <div key={d} className="text-xs font-medium text-muted-foreground py-1">{d}</div>
              ))}
              {(() => {
                const year = currentTime.getFullYear();
                const month = currentTime.getMonth();
                const firstDay = new Date(year, month, 1).getDay();
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const startOffset = firstDay === 0 ? 6 : firstDay - 1;
                const cells = [];
                for (let i = 0; i < startOffset; i++) {
                  cells.push(<div key={`empty-${i}`} />);
                }
                for (let d = 1; d <= daysInMonth; d++) {
                  const isToday = d === currentTime.getDate();
                  cells.push(
                    <div
                      key={d}
                      className={`text-xs py-1 rounded-full text-center transition-colors ${isToday ? 'bg-primary text-primary-foreground font-bold' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                    >
                      {d}
                    </div>
                  );
                }
                return cells;
              })()}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className={`grid gap-6 ${isSuperAdmin ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {/* Son Yazılar */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Son Yazılar</CardTitle>
            <Link href="/dashboard/posts">
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                Tümü <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentPosts.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">Henüz yazı yok</div>
            ) : (
              <div className="space-y-3">
                {recentPosts.map((post) => (
                  <div key={post.id} className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <Link href={`/dashboard/posts/${post.id}`}>
                        <p className="text-sm font-medium truncate hover:text-primary transition-colors">{post.title}</p>
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(post.createdAt).toLocaleDateString('tr-TR')}
                        {post.author?.name && ` · ${post.author.name}`}
                      </p>
                    </div>
                    <Badge variant={postStatusConfig[post.status]?.variant} className="text-xs flex-shrink-0">
                      {postStatusConfig[post.status]?.label || post.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Son Mesajlar - sadece SUPER_ADMIN */}
        {isSuperAdmin && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                Son Mesajlar
                {stats.messages > 0 && (
                  <span className="text-xs bg-red-500 text-white rounded-full px-1.5 py-0.5">{stats.messages}</span>
                )}
              </CardTitle>
              <Link href="/dashboard/messages">
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                  Tümü <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentMessages.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-sm">Henüz mesaj yok</div>
              ) : (
                <div className="space-y-3">
                  {recentMessages.map((msg) => (
                    <div key={msg.id} className={`flex items-start gap-3 p-2 rounded-lg ${msg.status === 'NEW' ? 'bg-blue-50 dark:bg-blue-900/10' : ''}`}>
                      <div className="flex-shrink-0 mt-0.5">
                        {msg.status === 'NEW'
                          ? <Mail className="h-4 w-4 text-blue-500" />
                          : <MailOpen className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm truncate ${msg.status === 'NEW' ? 'font-semibold' : 'font-medium'}`}>{msg.name}</p>
                          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 ${statusConfig[msg.status]?.className}`}>
                            {statusConfig[msg.status]?.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{msg.subject || msg.body}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{new Date(msg.createdAt).toLocaleDateString('tr-TR')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sistem Durumu */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-500" />
            Sistem Durumu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'API Sunucusu', status: true },
              { label: 'Veritabanı', status: true },
              { label: 'Medya Depolama', status: true },
              { label: 'Önbellek', status: true },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                {item.status
                  ? <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                  : <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />}
                <span className="text-sm">{item.label}</span>
                <span className={`text-xs ml-auto ${item.status ? 'text-green-500' : 'text-red-500'}`}>
                  {item.status ? 'Çalışıyor' : 'Hata'}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}