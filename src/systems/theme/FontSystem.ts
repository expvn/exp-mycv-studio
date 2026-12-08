import { SupportedLanguage } from '../i18n/types';
import { t } from '../i18n/I18nManager';

export type FontScriptGroup = 'latin' | 'zh' | 'ja' | 'ko' | 'system';

export interface FontOption {
  id: string;
  name: string;
  shortName: string;
  category: 'sans-serif' | 'serif';
  scriptGroup: FontScriptGroup;
  i18nKey?: string;
}

export const CURATED_FONT_OPTIONS: FontOption[] = [
  // Latin / Vietnamese / European
  {
    id: "'Be Vietnam Pro', sans-serif",
    name: 'Be Vietnam Pro (Modern geometric sans)',
    shortName: 'Be Vietnam Pro',
    category: 'sans-serif',
    scriptGroup: 'latin',
    i18nKey: 'font.beVietnamPro',
  },
  {
    id: "'Inter', sans-serif",
    name: 'Inter (Minimal, clean & professional)',
    shortName: 'Inter',
    category: 'sans-serif',
    scriptGroup: 'latin',
    i18nKey: 'font.inter',
  },
  {
    id: "'Plus Jakarta Sans', sans-serif",
    name: 'Plus Jakarta Sans (Modern UI & CV sans)',
    shortName: 'Plus Jakarta Sans',
    category: 'sans-serif',
    scriptGroup: 'latin',
    i18nKey: 'font.plusJakartaSans',
  },
  {
    id: "'Roboto', sans-serif",
    name: 'Roboto (Universal clean sans-serif)',
    shortName: 'Roboto',
    category: 'sans-serif',
    scriptGroup: 'latin',
    i18nKey: 'font.roboto',
  },
  {
    id: "'Montserrat', sans-serif",
    name: 'Montserrat (Bold geometric display)',
    shortName: 'Montserrat',
    category: 'sans-serif',
    scriptGroup: 'latin',
    i18nKey: 'font.montserrat',
  },
  {
    id: "'Outfit', sans-serif",
    name: 'Outfit (Friendly rounded geometric)',
    shortName: 'Outfit',
    category: 'sans-serif',
    scriptGroup: 'latin',
    i18nKey: 'font.outfit',
  },
  {
    id: "'Playfair Display', serif",
    name: 'Playfair Display (Classic editorial serif)',
    shortName: 'Playfair Display',
    category: 'serif',
    scriptGroup: 'latin',
    i18nKey: 'font.playfairDisplay',
  },
  {
    id: "'Cormorant Garamond', serif",
    name: 'Cormorant Garamond (Luxury high-contrast serif)',
    shortName: 'Cormorant Garamond',
    category: 'serif',
    scriptGroup: 'latin',
    i18nKey: 'font.cormorantGaramond',
  },
  {
    id: "'Lora', serif",
    name: 'Lora (Balanced contemporary serif)',
    shortName: 'Lora',
    category: 'serif',
    scriptGroup: 'latin',
    i18nKey: 'font.lora',
  },
  {
    id: "'Merriweather', serif",
    name: 'Merriweather (Authoritative readable serif)',
    shortName: 'Merriweather',
    category: 'serif',
    scriptGroup: 'latin',
    i18nKey: 'font.merriweather',
  },
  // Simplified Chinese
  {
    id: "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', 'SimHei', sans-serif",
    name: 'Noto Sans SC (Simplified Chinese Sans)',
    shortName: 'Noto Sans SC',
    category: 'sans-serif',
    scriptGroup: 'zh',
    i18nKey: 'font.notoSansSC',
  },
  {
    id: "'Noto Serif SC', 'SimSun', 'Songti SC', serif",
    name: 'Noto Serif SC (Simplified Chinese Serif)',
    shortName: 'Noto Serif SC',
    category: 'serif',
    scriptGroup: 'zh',
    i18nKey: 'font.notoSerifSC',
  },
  // Japanese
  {
    id: "'Noto Sans JP', 'Yu Gothic', 'Meiryo', 'Hiragino Sans', sans-serif",
    name: 'Noto Sans JP (Japanese Gothic Sans)',
    shortName: 'Noto Sans JP',
    category: 'sans-serif',
    scriptGroup: 'ja',
    i18nKey: 'font.notoSansJP',
  },
  {
    id: "'Noto Serif JP', 'Yu Mincho', 'MS PMincho', serif",
    name: 'Noto Serif JP (Japanese Mincho Serif)',
    shortName: 'Noto Serif JP',
    category: 'serif',
    scriptGroup: 'ja',
    i18nKey: 'font.notoSerifJP',
  },
  // Korean
  {
    id: "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
    name: 'Noto Sans KR (Korean Gothic Sans)',
    shortName: 'Noto Sans KR',
    category: 'sans-serif',
    scriptGroup: 'ko',
    i18nKey: 'font.notoSansKR',
  },
  {
    id: "'Noto Serif KR', 'Batang', 'UnBatang', serif",
    name: 'Noto Serif KR (Korean Myeongjo Serif)',
    shortName: 'Noto Serif KR',
    category: 'serif',
    scriptGroup: 'ko',
    i18nKey: 'font.notoSerifKR',
  },
];

export interface LanguageFontPair {
  sans: string;
  serif: string;
  ui: string;
}

export const LANGUAGE_FONT_PRESETS: Record<'latin' | 'zh' | 'ja' | 'ko', LanguageFontPair> = {
  latin: {
    sans: "'Be Vietnam Pro', sans-serif",
    serif: "'Playfair Display', serif",
    ui: "'Inter', 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  zh: {
    sans: "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', 'SimHei', sans-serif",
    serif: "'Noto Serif SC', 'SimSun', 'Songti SC', serif",
    ui: "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', 'SimHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  ja: {
    sans: "'Noto Sans JP', 'Yu Gothic', 'Meiryo', 'Hiragino Sans', sans-serif",
    serif: "'Noto Serif JP', 'Yu Mincho', 'MS PMincho', serif",
    ui: "'Noto Sans JP', 'Yu Gothic', 'Meiryo', 'Hiragino Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  ko: {
    sans: "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
    serif: "'Noto Serif KR', 'Batang', 'UnBatang', serif",
    ui: "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
};

export function getUiFontForLanguage(lang: SupportedLanguage): string {
  if (lang === 'zh' || lang === 'ja' || lang === 'ko') {
    return LANGUAGE_FONT_PRESETS[lang].ui;
  }
  return LANGUAGE_FONT_PRESETS.latin.ui;
}

export function extractPrimaryFontName(fontCss: string): string {
  if (!fontCss) return '';
  const first = fontCss.split(',')[0] || '';
  return first.replace(/['"]/g, '').trim();
}

export function isSerifFont(fontCss: string): boolean {
  const lower = fontCss.toLowerCase();
  if (lower.includes('sans-serif')) return false;
  if (lower.endsWith('serif') || lower.includes(', serif')) return true;
  return /playfair|cormorant|lora|merriweather|times|georgia|garamond|cambria|constantia|palatino|book antiqua|mincho|simsun|songti|batang|myeongjo/i.test(
    lower
  );
}

export function formatSystemFontCss(fontName: string): string {
  const clean = fontName.replace(/['"]/g, '').trim();
  if (!clean) return LANGUAGE_FONT_PRESETS.latin.sans;

  const curatedMatch = CURATED_FONT_OPTIONS.find(
    (f) => f.shortName.toLowerCase() === clean.toLowerCase() || f.id.toLowerCase() === clean.toLowerCase()
  );
  if (curatedMatch) return curatedMatch.id;

  const lower = clean.toLowerCase();
  let fallback = 'sans-serif';
  if (/consolas|courier|fira code|jetbrains|cascadia|monaco|menlo|mono\b/.test(lower)) {
    fallback = 'monospace';
  } else if (isSerifFont(clean)) {
    fallback = 'serif';
  }
  return `'${clean}', ${fallback}`;
}

export function detectFontScript(fontCss: string): 'latin' | 'zh' | 'ja' | 'ko' | 'system' {
  const primary = extractPrimaryFontName(fontCss).toLowerCase();
  const full = fontCss.toLowerCase();

  if (
    primary.includes('noto sans sc') ||
    primary.includes('noto serif sc') ||
    /microsoft yahei|pingfang sc|simhei|simsun|nsimsun|songti|fangsong|kaiti|stkaiti|stsong|stheiti|dengxian/.test(full)
  ) {
    return 'zh';
  }
  if (
    primary.includes('noto sans jp') ||
    primary.includes('noto serif jp') ||
    /yu gothic|yugothic|yu mincho|yumincho|meiryo|hiragino|ms gothic|ms pgothic|ms mincho|ms pmincho|biz udp/.test(full)
  ) {
    return 'ja';
  }
  if (
    primary.includes('noto sans kr') ||
    primary.includes('noto serif kr') ||
    /malgun gothic|apple sd gothic|batang|gulim|dotum|gungsuh|nanum/.test(full)
  ) {
    return 'ko';
  }

  const isCuratedLatin = CURATED_FONT_OPTIONS.some(
    (f) => f.scriptGroup === 'latin' && f.shortName.toLowerCase() === primary
  );
  if (isCuratedLatin) return 'latin';

  return 'system';
}

export function areSameFontFamily(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a.trim() === b.trim()) return true;
  const pa = extractPrimaryFontName(a).toLowerCase();
  const pb = extractPrimaryFontName(b).toLowerCase();
  return !!pa && pa === pb;
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

class FontSystemService {
  private systemFontNames: string[] = [];
  private loaded = false;
  private loadingPromise: Promise<string[]> | null = null;

  public async loadSystemFonts(forceRefresh = false): Promise<string[]> {
    if (this.loaded && !forceRefresh) {
      return this.systemFontNames;
    }
    if (this.loadingPromise && !forceRefresh) {
      return this.loadingPromise;
    }

    this.loadingPromise = (async () => {
      let rawNames: string[] = [];

      // 1. Primary path: Tauri native Windows GDI font enumeration
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const tauriFonts = await invoke<string[]>('get_system_fonts');
        if (Array.isArray(tauriFonts) && tauriFonts.length > 0) {
          rawNames = tauriFonts;
        }
      } catch {
        // Not running in Tauri or command unavailable; fall back to browser API
      }

      // 2. Fallback path: Web Local Font Access API (Edge / Chrome when granted)
      if (rawNames.length === 0 && typeof window !== 'undefined' && 'queryLocalFonts' in window) {
        try {
          const localFonts: Array<{ family?: string }> = await (window as any).queryLocalFonts();
          if (Array.isArray(localFonts)) {
            rawNames = localFonts.map((f) => f?.family || '').filter(Boolean);
          }
        } catch {
          // User denied permission or unsupported in context
        }
      }

      const uniqueMap = new Map<string, string>();
      rawNames.forEach((name) => {
        const clean = name.trim();
        if (!clean || clean.startsWith('@')) return;
        const key = clean.toLowerCase();
        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, clean);
        }
      });

      this.systemFontNames = Array.from(uniqueMap.values()).sort((a, b) =>
        a.toLowerCase().localeCompare(b.toLowerCase())
      );
      this.loaded = true;
      this.loadingPromise = null;
      return this.systemFontNames;
    })();

    return this.loadingPromise;
  }

  public getSystemFontNames(): string[] {
    return this.systemFontNames;
  }

  public getCuratedFontOptions(): FontOption[] {
    return CURATED_FONT_OPTIONS.map((f) => ({
      ...f,
      name: f.i18nKey ? t(f.i18nKey) : f.name,
    }));
  }

  public getSystemFontOptions(): FontOption[] {
    return this.systemFontNames.map((fontName) => ({
      id: formatSystemFontCss(fontName),
      name: fontName,
      shortName: fontName,
      category: isSerifFont(fontName) ? 'serif' : 'sans-serif',
      scriptGroup: 'system',
    }));
  }

  /**
   * Renders curated multilingual fonts + installed OS system fonts in <optgroup> sections,
   * preserving any custom saved font value if not currently in either list.
   */
  public renderFontSelectOptionsHtml(
    selectedFontCss: string,
    opts?: {
      shortLabels?: boolean;
      includeInheritDefault?: boolean;
      inheritLabel?: string;
    }
  ): string {
    const curated = this.getCuratedFontOptions();
    const system = this.getSystemFontOptions();
    const shortLabels = !!opts?.shortLabels;

    let matched = false;
    const htmlParts: string[] = [];

    if (opts?.includeInheritDefault) {
      const isDefault = !selectedFontCss;
      if (isDefault) matched = true;
      htmlParts.push(
        `<option value="" ${isDefault ? 'selected' : ''}>${escapeHtmlText(opts.inheritLabel || '')}</option>`
      );
    }

    const curatedOptionsHtml = curated
      .map((f) => {
        const isSelected = !!selectedFontCss && areSameFontFamily(selectedFontCss, f.id);
        if (isSelected) matched = true;
        const label = shortLabels ? f.shortName : f.name;
        return `<option value="${escapeHtmlAttr(f.id)}" ${isSelected ? 'selected' : ''}>${escapeHtmlText(label)}</option>`;
      })
      .join('');

    htmlParts.push(
      `<optgroup label="${escapeHtmlAttr(t('fontGroup.curated'))}">${curatedOptionsHtml}</optgroup>`
    );

    if (system.length > 0) {
      const systemOptionsHtml = system
        .map((f) => {
          const isSelected = !matched && !!selectedFontCss && areSameFontFamily(selectedFontCss, f.id);
          if (isSelected) matched = true;
          return `<option value="${escapeHtmlAttr(f.id)}" ${isSelected ? 'selected' : ''}>${escapeHtmlText(f.name)}</option>`;
        })
        .join('');
      htmlParts.push(
        `<optgroup label="${escapeHtmlAttr(t('fontGroup.system', { count: system.length }))}">${systemOptionsHtml}</optgroup>`
      );
    }

    // Preserve unknown/custom font name from loaded JSON even if missing on this PC
    if (!matched && selectedFontCss) {
      const displayName = extractPrimaryFontName(selectedFontCss) || selectedFontCss;
      htmlParts.push(
        `<option value="${escapeHtmlAttr(selectedFontCss)}" selected>${escapeHtmlText(displayName)}</option>`
      );
    }

    return htmlParts.join('');
  }

  public renderSystemFontDatalistOptions(): string {
    const names = new Set<string>();
    CURATED_FONT_OPTIONS.forEach((f) => names.add(f.shortName));
    this.systemFontNames.forEach((n) => names.add(n));
    return Array.from(names)
      .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
      .map((n) => `<option value="${escapeHtmlAttr(n)}"></option>`)
      .join('');
  }

  /**
   * Synchronizes any <select> element to a target CSS font string, appending
   * an option dynamically if it uses a custom/newly-picked system font.
   */
  public syncSelectToFont(select: HTMLSelectElement | null, fontCss: string): void {
    if (!select) return;
    if (!fontCss) {
      select.value = '';
      return;
    }

    for (let i = 0; i < select.options.length; i++) {
      if (areSameFontFamily(select.options[i].value, fontCss)) {
        select.selectedIndex = i;
        return;
      }
    }

    // Add missing custom/system font dynamically so dropdown reflects exact active font
    const opt = document.createElement('option');
    opt.value = fontCss;
    opt.textContent = extractPrimaryFontName(fontCss) || fontCss;
    opt.selected = true;
    select.appendChild(opt);
  }
}

export const fontSystem = new FontSystemService();
