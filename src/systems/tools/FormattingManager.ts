import { stateManager } from '../core/StateManager';
import { historyManager } from '../history/HistoryManager';
import { UpdateBlockStyleCommand } from '../history/Commands';
import { themeManager } from '../theme/ThemeManager';
import { eventBus } from '../core/EventBus';
import { t } from '../i18n/I18nManager';

export type FormattingScope = 'auto' | 'block' | 'global';

export class FormattingManager {
  private static savedRange: Range | null = null;
  private static activeScope: FormattingScope = 'auto';

  public static init(): void {
    // Keep track of user's active text selection within contenteditable areas
    document.addEventListener('selectionchange', () => {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        const anchorNode = sel.anchorNode;
        if (anchorNode?.parentElement?.closest('[contenteditable="true"]')) {
          this.savedRange = sel.getRangeAt(0).cloneRange();
        }
      }
    });
  }

  public static setScope(scope: FormattingScope): void {
    this.activeScope = scope;
  }

  public static getScope(): FormattingScope {
    return this.activeScope;
  }

  public static hasTextSelection(): boolean {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.rangeCount > 0) {
      const anchorNode = sel.anchorNode;
      return !!anchorNode?.parentElement?.closest('[contenteditable="true"]');
    }
    return false;
  }

  private static restoreSelection(): boolean {
    if (this.savedRange) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(this.savedRange);
        return true;
      }
    }
    return false;
  }

  // --- 1. Font Family for Headings & Body ---

  public static setFontHeadings(font: string, scope: FormattingScope = this.activeScope): void {
    const selectedBlock = stateManager.getSelectedBlock();

    if (scope === 'block' && selectedBlock) {
      const fontName = font.split(',')[0].replace(/['"]/g, '');
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { fontFamily: font },
        t('fmt.blockHeadingFont', { font: fontName })
      );
      historyManager.execute(cmd, true);
      eventBus.emit('ui:notification', { message: t('fmt.blockHeadingFont', { font: fontName }), type: 'success' });
      return;
    }

    // Default or Global: update document theme heading font
    themeManager.setFontHeadings(font);
  }

  public static setFontBody(font: string, scope: FormattingScope = this.activeScope): void {
    const selectedBlock = stateManager.getSelectedBlock();

    if (scope === 'auto' && this.hasTextSelection()) {
      this.applyInlineStyle({ fontFamily: font });
      return;
    }

    if ((scope === 'block' || scope === 'auto') && selectedBlock) {
      const fontName = font.split(',')[0].replace(/['"]/g, '');
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { fontFamily: font },
        t('fmt.blockBodyFont', { font: fontName })
      );
      historyManager.execute(cmd, true);
      eventBus.emit('ui:notification', { message: t('fmt.blockBodyFont', { font: fontName }), type: 'success' });
      return;
    }

    // Global: update document theme body font
    themeManager.setFontBody(font);
  }

  // --- 2. Font Size ---

  public static setFontSize(size: number, scope: FormattingScope = this.activeScope): void {
    const selectedBlock = stateManager.getSelectedBlock();

    if (scope === 'auto' && this.hasTextSelection()) {
      this.applyInlineStyle({ fontSize: `${size}px` });
      return;
    }

    if ((scope === 'block' || scope === 'auto') && selectedBlock) {
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { fontSize: size },
        t('fmt.blockFontSize', { size })
      );
      historyManager.execute(cmd, true);
      eventBus.emit('ui:notification', { message: t('fmt.blockFontSize', { size }), type: 'info' });
      return;
    }

    // Global: update base font size of entire document
    themeManager.setBaseFontSize(size);
  }

  // --- 3. Bold, Italic, Underline, Strikethrough ---

  public static toggleBold(scope: FormattingScope = this.activeScope): void {
    if (this.hasTextSelection() || this.restoreSelection()) {
      document.execCommand('bold', false);
      return;
    }

    const selectedBlock = stateManager.getSelectedBlock();
    if (selectedBlock && (scope === 'block' || scope === 'auto')) {
      const isBold = selectedBlock.style?.letterSpacing === 1;
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { letterSpacing: isBold ? 0 : 1 },
        t('fmt.toggleBold')
      );
      historyManager.execute(cmd, true);
    }
  }

  public static toggleItalic(scope: FormattingScope = this.activeScope): void {
    if (this.hasTextSelection() || this.restoreSelection()) {
      document.execCommand('italic', false);
      return;
    }

    const selectedBlock = stateManager.getSelectedBlock();
    if (selectedBlock && (scope === 'block' || scope === 'auto')) {
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { opacity: selectedBlock.style?.opacity === 0.99 ? 1 : 0.99 },
        t('fmt.toggleItalic')
      );
      historyManager.execute(cmd, true);
    }
  }

  public static toggleUnderline(): void {
    if (this.hasTextSelection() || this.restoreSelection()) {
      document.execCommand('underline', false);
    }
  }

  public static toggleStrikethrough(): void {
    if (this.hasTextSelection() || this.restoreSelection()) {
      document.execCommand('strikeThrough', false);
    }
  }

  // --- 4. Text Color & Background / Highlight Color ---

  public static setTextColor(color: string, scope: FormattingScope = this.activeScope): void {
    if (scope === 'auto' && (this.hasTextSelection() || this.restoreSelection())) {
      document.execCommand('foreColor', false, color);
      return;
    }

    const selectedBlock = stateManager.getSelectedBlock();
    if ((scope === 'block' || scope === 'auto') && selectedBlock) {
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { color },
        t('fmt.blockTextColor')
      );
      historyManager.execute(cmd, true);
      eventBus.emit('ui:notification', { message: t('fmt.blockTextColor'), type: 'info' });
      return;
    }

    // Global: update theme text color
    const theme = stateManager.getProject().theme;
    theme.textColor = color;
    stateManager.setTheme(theme);
    themeManager.applyTheme(theme);
    eventBus.emit('ui:notification', { message: t('fmt.docTextColor'), type: 'info' });
  }

  public static setBackgroundColor(color: string, scope: FormattingScope = this.activeScope): void {
    if (scope === 'auto' && (this.hasTextSelection() || this.restoreSelection())) {
      document.execCommand('hiliteColor', false, color);
      return;
    }

    const selectedBlock = stateManager.getSelectedBlock();
    if ((scope === 'block' || scope === 'auto') && selectedBlock) {
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        {
          backgroundColor: color,
          padding: selectedBlock.style?.padding || 10,
          borderRadius: selectedBlock.style?.borderRadius || 6,
        },
        t('fmt.blockBgColor')
      );
      historyManager.execute(cmd, true);
      eventBus.emit('ui:notification', { message: t('fmt.blockBgColor'), type: 'info' });
      return;
    }

    // Global: update theme background color
    const theme = stateManager.getProject().theme;
    theme.bgColor = color;
    stateManager.setTheme(theme);
    themeManager.applyTheme(theme);
    eventBus.emit('ui:notification', { message: t('fmt.docBgColor'), type: 'info' });
  }

  // --- 5. Text Alignment ---

  public static setTextAlign(align: 'left' | 'center' | 'right' | 'justify', scope: FormattingScope = this.activeScope): void {
    if (scope === 'auto' && (this.hasTextSelection() || this.restoreSelection())) {
      const cmdMap = {
        left: 'justifyLeft',
        center: 'justifyCenter',
        right: 'justifyRight',
        justify: 'justifyFull',
      };
      document.execCommand(cmdMap[align], false);
      return;
    }

    const selectedBlock = stateManager.getSelectedBlock();
    if (selectedBlock) {
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { textAlign: align },
        t('fmt.alignBlock', { align })
      );
      historyManager.execute(cmd, true);
    }
  }

  // --- 6. Lists & Line Height ---

  public static insertBulletList(): void {
    this.restoreSelection();
    document.execCommand('insertUnorderedList', false);
  }

  public static insertNumberedList(): void {
    this.restoreSelection();
    document.execCommand('insertOrderedList', false);
  }

  public static setLineHeight(height: number, scope: FormattingScope = this.activeScope): void {
    const selectedBlock = stateManager.getSelectedBlock();

    if ((scope === 'block' || scope === 'auto') && selectedBlock) {
      const cmd = new UpdateBlockStyleCommand(
        selectedBlock.id,
        { lineHeight: height },
        t('fmt.changeLineHeight')
      );
      historyManager.execute(cmd, true);
      return;
    }

    // Global: update theme spacing line height
    const theme = stateManager.getProject().theme;
    theme.spacingLineHeight = height;
    stateManager.setTheme(theme);
    themeManager.applyTheme(theme);
  }

  // --- Helper for wrapping inline selection ---

  private static applyInlineStyle(styles: Record<string, string>): void {
    let sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      this.restoreSelection();
      sel = window.getSelection();
    }
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;

    try {
      const range = sel.getRangeAt(0);
      const span = document.createElement('span');
      Object.assign(span.style, styles);

      const content = range.extractContents();
      span.appendChild(content);
      range.insertNode(span);

      sel.removeAllRanges();
      const newRange = document.createRange();
      newRange.selectNodeContents(span);
      sel.addRange(newRange);
      this.savedRange = newRange.cloneRange();
    } catch (e) {
      console.warn('Failed to apply inline style to selection:', e);
    }
  }
}

// Auto-initialize selection listeners
FormattingManager.init();
