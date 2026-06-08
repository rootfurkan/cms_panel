'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';

type Lang = 'tr' | 'en';

interface TranslationContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  translate: (text: string) => Promise<string>;
  translateRecord: (record: Record<string, string>) => Promise<Record<string, string>>;
}

const TranslationContext = createContext<TranslationContextType>({
  lang: 'tr',
  setLang: () => {},
  translate: async (t) => t,
  translateRecord: async (r) => r,
});

const CACHE_PREFIX = 'tr_en_v3_';
const MAX_TEXT_LEN = 500;
const MAX_CONCURRENT = 3;
const CHUNK_SIZE = 40;

const memCache = new Map<string, string>();
const originalNodeText = new Map<Text, string>();
const originalAttrText = new Map<Element, Map<string, string>>();

let queueActive = 0;
const queue: Array<() => void> = [];

function runQueue() {
  while (queueActive < MAX_CONCURRENT && queue.length > 0) {
    const next = queue.shift();
    if (next) next();
  }
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const wrapped = () => {
      queueActive += 1;
      task()
        .then(resolve)
        .catch(reject)
        .finally(() => {
          queueActive -= 1;
          runQueue();
        });
    };

    queue.push(wrapped);
    runQueue();
  });
}

function isTranslatable(text: string): boolean {
  const value = text.trim();
  if (!value || value.length < 2) return false;
  if (/^https?:\/\//.test(value)) return false;
  if (value.startsWith('[') || value.startsWith('{')) return false;
  if (/^[A-Z]{2,4}$/.test(value)) return false; // TR, EN, USD vb.
  if (/^[a-z]{2}_[A-Z]{2}$/.test(value)) return false; // en_US vb.
  if (/^[a-z]{2}-[A-Z]{2}$/.test(value)) return false; // en-US vb.
  if (!/\p{L}/u.test(text)) return false;
  if (text.length > 3000) return false;
  return true;
}

function getCacheKey(text: string) {
  return `${CACHE_PREFIX}${text}`;
}

function readCache(key: string): string | null {
  if (memCache.has(key)) return memCache.get(key) || null;
  try {
    const fromLocal = localStorage.getItem(key);
    if (fromLocal) {
      memCache.set(key, fromLocal);
      return fromLocal;
    }
  } catch {}
  return null;
}

function writeCache(key: string, value: string) {
  memCache.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {}
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}

async function callLibreTranslate(text: string): Promise<string> {
  const res = await fetchWithTimeout(
    'https://translate.argosopentech.com/translate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: text,
        source: 'tr',
        target: 'en',
        format: 'text',
      }),
    },
    12000
  );

  if (!res.ok) throw new Error(`LibreTranslate failed: ${res.status}`);
  const data = await res.json();
  const translated = typeof data?.translatedText === 'string' ? data.translatedText : '';
  if (!translated) throw new Error('LibreTranslate empty response');

  return translated;
}

async function callMyMemory(text: string): Promise<string> {
  const clean = text.substring(0, MAX_TEXT_LEN);
  const res = await fetchWithTimeout(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=tr|en`,
    {},
    10000
  );

  if (!res.ok) throw new Error(`MyMemory failed: ${res.status}`);
  const data = await res.json();
  const translated = data?.responseData?.translatedText;
  if (typeof translated !== 'string' || translated.length === 0) {
    throw new Error('MyMemory empty response');
  }

  return translated;
}

async function withRetries<T>(fn: () => Promise<T>, tries = 2): Promise<T> {
  let lastErr: unknown = null;

  for (let i = 0; i < tries; i += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 250 * (i + 1)));
    }
  }

  throw lastErr;
}

async function translateShortText(text: string): Promise<string> {
  if (!isTranslatable(text)) return text;

  const key = getCacheKey(text);
  const cached = readCache(key);
  if (cached) return cached;

  const translated = await withRetries(async () => {
    try {
      return await callLibreTranslate(text);
    } catch {
      return await callMyMemory(text);
    }
  }, 2).catch(() => text);

  writeCache(key, translated || text);
  return translated || text;
}

async function translateText(text: string): Promise<string> {
  if (!isTranslatable(text)) return text;

  if (text.length <= MAX_TEXT_LEN) {
    return enqueue(() => translateShortText(text));
  }

  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    if ((current + s).length > MAX_TEXT_LEN - 10) {
      if (current) chunks.push(current.trim());
      current = s;
    } else {
      current += s;
    }
  }

  if (current) chunks.push(current.trim());

  const results = await Promise.all(chunks.map((chunk) => enqueue(() => translateShortText(chunk))));
  return results.join(' ');
}

async function translateRecordFn(record: Record<string, string>): Promise<Record<string, string>> {
  const entries = Object.entries(record);
  const translated = await Promise.all(
    entries.map(async ([k, v]) => [k, isTranslatable(v) ? await translateText(v) : v] as [string, string])
  );

  return Object.fromEntries(translated);
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function splitPadding(raw: string) {
  const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return {
    prefix: m?.[1] || '',
    core: m?.[2] || '',
    suffix: m?.[3] || '',
  };
}

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const runIdRef = useRef(0);

  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === 'undefined') return 'tr';
    try {
      const stored = localStorage.getItem('site_lang') as Lang;
      return stored === 'en' ? 'en' : 'tr';
    } catch {
      return 'tr';
    }
  });

  const setLang = useCallback((newLang: Lang) => {
    const prevLang = lang;
    setLangState(newLang);
    try {
      localStorage.setItem('site_lang', newLang);
    } catch {}

    if (typeof document !== 'undefined') {
      document.documentElement.lang = newLang;
      // Global DOM çevirisinden kalan düğümler varsa temiz bir TR render al.
      if (prevLang === 'en' && newLang === 'tr') {
        window.setTimeout(() => window.location.reload(), 10);
      }
    }
  }, [lang]);

  const translate = useCallback((text: string) => translateText(text), []);
  const translateRecord = useCallback((record: Record<string, string>) => translateRecordFn(record), []);

  const restoreOriginals = useCallback(() => {
    originalNodeText.forEach((original, node) => {
      if (node.isConnected) node.nodeValue = original;
    });

    originalAttrText.forEach((attrMap, el) => {
      if (!el.isConnected) return;
      attrMap.forEach((original, attr) => {
        el.setAttribute(attr, original);
      });
    });
  }, []);

  const translateWholePage = useCallback(async () => {
    if (typeof document === 'undefined') return;

    const currentRunId = ++runIdRef.current;

    const textNodes: Array<{ node: Text; original: string; core: string; prefix: string; suffix: string }> = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    let n = walker.nextNode();
    while (n) {
      const node = n as Text;
      const parent = node.parentElement;
      const raw = node.nodeValue || '';
      const { prefix, core, suffix } = splitPadding(raw);

      if (
        parent &&
        isTranslatable(core) &&
        !parent.closest('[data-no-translate="true"]')
      ) {
        const tag = parent.tagName.toLowerCase();
        if (!['script', 'style', 'noscript', 'code', 'pre', 'svg', 'path', 'textarea'].includes(tag)) {
          if (!originalNodeText.has(node)) originalNodeText.set(node, raw);
          textNodes.push({ node, original: raw, core, prefix, suffix });
        }
      }

      n = walker.nextNode();
    }

    const attrEntries: Array<{ el: Element; attr: 'title' | 'placeholder' | 'aria-label'; value: string }> = [];
    const elements = Array.from(document.body.querySelectorAll('*'));
    for (const el of elements) {
      if (el.closest('[data-no-translate="true"]')) continue;
      const tag = el.tagName.toLowerCase();
      if (['script', 'style', 'noscript', 'code', 'pre', 'svg', 'path'].includes(tag)) continue;

      (['title', 'placeholder', 'aria-label'] as const).forEach((attr) => {
        const value = el.getAttribute(attr);
        if (value && isTranslatable(value)) {
          let attrMap = originalAttrText.get(el);
          if (!attrMap) {
            attrMap = new Map<string, string>();
            originalAttrText.set(el, attrMap);
          }
          if (!attrMap.has(attr)) attrMap.set(attr, value);
          attrEntries.push({ el, attr, value });
        }
      });
    }

    const uniqueTexts = Array.from(new Set([
      ...textNodes.map((x) => x.core),
      ...attrEntries.map((x) => x.value),
    ]));

    const translatedMap = new Map<string, string>();

    for (const chunk of chunkArray(uniqueTexts, CHUNK_SIZE)) {
      if (runIdRef.current !== currentRunId || lang !== 'en') return;
      const pairs = await Promise.all(
        chunk.map(async (t) => [t, await translateText(t)] as const)
      );
      pairs.forEach(([k, v]) => translatedMap.set(k, v));
    }

    if (runIdRef.current !== currentRunId || lang !== 'en') return;

    for (const entry of textNodes) {
      if (!entry.node.isConnected) continue;
      const translated = translatedMap.get(entry.core) || entry.core;
      entry.node.nodeValue = `${entry.prefix}${translated}${entry.suffix}`;
    }

    for (const entry of attrEntries) {
      if (!entry.el.isConnected) continue;
      const translated = translatedMap.get(entry.value) || entry.value;
      entry.el.setAttribute(entry.attr, translated);
    }
  }, [lang]);

  useEffect(() => {
    if (lang === 'tr') {
      runIdRef.current += 1;
      restoreOriginals();
      return;
    }

    let refreshTimer: number | null = null;
    const observer = new MutationObserver((mutations) => {
      const hasAddedNodes = mutations.some((m) => m.addedNodes.length > 0);
      if (!hasAddedNodes) return;
      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        void translateWholePage();
      }, 120);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    const t1 = window.setTimeout(() => {
      void translateWholePage();
    }, 20);

    const t2 = window.setTimeout(() => {
      void translateWholePage();
    }, 900);

    return () => {
      observer.disconnect();
      if (refreshTimer) window.clearTimeout(refreshTimer);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [lang, pathname, translateWholePage, restoreOriginals]);

  return (
    <TranslationContext.Provider value={{ lang, setLang, translate, translateRecord }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  return useContext(TranslationContext);
}
