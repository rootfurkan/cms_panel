'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, GripVertical, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  target: string;
  children: MenuItem[];
  collapsed?: boolean;
}

interface Menu {
  id: number;
  name: string;
  location: string;
  items: any[];
}

const LOCATIONS = [
  { value: 'header', label: 'Üst Menü (Header)' },
  { value: 'footer', label: 'Alt Menü (Footer)' },
  { value: 'sidebar', label: 'Kenar Çubuğu' },
  { value: 'mobile', label: 'Mobil Menü' },
];

const buildTree = (items: any[]): MenuItem[] => {
  const map: Record<number, MenuItem> = {};
  const roots: MenuItem[] = [];
  const sorted = [...items].sort((a, b) => a.order - b.order);
  sorted.forEach((item) => {
    map[item.id] = { id: item.id.toString(), label: item.label, url: item.url, target: item.target || '_self', children: [] };
  });
  sorted.forEach((item) => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children.push(map[item.id]);
    } else {
      roots.push(map[item.id]);
    }
  });
  return roots;
};

const flattenTree = (items: MenuItem[], parentTempId: string | null = null, order = { val: 0 }): any[] => {
  const result: any[] = [];
  items.forEach((item) => {
    result.push({ tempId: item.id, label: item.label, url: item.url, target: item.target, order: order.val++, parentId: parentTempId });
    if (item.children.length > 0) result.push(...flattenTree(item.children, item.id, order));
  });
  return result;
};

const removeFromTree = (items: MenuItem[], id: string): [MenuItem[], MenuItem | null] => {
  let removed: MenuItem | null = null;
  const result = items.filter((item) => {
    if (item.id === id) { removed = item; return false; }
    return true;
  }).map((item) => {
    const [newChildren, r] = removeFromTree(item.children, id);
    if (r) removed = r;
    return { ...item, children: newChildren };
  });
  return [result, removed];
};

const insertIntoTree = (items: MenuItem[], targetId: string, draggedItem: MenuItem, position: 'before' | 'after' | 'child'): MenuItem[] => {
  if (position === 'child') {
    return items.map((item) => {
      if (item.id === targetId) return { ...item, children: [...item.children, draggedItem] };
      return { ...item, children: insertIntoTree(item.children, targetId, draggedItem, position) };
    });
  }
  const result: MenuItem[] = [];
  for (const item of items) {
    if (item.id === targetId && position === 'before') result.push(draggedItem);
    if (item.id === targetId) {
      result.push(item);
    } else {
      result.push({ ...item, children: insertIntoTree(item.children, targetId, draggedItem, position) });
    }
    if (item.id === targetId && position === 'after') result.push(draggedItem);
  }
  return result;
};

function MenuItemRow({
  item, depth = 0, onDelete, onEdit, onToggle, dragHandlers,
}: {
  item: MenuItem; depth?: number;
  onDelete: (id: string) => void;
  onEdit: (item: MenuItem) => void;
  onToggle: (id: string) => void;
  dragHandlers: {
    onDragStart: (e: React.DragEvent, id: string) => void;
    onDragOver: (e: React.DragEvent, id: string, depth: number) => void;
    onDrop: (e: React.DragEvent, id: string, depth: number) => void;
    onDragEnd: () => void;
    dropIndicator: { targetId: string; position: string } | null;
  };
}) {
  const { onDragStart, onDragOver, onDrop, onDragEnd, dropIndicator } = dragHandlers;
  const isDropTarget = dropIndicator?.targetId === item.id;

  return (
    <div>
      <div
        draggable
        onDragStart={(e) => onDragStart(e, item.id)}
        onDragOver={(e) => onDragOver(e, item.id, depth)}
        onDrop={(e) => onDrop(e, item.id, depth)}
        onDragEnd={onDragEnd}
        className={`flex items-center gap-2 p-2 border rounded-lg mb-1 bg-white dark:bg-gray-900 cursor-grab active:cursor-grabbing transition-colors
          ${isDropTarget && dropIndicator?.position === 'before' ? 'border-t-2 border-t-blue-500' : ''}
          ${isDropTarget && dropIndicator?.position === 'after' ? 'border-b-2 border-b-blue-500' : ''}
          ${isDropTarget && dropIndicator?.position === 'child' ? 'border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''}
          hover:bg-gray-50 dark:hover:bg-gray-800`}
        style={{ marginLeft: depth * 32 }}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" />

        <button
          onClick={() => onToggle(item.id)}
          className="flex-shrink-0 w-5"
        >
          {item.children.length > 0
            ? (item.collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />)
            : null}
        </button>

        <div className="flex-1 min-w-0">
          <span className="font-medium text-sm">{item.label}</span>
          <span className="text-xs text-muted-foreground ml-2 truncate">{item.url}</span>
          {item.target === '_blank' && <ExternalLink className="h-3 w-3 text-muted-foreground inline ml-1" />}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => onEdit(item)}>
            Düzenle
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => onDelete(item.id)}>
            <Trash2 className="h-3 w-3 text-red-500" />
          </Button>
        </div>
      </div>

      {!item.collapsed && item.children.map((child) => (
        <MenuItemRow
          key={child.id}
          item={child}
          depth={depth + 1}
          onDelete={onDelete}
          onEdit={onEdit}
          onToggle={onToggle}
          dragHandlers={dragHandlers}
        />
      ))}
    </div>
  );
}

export default function MenusPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [selectedMenuId, setSelectedMenuId] = useState<number | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [itemForm, setItemForm] = useState({ label: '', url: '', target: '_self' });
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteMenuId, setDeleteMenuId] = useState<number | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [newMenu, setNewMenu] = useState({ name: '', location: '' });
  const [saving, setSaving] = useState(false);
  const [dropIndicator, setDropIndicator] = useState<{ targetId: string; position: string } | null>(null);
  const draggedId = useRef<string | null>(null);

  useEffect(() => { fetchMenus(); }, []);

  const fetchMenus = async () => {
    try {
      const res = await api.get('/menus');
      setMenus(res.data);
    } catch {
      toast.error('Menüler yüklenemedi');
    }
  };

  const handleSelectMenu = (menuId: number) => {
    setSelectedMenuId(menuId);
    const menu = menus.find((m) => m.id === menuId);
    if (menu) setItems(buildTree(menu.items));
  };

  const handleCreateMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/menus', newMenu);
      toast.success('Menü oluşturuldu');
      setCreateOpen(false);
      setNewMenu({ name: '', location: '' });
      fetchMenus();
    } catch {
      toast.error('Menü oluşturulamadı');
    }
  };

  const handleDeleteMenu = async () => {
    if (!deleteMenuId) return;
    try {
      await api.delete(`/menus/${deleteMenuId}`);
      toast.success('Menü silindi');
      setDeleteMenuId(null);
      if (selectedMenuId === deleteMenuId) { setSelectedMenuId(null); setItems([]); }
      fetchMenus();
    } catch {
      toast.error('Menü silinemedi');
    }
  };

  const handleAddOrUpdateItem = () => {
    if (!itemForm.label || !itemForm.url) { toast.error('Etiket ve URL zorunludur'); return; }
    if (editingItem) {
      const update = (items: MenuItem[]): MenuItem[] =>
        items.map((i) => i.id === editingItem.id ? { ...i, label: itemForm.label, url: itemForm.url, target: itemForm.target } : { ...i, children: update(i.children) });
      setItems((prev) => update(prev));
      setEditingItem(null);
    } else {
      const item: MenuItem = { id: Date.now().toString(), label: itemForm.label, url: itemForm.url, target: itemForm.target, children: [] };
      setItems((prev) => [...prev, item]);
    }
    setItemForm({ label: '', url: '', target: '_self' });
  };

  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setItemForm({ label: item.label, url: item.url, target: item.target });
  };

  const handleDelete = (id: string) => setDeleteItemId(id);

  const confirmDeleteItem = () => {
    if (!deleteItemId) return;
    const remove = (items: MenuItem[]): MenuItem[] =>
      items.filter((i) => i.id !== deleteItemId).map((i) => ({ ...i, children: remove(i.children) }));
    setItems((prev) => remove(prev));
    setDeleteItemId(null);
  };

  const handleToggle = (id: string) => {
    const toggle = (items: MenuItem[]): MenuItem[] =>
      items.map((i) => i.id === id ? { ...i, collapsed: !i.collapsed } : { ...i, children: toggle(i.children) });
    setItems((prev) => toggle(prev));
  };

  // Drag & Drop
  const onDragStart = (e: React.DragEvent, id: string) => {
    draggedId.current = id;
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent, targetId: string, depth: number) => {
    e.preventDefault();
    if (draggedId.current === targetId) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const x = e.clientX - rect.left;
    const height = rect.height;

    let position: string;
    if (x > 60 && depth === 0) {
      position = 'child';
    } else if (y < height / 2) {
      position = 'before';
    } else {
      position = 'after';
    }
    setDropIndicator({ targetId, position });
  };

  const onDrop = (e: React.DragEvent, targetId: string, depth: number) => {
    e.preventDefault();
    if (!draggedId.current || draggedId.current === targetId || !dropIndicator) return;

    const [newItems, dragged] = removeFromTree(items, draggedId.current);
    if (!dragged) return;

    const inserted = insertIntoTree(newItems, targetId, dragged, dropIndicator.position as any);
    setItems(inserted);
    setDropIndicator(null);
    draggedId.current = null;
  };

  const onDragEnd = () => {
    setDropIndicator(null);
    draggedId.current = null;
  };

  const handleSave = async () => {
    if (!selectedMenuId) return;
    setSaving(true);
    try {
      const flat = flattenTree(items);
      await api.put(`/menus/${selectedMenuId}/items`, { items: flat });
      toast.success('Menü kaydedildi');
      fetchMenus();
    } catch {
      toast.error('Kaydetme başarısız');
    } finally {
      setSaving(false);
    }
  };

  const selectedMenu = menus.find((m) => m.id === selectedMenuId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Menüler</h1>
          <p className="text-muted-foreground">Site navigasyon menülerini yönetin</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4 mr-2" />Yeni Menü</Button>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Sol: Menü Listesi */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground mb-3">Menüler</p>
          {menus.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz menü yok</p>
          ) : menus.map((menu) => (
            <div
              key={menu.id}
              className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${selectedMenuId === menu.id ? 'border-primary bg-primary/5' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              onClick={() => handleSelectMenu(menu.id)}
            >
              <div>
                <p className="font-medium text-sm">{menu.name}</p>
                <p className="text-xs text-muted-foreground">{LOCATIONS.find((l) => l.value === menu.location)?.label || menu.location}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setDeleteMenuId(menu.id); }}>
                <Trash2 className="h-3 w-3 text-red-500" />
              </Button>
            </div>
          ))}
        </div>

        {/* Sağ: Menü Düzenleyici */}
        <div className="col-span-3">
          {!selectedMenu ? (
            <div className="border-2 border-dashed rounded-lg p-16 text-center text-muted-foreground">
              Sol taraftan bir menü seçin veya yeni menü oluşturun
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{selectedMenu.name}</h2>
                <Button onClick={handleSave} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Menüyü Kaydet'}</Button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* Öğe Ekle/Düzenle Formu */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">{editingItem ? 'Öğeyi Düzenle' : 'Menü Öğesi Ekle'}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Etiket</Label>
                      <Input value={itemForm.label} onChange={(e) => setItemForm((f) => ({ ...f, label: e.target.value }))} placeholder="Ana Sayfa" className="h-8" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">URL</Label>
                      <Input value={itemForm.url} onChange={(e) => setItemForm((f) => ({ ...f, url: e.target.value }))} placeholder="/" className="h-8" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Hedef</Label>
                      <Select value={itemForm.target} onValueChange={(v) => setItemForm((f) => ({ ...f, target: v }))}>
                        <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="_self">Aynı Sekme</SelectItem>
                          <SelectItem value="_blank">Yeni Sekme</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1 h-8" onClick={handleAddOrUpdateItem}>
                        {editingItem ? 'Güncelle' : <><Plus className="h-3 w-3 mr-1" />Ekle</>}
                      </Button>
                      {editingItem && (
                        <Button variant="outline" className="h-8" onClick={() => { setEditingItem(null); setItemForm({ label: '', url: '', target: '_self' }); }}>
                          İptal
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Menü Yapısı */}
                <div className="col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Menü Yapısı</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        Öğeleri sürükleyip bırakın. Bir öğeyi başka bir öğenin üzerine sağa doğru sürüklerseniz alt menü olur.
                      </p>
                    </CardHeader>
                    <CardContent>
                      {items.length === 0 ? (
                        <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
                          Sol taraftan menü öğesi ekleyin
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {items.map((item) => (
                            <MenuItemRow
                              key={item.id}
                              item={item}
                              onDelete={handleDelete}
                              onEdit={handleEditItem}
                              onToggle={handleToggle}
                              dragHandlers={{ onDragStart, onDragOver, onDrop, onDragEnd, dropIndicator }}
                            />
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Yeni Menü Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Yeni Menü Oluştur</DialogTitle></DialogHeader>
          <form onSubmit={handleCreateMenu} className="space-y-4">
            <div className="space-y-2">
              <Label>Menü Adı</Label>
              <Input value={newMenu.name} onChange={(e) => setNewMenu((f) => ({ ...f, name: e.target.value }))} placeholder="Ana Menü" required />
            </div>
            <div className="space-y-2">
              <Label>Konum</Label>
              <Select value={newMenu.location} onValueChange={(v) => setNewMenu((f) => ({ ...f, location: v }))}>
                <SelectTrigger><SelectValue placeholder="Konum seçin" /></SelectTrigger>
                <SelectContent>
                  {LOCATIONS.map((l) => (<SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>İptal</Button>
              <Button type="submit">Oluştur</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Menü Silme Modal */}
      <Dialog open={!!deleteMenuId} onOpenChange={() => setDeleteMenuId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Menüyü Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu menüyü silmek istediğinizden emin misiniz? Tüm menü öğeleri de silinecek.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteMenuId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDeleteMenu}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Menü Öğesi Silme Modal */}
      <Dialog open={!!deleteItemId} onOpenChange={() => setDeleteItemId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Menü Öğesini Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu menü öğesini ve tüm alt öğelerini silmek istediğinizden emin misiniz?</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteItemId(null)}>İptal</Button>
            <Button variant="destructive" onClick={confirmDeleteItem}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}