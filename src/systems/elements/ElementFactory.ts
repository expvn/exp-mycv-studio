import { BlockNode, BlockType, SectionDisplayMode } from '../../types/canvas';
import { i18nManager, t } from '../i18n/I18nManager';
import { TranslationKey } from '../i18n/locales/en';

const LEGACY_BLOCK_TITLES: Partial<Record<BlockType, string[]>> = {
  education: ['Học vấn'],
  contact: ['Liên hệ'],
  certifications: ['Chứng chỉ'],
  skills: ['Kỹ năng'],
  text: ['Ghi chú / Giới thiệu thêm'],
};

export class ElementFactory {
  public static createBlock(
    type: BlockType,
    customTitle?: string,
    column: 'left' | 'right' | 'full' = 'left',
    pageIndex = 0
  ): BlockNode {
    const id = `block-${type}-${Date.now()}`;
    const title = customTitle || this.getDefaultTitle(type);
    const icon = this.getDefaultIcon(type);
    const displayMode = this.getDefaultDisplayMode(type);

    return {
      id,
      type,
      title,
      icon,
      pageIndex,
      visible: true,
      column,
      order: 99,
      displayMode,
      customContent: type === 'text' ? t('block.defaultMarkdown') : undefined,
      x: 40,
      y: 100,
      width: column === 'full' ? 714 : 340,
      height: 200,
      zIndex: 2,
      style: {},
    };
  }

  public static isDefaultTitleForType(type: BlockType, title: string): boolean {
    const key = `blockTitle.${type}` as TranslationKey;
    const allDefaults = i18nManager.getAllTranslationsForKey(key);
    const legacy = LEGACY_BLOCK_TITLES[type] || [];
    const normalized = title.trim();
    return allDefaults.includes(normalized) || legacy.includes(normalized);
  }

  public static getDefaultTitle(type: BlockType): string {
    switch (type) {
      case 'header':
        return t('blockTitle.header');
      case 'summary':
        return t('blockTitle.summary');
      case 'experience':
        return t('blockTitle.experience');
      case 'education':
        return t('blockTitle.education');
      case 'skills':
        return t('blockTitle.skills');
      case 'contact':
        return t('blockTitle.contact');
      case 'certifications':
        return t('blockTitle.certifications');
      case 'languages':
        return t('blockTitle.languages');
      case 'awards':
        return t('blockTitle.awards');
      case 'projects':
        return t('blockTitle.projects');
      case 'publications':
        return t('blockTitle.publications');
      case 'references':
        return t('blockTitle.references');
      case 'interests':
        return t('blockTitle.interests');
      case 'volunteering':
        return t('blockTitle.volunteering');
      case 'list':
        return t('blockTitle.list');
      case 'checklist':
        return t('blockTitle.checklist');
      case 'numbered-list':
        return t('blockTitle.numbered-list');
      case 'hierarchy':
        return t('blockTitle.hierarchy');
      case 'table':
        return t('blockTitle.table');
      case 'quote':
        return t('blockTitle.quote');
      case 'text':
        return t('blockTitle.text');
      case 'shape':
        return t('blockTitle.shape');
      default:
        return t('blockTitle.default');
    }
  }

  public static getDefaultIcon(type: BlockType): string {
    switch (type) {
      case 'header':
        return 'fa-user';
      case 'summary':
        return 'fa-quote-left';
      case 'experience':
        return 'fa-briefcase';
      case 'education':
        return 'fa-graduation-cap';
      case 'skills':
        return 'fa-microscope';
      case 'contact':
        return 'fa-address-book';
      case 'certifications':
        return 'fa-certificate';
      case 'languages':
        return 'fa-language';
      case 'awards':
        return 'fa-award';
      case 'projects':
        return 'fa-folder-open';
      case 'publications':
        return 'fa-book-bookmark';
      case 'references':
        return 'fa-user-check';
      case 'interests':
        return 'fa-heart';
      case 'volunteering':
        return 'fa-hand-holding-heart';
      case 'list':
        return 'fa-list-ul';
      case 'checklist':
        return 'fa-list-check';
      case 'numbered-list':
        return 'fa-list-ol';
      case 'hierarchy':
        return 'fa-sitemap';
      case 'table':
        return 'fa-table-cells';
      case 'quote':
        return 'fa-quote-right';
      case 'text':
        return 'fa-paragraph';
      case 'shape':
        return 'fa-minus';
      default:
        return 'fa-star';
    }
  }

  public static getDefaultDisplayMode(type: BlockType): SectionDisplayMode {
    switch (type) {
      case 'header':
        return 'classic-left';
      case 'summary':
        return 'callout-box';
      case 'experience':
      case 'education':
      case 'volunteering':
        return 'timeline';
      case 'skills':
        return 'detailed-list';
      case 'languages':
        return 'key-value';
      case 'projects':
      case 'references':
        return 'cards';
      case 'interests':
        return 'tags';
      case 'checklist':
        return 'checklist';
      case 'numbered-list':
        return 'numbered';
      case 'hierarchy':
        return 'tree';
      case 'table':
        return 'grid';
      case 'quote':
        return 'callout-box';
      case 'contact':
      case 'certifications':
      case 'awards':
      case 'publications':
      case 'list':
      default:
        return 'list';
    }
  }
}
