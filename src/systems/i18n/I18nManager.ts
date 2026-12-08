import { ISubsystem } from '../../types/system';
import { eventBus } from '../core/EventBus';
import { SupportedLanguage, LanguageOption, SUPPORTED_LANGUAGES } from './types';
import { getUiFontForLanguage } from '../theme/FontSystem';
import { EN_TRANSLATIONS, TranslationKey, TranslationDictionary } from './locales/en';
import { VI_TRANSLATIONS } from './locales/vi';
import { ZH_TRANSLATIONS } from './locales/zh';
import { JA_TRANSLATIONS } from './locales/ja';
import { KO_TRANSLATIONS } from './locales/ko';
import { FR_TRANSLATIONS } from './locales/fr';
import { DE_TRANSLATIONS } from './locales/de';
import { ES_TRANSLATIONS } from './locales/es';

const TRANSLATIONS_MAP: Record<SupportedLanguage, TranslationDictionary> = {
  en: EN_TRANSLATIONS,
  vi: VI_TRANSLATIONS,
  zh: ZH_TRANSLATIONS,
  ja: JA_TRANSLATIONS,
  ko: KO_TRANSLATIONS,
  fr: FR_TRANSLATIONS,
  de: DE_TRANSLATIONS,
  es: ES_TRANSLATIONS,
};

const STORAGE_KEY = 'mycv_app_language';

export class I18nManager implements ISubsystem {
  readonly id = 'i18n-system';
  readonly name = 'Internationalization & Localization Engine';

  private static instance: I18nManager;
  private currentLang: SupportedLanguage = 'en';

  private constructor() {
    this.loadSavedLanguage();
  }

  public static getInstance(): I18nManager {
    if (!I18nManager.instance) {
      I18nManager.instance = new I18nManager();
    }
    return I18nManager.instance;
  }

  public init(): void {
    this.applyDocumentLanguageMetadata();
  }

  private loadSavedLanguage(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null;
      if (saved && saved in TRANSLATIONS_MAP) {
        this.currentLang = saved;
      } else {
        this.currentLang = 'en';
      }
    } catch {
      this.currentLang = 'en';
    }
  }

  public getLanguage(): SupportedLanguage {
    return this.currentLang;
  }

  public getAvailableLanguages(): LanguageOption[] {
    return SUPPORTED_LANGUAGES;
  }

  public setLanguage(lang: SupportedLanguage): void {
    if (!(lang in TRANSLATIONS_MAP) || lang === this.currentLang) {
      return;
    }

    this.currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }

    this.applyDocumentLanguageMetadata();
    eventBus.emit('i18n:language-changed', { language: lang });

    const langInfo = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
    eventBus.emit('ui:notification', {
      message: this.t('app.langChanged', { name: langInfo?.nativeName || lang.toUpperCase() }),
      type: 'success',
    });
  }

  private applyDocumentLanguageMetadata(): void {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.currentLang;
      document.documentElement.style.setProperty('--font-ui', getUiFontForLanguage(this.currentLang));
      document.title = `EXP MyCV Studio v1.9.1 - ${this.t('app.tagline')}`;
    }
  }

  /**
   * Look up a translation key in the active language (with fallback to English),
   * replacing {param} tokens if provided.
   */
  public t(key: TranslationKey | string, params?: Record<string, string | number>): string {
    const dict = TRANSLATIONS_MAP[this.currentLang] || EN_TRANSLATIONS;
    let text = (dict as Record<string, string>)[key] ?? (EN_TRANSLATIONS as Record<string, string>)[key] ?? key;

    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      });
    }

    return text;
  }

  /**
   * Returns all localized translations of a key across every supported language.
   * Useful for checking whether a block title matches a built-in default title.
   */
  public getAllTranslationsForKey(key: TranslationKey): string[] {
    return (Object.values(TRANSLATIONS_MAP) as TranslationDictionary[]).map((d) => d[key]);
  }
}

export const i18nManager = I18nManager.getInstance();

export function t(key: TranslationKey | string, params?: Record<string, string | number>): string {
  return i18nManager.t(key, params);
}
