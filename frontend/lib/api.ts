import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
const api = axios.create({ baseURL: API_URL });
export default api;

export async function getSettings(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${API_URL}/public/settings`, { cache: 'no-store' });
    const data = await res.json();
    if (Array.isArray(data)) {
      return data.reduce((acc: Record<string, string>, item: any) => {
        acc[item.key] = item.value;
        return acc;
      }, {});
    }
    return data;
  } catch { return {}; }
}

export async function getMenu(location: string) {
  try {
    const res = await fetch(`${API_URL}/public/menus/location/${location}`, { next: { revalidate: 60 } });
    return await res.json();
  } catch { return null; }
}

export async function getPageBySlug(slug: string) {
  try {
    const res = await fetch(`${API_URL}/public/pages/slug/${slug}`, { cache: 'no-store' });
    return await res.json();
  } catch { return null; }
}

export function pageToMap(page: any): Record<string, string> {
  if (!page?.sections) return {};
  return page.sections.reduce((acc: Record<string, string>, s: any) => {
    acc[s.key] = s.value;
    return acc;
  }, {});
}

export async function getServices() {
  try {
    const res = await fetch(`${API_URL}/services`, { next: { revalidate: 60 } });
    return await res.json();
  } catch { return []; }
}

export async function getPortfolio() {
  try {
    const res = await fetch(`${API_URL}/portfolio`, { next: { revalidate: 60 } });
    return await res.json();
  } catch { return []; }
}

export async function getPortfolioCategories() {
  try {
    const res = await fetch(`${API_URL}/portfolio/categories`, { next: { revalidate: 60 } });
    return await res.json();
  } catch { return []; }
}

export async function getProjectBySlug(slug: string) {
  try {
    const res = await fetch(`${API_URL}/portfolio/slug/${slug}`, { next: { revalidate: 30 } });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function getServiceBySlug(slug: string) {
  try {
    const res = await fetch(`${API_URL}/services/slug/${slug}`, { next: { revalidate: 30 } });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function getPosts() {
  try {
    const res = await fetch(`${API_URL}/public/posts`, { next: { revalidate: 5 } });
    return await res.json();
  } catch { return []; }
}

export async function getPostBySlug(slug: string) {
  try {
    const res = await fetch(`${API_URL}/public/posts/slug/${slug}`, { next: { revalidate: 5 } });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function getReferences() {
  try {
    const res = await fetch(`${API_URL}/references/public`, { cache: 'no-store' });
    return await res.json();
  } catch { return []; }
}

export async function getActiveModules(): Promise<string[]> {
  try {
    const res = await fetch(`${API_URL}/public/modules/active`, { cache: 'no-store' });
    const data = await res.json();
    return Array.isArray(data) ? data.map((m: any) => m.slug) : [];
  } catch { return []; }
}

export async function getGalleryItems() {
  try {
    const res = await fetch(`${API_URL}/gallery`, { cache: 'no-store' });
    const data = await res.json();
    return Array.isArray(data) ? data.filter((item: any) => item.isActive !== false) : [];
  } catch { return []; }
}

export async function getSidebarSettings(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${API_URL}/public/settings/group/sidebar`, { cache: 'no-store' });
    const data = await res.json();
    if (Array.isArray(data)) {
      return data.reduce((acc: Record<string, string>, item: any) => {
        acc[item.key] = item.value;
        return acc;
      }, {});
    }
    if (data && typeof data === 'object') return data;
    return {};
  } catch { return {}; }
}

export async function submitContact(data: { name: string; email: string; phone?: string; subject?: string; body: string }) {
  const res = await fetch(`${API_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}
