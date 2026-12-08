import { ISubsystem } from '../../types/system';
import { CVTheme } from '../../types/canvas';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';
import { t, i18nManager } from '../i18n/I18nManager';
import { SupportedLanguage } from '../i18n/types';
import {
  FontOption,
  CURATED_FONT_OPTIONS,
  LANGUAGE_FONT_PRESETS,
  detectFontScript,
  isSerifFont,
  fontSystem,
} from './FontSystem';

export type { FontOption };
export { fontSystem };

export interface ThemePreset {
  id: string;
  name: string;
  desc: string;
  primary: string;
  secondary: string;
  light: string;
  heading: string;
  subheading: string;
  bold: string;
  body: string;
  lightText: string;
  bg: string;
  dark?: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    desc: 'Hồng tro quý phái, thanh lịch, ấm áp & trang nhã',
    primary: '#B07060',
    secondary: '#D29A8C',
    light: '#FBF4F2',
    heading: '#B07060',
    subheading: '#8C4E40',
    bold: '#1E1917',
    body: '#2D2725',
    lightText: '#7A6E6A',
    bg: '#FFFFFF',
  },
  {
    id: 'executive-navy',
    name: 'Classic Navy',
    desc: 'Xanh hải quân doanh nhân, quyền uy, chuẩn mực',
    primary: '#1E3A8A',
    secondary: '#3B82F6',
    light: '#EFF6FF',
    heading: '#1E3A8A',
    subheading: '#1D4ED8',
    bold: '#0F172A',
    body: '#1E293B',
    lightText: '#64748B',
    bg: '#FFFFFF',
  },
  {
    id: 'emerald-prestige',
    name: 'Emerald Prestige',
    desc: 'Lục bảo hoàng gia, đẳng cấp, thịnh vượng & tài chính',
    primary: '#065F46',
    secondary: '#10B981',
    light: '#ECFDF5',
    heading: '#065F46',
    subheading: '#047857',
    bold: '#064E3B',
    body: '#1C2E26',
    lightText: '#6B7280',
    bg: '#FFFFFF',
  },
  {
    id: 'royal-burgundy',
    name: 'Royal Burgundy',
    desc: 'Đỏ mận rượu vang hoàng gia, nghệ thuật & sang trọng',
    primary: '#831843',
    secondary: '#BE185D',
    light: '#FDF2F8',
    heading: '#831843',
    subheading: '#9D174D',
    bold: '#500724',
    body: '#27171E',
    lightText: '#78716C',
    bg: '#FFFFFF',
  },
  {
    id: 'nordic-pine',
    name: 'Nordic Pine',
    desc: 'Xanh thông Bắc Âu mộc mạc, tĩnh lặng & bền vững',
    primary: '#2D5A43',
    secondary: '#528265',
    light: '#F0F6F2',
    heading: '#2D5A43',
    subheading: '#3F7054',
    bold: '#193326',
    body: '#24332B',
    lightText: '#6A7B72',
    bg: '#FFFFFF',
  },
  {
    id: 'monochrome-charcoal',
    name: 'Charcoal Minimal',
    desc: 'Xám than chì công nghệ, tối giản, hiện đại & sắc sảo',
    primary: '#1F2937',
    secondary: '#4B5563',
    light: '#F3F4F6',
    heading: '#111827',
    subheading: '#374151',
    bold: '#030712',
    body: '#1F2937',
    lightText: '#6B7280',
    bg: '#FFFFFF',
  },
  {
    id: 'sapphire-blue',
    name: 'Royal Sapphire',
    desc: 'Lam ngọc bích rực rỡ, năng động & chuyên nghiệp',
    primary: '#0284C7',
    secondary: '#38BDF8',
    light: '#F0F9FF',
    heading: '#0369A1',
    subheading: '#0284C7',
    bold: '#082F49',
    body: '#1E293B',
    lightText: '#64748B',
    bg: '#FFFFFF',
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    desc: 'Đất nung Địa Trung Hải nồng ấm, kiến trúc & sáng tạo',
    primary: '#C2410C',
    secondary: '#FB923C',
    light: '#FFF7ED',
    heading: '#9A3412',
    subheading: '#C2410C',
    bold: '#431407',
    body: '#2E2522',
    lightText: '#78716C',
    bg: '#FFFFFF',
  },
  {
    id: 'mocha-coffee',
    name: 'Mocha Espresso',
    desc: 'Nâu cà phê mocha cổ điển, ấm áp, tri thức & lịch thiệp',
    primary: '#5C3D2E',
    secondary: '#8B5E3C',
    light: '#F7F3EE',
    heading: '#43281C',
    subheading: '#5C3D2E',
    bold: '#2B1810',
    body: '#302621',
    lightText: '#786C65',
    bg: '#FFFFFF',
  },
  {
    id: 'coral-sunset',
    name: 'Modern Coral',
    desc: 'Cam san hô tươi trẻ, truyền cảm hứng & đột phá',
    primary: '#EA580C',
    secondary: '#F97316',
    light: '#FFF7ED',
    heading: '#C2410C',
    subheading: '#EA580C',
    bold: '#431407',
    body: '#292524',
    lightText: '#78716C',
    bg: '#FFFFFF',
  },
  {
    id: 'deep-indigo',
    name: 'Deep Indigo',
    desc: 'Chàm sâu thẳm, trí tuệ nhân tạo, lãnh đạo & uy quyền',
    primary: '#4338CA',
    secondary: '#6366F1',
    light: '#EEF2FF',
    heading: '#3730A3',
    subheading: '#4338CA',
    bold: '#1E1B4B',
    body: '#1F2937',
    lightText: '#64748B',
    bg: '#FFFFFF',
  },
  {
    id: 'matcha-botanical',
    name: 'Matcha Botanical',
    desc: 'Trà xanh thảo mộc thanh sạch, y tế sinh học & tự nhiên',
    primary: '#3F6212',
    secondary: '#65A30D',
    light: '#F7FEE7',
    heading: '#365314',
    subheading: '#3F6212',
    bold: '#1A2E05',
    body: '#252D1C',
    lightText: '#707E63',
    bg: '#FFFFFF',
  },
  {
    id: 'amethyst-purple',
    name: 'Deep Amethyst',
    desc: 'Thạch anh tím huyền bí, sang trọng & quyền lực',
    primary: '#6B21A8',
    secondary: '#9333EA',
    light: '#FAF5FF',
    heading: '#581C87',
    subheading: '#6B21A8',
    bold: '#3B0764',
    body: '#261B2E',
    lightText: '#756D7E',
    bg: '#FFFFFF',
  },
  {
    id: 'ocean-breeze',
    name: 'Ocean Breeze',
    desc: 'Gió biển xanh mòng két trong lành, tự do & minh triết',
    primary: '#0D9488',
    secondary: '#2DD4BF',
    light: '#F0FDFA',
    heading: '#0F766E',
    subheading: '#0D9488',
    bold: '#134E4A',
    body: '#1C2C2B',
    lightText: '#627A77',
    bg: '#FFFFFF',
  },
  {
    id: 'pharma-blue',
    name: 'Pharma Medical',
    desc: 'Chuẩn mực ngành Y - Dược học & Khoa học đời sống',
    primary: '#0284C7',
    secondary: '#0EA5E9',
    light: '#E0F2FE',
    heading: '#0369A1',
    subheading: '#0284C7',
    bold: '#0C4A6E',
    body: '#1E293B',
    lightText: '#64748B',
    bg: '#FFFFFF',
  },
  {
    id: 'sakura-pink',
    name: 'Sakura Blossom',
    desc: 'Hoa anh đào nở rộ, ngọt ngào, tinh tế & thân thiện',
    primary: '#DB2777',
    secondary: '#F472B6',
    light: '#FDF2F8',
    heading: '#BE185D',
    subheading: '#DB2777',
    bold: '#500724',
    body: '#2E2127',
    lightText: '#7C6F75',
    bg: '#FFFFFF',
  },
  {
    id: 'slate-minimal',
    name: 'Slate Precision',
    desc: 'Phiến đá xám ghi chính xác, kỹ thuật viên & lập trình',
    primary: '#334155',
    secondary: '#64748B',
    light: '#F8FAFC',
    heading: '#1E293B',
    subheading: '#334155',
    bold: '#0F172A',
    body: '#334155',
    lightText: '#64748B',
    bg: '#FFFFFF',
  },
  {
    id: 'cyber-teal',
    name: 'Cyber Teal',
    desc: 'Công nghệ số tương lai, bảo mật dữ liệu & Fintech',
    primary: '#0F766E',
    secondary: '#14B8A6',
    light: '#CCFBF1',
    heading: '#115E59',
    subheading: '#0F766E',
    bold: '#042F2E',
    body: '#132E2C',
    lightText: '#5E7A77',
    bg: '#FFFFFF',
  },
  {
    id: 'vintage-parchment',
    name: 'Vintage Parchment',
    desc: 'Trang giấy cổ điển trang trọng, văn học & pháp lý',
    primary: '#78350F',
    secondary: '#B45309',
    light: '#FEF3C7',
    heading: '#451A03',
    subheading: '#78350F',
    bold: '#2D1102',
    body: '#382E2B',
    lightText: '#7C716A',
    bg: '#FFFCF5',
  },
  {
    id: 'graphite-gold',
    name: 'Graphite & Gold',
    desc: 'Than chì phối vàng kim quý phái, giám đốc điều hành',
    primary: '#B45309',
    secondary: '#D97706',
    light: '#FFFBEB',
    heading: '#1E293B',
    subheading: '#B45309',
    bold: '#0F172A',
    body: '#1F2937',
    lightText: '#64748B',
    bg: '#FFFFFF',
  },
  {
    id: 'crimson-ruby',
    name: 'Crimson Ruby',
    desc: 'Hồng ngọc huyết sắc lộng lẫy, truyền thông & sự kiện',
    primary: '#BE123C',
    secondary: '#FB7185',
    light: '#FFE4E6',
    heading: '#9F1239',
    subheading: '#BE123C',
    bold: '#4C0519',
    body: '#2A1F21',
    lightText: '#786C6E',
    bg: '#FFFFFF',
  },
  {
    id: 'warm-sand',
    name: 'Warm Desert Sand',
    desc: 'Cát vàng hoang mạc trầm ổn, nông nghiệp & địa chất',
    primary: '#A16207',
    secondary: '#CA8A04',
    light: '#FEFCE8',
    heading: '#713F12',
    subheading: '#A16207',
    bold: '#422006',
    body: '#312B26',
    lightText: '#787067',
    bg: '#FFFFFF',
  },
  {
    id: 'deep-cobalt',
    name: 'Deep Cobalt',
    desc: 'Lam đậm Cobalt quyền lực, ngân hàng & quản trị rủi ro',
    primary: '#1D4ED8',
    secondary: '#3B82F6',
    light: '#DBEAFE',
    heading: '#1E40AF',
    subheading: '#1D4ED8',
    bold: '#172554',
    body: '#1E293B',
    lightText: '#64748B',
    bg: '#FFFFFF',
  },
  {
    id: 'pure-black-white',
    name: 'Pure Monochrome',
    desc: 'Đen trắng tuyệt đối, thanh khiết, in ấn laser hoàn hảo',
    primary: '#111827',
    secondary: '#4B5563',
    light: '#F3F4F6',
    heading: '#000000',
    subheading: '#1F2937',
    bold: '#000000',
    body: '#111827',
    lightText: '#6B7280',
    bg: '#FFFFFF',
  },
];

export const FONT_OPTIONS: FontOption[] = CURATED_FONT_OPTIONS;

export function getLocalizedThemePresets(): ThemePreset[] {
  return THEME_PRESETS.map((p) => ({
    ...p,
    desc: t(`theme.${p.id}.desc`),
  }));
}

export function getLocalizedFontOptions(): FontOption[] {
  return fontSystem.getCuratedFontOptions();
}

export class ThemeManager implements ISubsystem {
  readonly id = 'theme-system';
  readonly name = 'Theme & Typography Engine';

  private static instance: ThemeManager;
  private lastLatinFonts: { fontHeadings: string; fontBody: string } | null = null;

  private constructor() {}

  public static getInstance(): ThemeManager {
    if (!ThemeManager.instance) {
      ThemeManager.instance = new ThemeManager();
    }
    return ThemeManager.instance;
  }

  public async init(): Promise<void> {
    // Preload OS installed system fonts before UI dropdowns mount
    await fontSystem.loadSystemFonts();

    // Sync typography to active UI language if startup language is CJK and theme still uses Latin defaults
    const startupLang = i18nManager.getLanguage();
    if (startupLang === 'zh' || startupLang === 'ja' || startupLang === 'ko') {
      this.applyLanguageTypography(startupLang, false);
    }

    // Apply current theme on bootstrap
    const theme = stateManager.getProject().theme;
    this.applyTheme(theme);

    // Listen to theme events
    eventBus.on('theme:changed', ({ theme }) => {
      this.applyTheme(theme);
    });

    eventBus.on('theme:custom-color', ({ color }) => {
      this.applyCustomColor(color);
    });

    eventBus.on('i18n:language-changed', ({ language }) => {
      this.applyLanguageTypography(language, true);
    });
  }

  public async refreshSystemFonts(): Promise<string[]> {
    const fonts = await fontSystem.loadSystemFonts(true);
    eventBus.emit('theme:fonts-updated', { systemFontsCount: fonts.length });
    return fonts;
  }

  /**
   * Automatically switches active CV fonts when user switches between CJK languages
   * (Chinese / Japanese / Korean) and Latin languages, preserving serif vs sans-serif character.
   */
  public applyLanguageTypography(lang: SupportedLanguage, emitChange = true): void {
    const project = stateManager.getProject();
    const theme = project.theme;
    const isCjkTarget = lang === 'zh' || lang === 'ja' || lang === 'ko';

    let themeChanged = false;
    let blocksChanged = false;

    if (isCjkTarget) {
      const targetPreset = LANGUAGE_FONT_PRESETS[lang];
      const headingScript = detectFontScript(theme.fontHeadings);
      const bodyScript = detectFontScript(theme.fontBody);

      if (headingScript === 'latin' || bodyScript === 'latin') {
        this.lastLatinFonts = {
          fontHeadings: headingScript === 'latin' ? theme.fontHeadings : LANGUAGE_FONT_PRESETS.latin.serif,
          fontBody: bodyScript === 'latin' ? theme.fontBody : LANGUAGE_FONT_PRESETS.latin.sans,
        };
      }

      if (headingScript !== lang) {
        theme.fontHeadings = isSerifFont(theme.fontHeadings) ? targetPreset.serif : targetPreset.sans;
        themeChanged = true;
      }

      if (bodyScript !== lang) {
        theme.fontBody = isSerifFont(theme.fontBody) ? targetPreset.serif : targetPreset.sans;
        themeChanged = true;
      }

      // Also adapt any blocks with explicit font overrides from incompatible scripts
      project.blocks.forEach((block) => {
        if (block.style?.fontFamily && detectFontScript(block.style.fontFamily) !== lang) {
          block.style.fontFamily = isSerifFont(block.style.fontFamily) ? targetPreset.serif : targetPreset.sans;
          blocksChanged = true;
        }
      });
    } else {
      const targetPreset = LANGUAGE_FONT_PRESETS.latin;
      const headingScript = detectFontScript(theme.fontHeadings);
      const bodyScript = detectFontScript(theme.fontBody);

      if (headingScript === 'zh' || headingScript === 'ja' || headingScript === 'ko') {
        theme.fontHeadings =
          this.lastLatinFonts?.fontHeadings ||
          (isSerifFont(theme.fontHeadings) ? targetPreset.serif : targetPreset.sans);
        themeChanged = true;
      }

      if (bodyScript === 'zh' || bodyScript === 'ja' || bodyScript === 'ko') {
        theme.fontBody =
          this.lastLatinFonts?.fontBody ||
          (isSerifFont(theme.fontBody) ? targetPreset.serif : targetPreset.sans);
        themeChanged = true;
      }

      project.blocks.forEach((block) => {
        if (block.style?.fontFamily) {
          const s = detectFontScript(block.style.fontFamily);
          if (s === 'zh' || s === 'ja' || s === 'ko') {
            block.style.fontFamily = isSerifFont(block.style.fontFamily) ? targetPreset.serif : targetPreset.sans;
            blocksChanged = true;
          }
        }
      });
    }

    if (blocksChanged) {
      stateManager.setProject(project, emitChange);
    }
    if (themeChanged) {
      if (emitChange) {
        stateManager.setTheme(theme);
      }
      this.applyTheme(theme);
    }
  }

  public applyTheme(theme: CVTheme): void {
    const root = document.documentElement;
    root.style.setProperty('--primary-accent', theme.primaryColor);
    root.style.setProperty('--secondary-accent', theme.secondaryColor);
    root.style.setProperty('--primary-light', theme.primaryLight);

    const headingColor = theme.headingColor || theme.primaryColor;
    const subheadingColor = theme.subheadingColor || theme.primaryColor;
    const boldColor = theme.boldTextColor || theme.textColor;
    const bodyColor = theme.textColor;
    const lightTextColor = theme.textLight;
    const paperBgColor = theme.bgColor || '#FFFFFF';

    root.style.setProperty('--color-heading', headingColor);
    root.style.setProperty('--color-subheading', subheadingColor);
    root.style.setProperty('--color-bold', boldColor);
    root.style.setProperty('--text-dark', bodyColor);
    root.style.setProperty('--text-light', lightTextColor);
    root.style.setProperty('--bg-screen', paperBgColor);
    root.style.setProperty('--bg-canvas', paperBgColor);
    root.style.setProperty('--border-color', theme.borderColor);

    root.style.setProperty('--font-headings', theme.fontHeadings);
    root.style.setProperty('--font-body', theme.fontBody);
    root.style.setProperty('--cv-base-font-size', `${theme.baseFontSize || 12}px`);

    root.style.setProperty('--spacing-line-height', theme.spacingLineHeight.toString());
    root.style.setProperty('--spacing-item-margin', `${theme.spacingItemMargin}px`);
    root.style.setProperty('--spacing-section-margin', `${theme.spacingSectionMargin}px`);
    root.style.setProperty('--grid-left-width', `${theme.leftColumnWidthPercent}%`);

    // Directly apply fonts and colors to all rendered pages and elements in DOM
    document.querySelectorAll<HTMLElement>('.cv-artboard-page').forEach((page) => {
      page.style.setProperty('--font-headings', theme.fontHeadings);
      page.style.setProperty('--font-body', theme.fontBody);
      page.style.setProperty('--cv-base-font-size', `${theme.baseFontSize || 12}px`);
      page.style.setProperty('--color-heading', headingColor);
      page.style.setProperty('--color-subheading', subheadingColor);
      page.style.setProperty('--color-bold', boldColor);
      page.style.setProperty('--text-dark', bodyColor);
      page.style.setProperty('--text-light', lightTextColor);
      page.style.setProperty('--bg-canvas', paperBgColor);
      page.style.backgroundColor = paperBgColor;
      page.style.fontFamily = theme.fontBody;
    });

    document.querySelectorAll<HTMLElement>('.cv-name-text, .section-title, .editable-section-title').forEach((el) => {
      const parentBlock = el.closest('.cv-block-node') as HTMLElement | null;
      const blockId = parentBlock?.getAttribute('data-block-id');
      const block = blockId ? stateManager.getProject().blocks.find((b) => b.id === blockId) : undefined;
      if (block?.style?.fontFamily) {
        el.style.fontFamily = block.style.fontFamily;
      } else {
        el.style.fontFamily = theme.fontHeadings;
      }
    });
  }

  public setFontHeadings(font: string): void {
    const theme = stateManager.getProject().theme;
    theme.fontHeadings = font;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
    const fontName = font.split(',')[0].replace(/['"]/g, '');
    eventBus.emit('ui:notification', { message: t('fmt.headingFontGlobal', { font: fontName }), type: 'success' });
  }

  public setFontBody(font: string): void {
    const theme = stateManager.getProject().theme;
    theme.fontBody = font;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
    const fontName = font.split(',')[0].replace(/['"]/g, '');
    eventBus.emit('ui:notification', { message: t('fmt.bodyFontGlobal', { font: fontName }), type: 'success' });
  }

  public setBaseFontSize(size: number): void {
    const theme = stateManager.getProject().theme;
    theme.baseFontSize = size;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
    eventBus.emit('ui:notification', { message: t('fmt.fontSizeGlobal', { size }), type: 'info' });
  }

  // --- Granular Color Setters ---

  public setHeadingColor(color: string): void {
    const theme = stateManager.getProject().theme;
    theme.headingColor = color;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
  }

  public setSubheadingColor(color: string): void {
    const theme = stateManager.getProject().theme;
    theme.subheadingColor = color;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
  }

  public setBoldTextColor(color: string): void {
    const theme = stateManager.getProject().theme;
    theme.boldTextColor = color;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
  }

  public setBodyTextColor(color: string): void {
    const theme = stateManager.getProject().theme;
    theme.textColor = color;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
  }

  public setTextLightColor(color: string): void {
    const theme = stateManager.getProject().theme;
    theme.textLight = color;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
  }

  public setPaperBgColor(color: string): void {
    const theme = stateManager.getProject().theme;
    theme.bgColor = color;
    stateManager.setTheme(theme);
    this.applyTheme(theme);
  }

  public setPrimaryAccentColor(hex: string): void {
    this.applyCustomColor(hex);
  }

  public applyCustomColor(hex: string): void {
    const light = this.hexToLightTint(hex, 0.9);
    const secondary = this.hexToShiftedTint(hex, 0.25);
    const theme = stateManager.getProject().theme;
    theme.primaryColor = hex;
    theme.primaryLight = light;
    theme.secondaryColor = secondary;
    if (!theme.headingColor) theme.headingColor = hex;
    if (!theme.subheadingColor) theme.subheadingColor = hex;

    stateManager.setTheme(theme);
    this.applyTheme(theme);
  }

  public setPresetTheme(presetId: string): void {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    const currentTheme = stateManager.getProject().theme;
    const newTheme: CVTheme = {
      ...currentTheme,
      id: preset.id,
      name: preset.name,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      primaryLight: preset.light,
      headingColor: preset.heading,
      subheadingColor: preset.subheading,
      boldTextColor: preset.bold,
      textColor: preset.body,
      textLight: preset.lightText,
      bgColor: preset.bg,
    };

    stateManager.setTheme(newTheme);
    this.applyTheme(newTheme);
    eventBus.emit('ui:notification', {
      message: t('fmt.presetApplied', { name: preset.name }),
      type: 'success',
    });
  }

  private hexToLightTint(hex: string, alpha: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return '#F9EFEF';
    // Mix with white
    const r = Math.round(rgb.r * (1 - alpha) + 255 * alpha);
    const g = Math.round(rgb.g * (1 - alpha) + 255 * alpha);
    const b = Math.round(rgb.b * (1 - alpha) + 255 * alpha);
    return `rgb(${r}, ${g}, ${b})`;
  }

  private hexToShiftedTint(hex: string, amount: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return '#D29A8C';
    const r = Math.min(255, Math.round(rgb.r + (255 - rgb.r) * amount));
    const g = Math.min(255, Math.round(rgb.g + (255 - rgb.g) * amount));
    const b = Math.min(255, Math.round(rgb.b + (255 - rgb.b) * amount));
    return `rgb(${r}, ${g}, ${b})`;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const clean = hex.replace('#', '');
    if (clean.length === 3) {
      return {
        r: parseInt(clean[0] + clean[0], 16),
        g: parseInt(clean[1] + clean[1], 16),
        b: parseInt(clean[2] + clean[2], 16),
      };
    }
    if (clean.length === 6) {
      return {
        r: parseInt(clean.substring(0, 2), 16),
        g: parseInt(clean.substring(2, 4), 16),
        b: parseInt(clean.substring(4, 6), 16),
      };
    }
    return null;
  }
}

export const themeManager = ThemeManager.getInstance();
