export type SupportedLanguage = 'en' | 'vi' | 'zh' | 'ja' | 'ko' | 'fr' | 'de' | 'es';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  shortCode: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', shortCode: 'EN' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', shortCode: 'VI' },
  { code: 'zh', name: 'Chinese', nativeName: '中文 (简体)', shortCode: 'ZH' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', shortCode: 'JA' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', shortCode: 'KO' },
  { code: 'fr', name: 'French', nativeName: 'Français', shortCode: 'FR' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', shortCode: 'DE' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', shortCode: 'ES' },
];
