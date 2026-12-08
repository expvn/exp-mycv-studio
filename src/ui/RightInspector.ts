import { stateManager } from '../systems/core/StateManager';
import { eventBus } from '../systems/core/EventBus';
import { BlockNode, BlockType, CVTheme, SectionDisplayMode } from '../types/canvas';
import {
  SkillItem,
  ContactItem,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  LanguageItem,
  AwardItem,
  ProjectItem,
  PublicationItem,
  ReferenceItem,
  InterestItem,
  VolunteerItem,
  SimpleListItem,
  ChecklistItem,
  NumberedListItem,
  HierarchyItem,
  TableRowItem,
  QuoteItem,
} from '../types/cv';
import { MarkdownParser } from '../utils/markdownParser';
import { getLocalizedThemePresets, themeManager } from '../systems/theme/ThemeManager';
import { fontSystem, formatSystemFontCss } from '../systems/theme/FontSystem';
import { t } from '../systems/i18n/I18nManager';

export class RightInspector {
  private element: HTMLElement;
  private contentContainer: HTMLElement;
  private resizerElement: HTMLElement;
  private isCollapsed = false;
  private currentWidth = 290;

  constructor() {
    this.element = document.createElement('aside');
    this.element.className = 'app-right-inspector';

    const savedWidth = localStorage.getItem('mycv_inspector_width');
    if (savedWidth) {
      const parsed = parseInt(savedWidth, 10);
      if (!isNaN(parsed) && parsed >= 240 && parsed <= 700) {
        this.currentWidth = parsed;
      }
    }
    this.element.style.width = `${this.currentWidth}px`;

    // Resizer handle for drag-to-resize (on left edge)
    this.resizerElement = document.createElement('div');
    this.resizerElement.className = 'inspector-resizer-handle';
    this.resizerElement.title = t('inspector.resizerTooltip');
    this.element.appendChild(this.resizerElement);

    // Inner scrollable content container
    this.contentContainer = document.createElement('div');
    this.contentContainer.className = 'inspector-inner-content';
    this.element.appendChild(this.contentContainer);

    this.render();
    this.setupListeners();
    this.setupResizer();
  }

  public getElement(): HTMLElement {
    return this.element;
  }

  public collapse(): void {
    this.isCollapsed = true;
    this.element.classList.add('is-collapsed');
    eventBus.emit('ui:right-panel-toggled', { collapsed: true });
  }

  public expand(): void {
    this.isCollapsed = false;
    this.element.classList.remove('is-collapsed');
    this.element.style.width = `${this.currentWidth}px`;
    eventBus.emit('ui:right-panel-toggled', { collapsed: false });
  }

  public toggle(): void {
    if (this.isCollapsed) {
      this.expand();
    } else {
      this.collapse();
    }
  }

  private setupResizer(): void {
    let isResizing = false;
    let startX = 0;
    let startWidth = this.currentWidth;

    this.resizerElement.addEventListener('mousedown', (e: MouseEvent) => {
      if (e.button !== 0 || this.isCollapsed) return;
      e.preventDefault();
      isResizing = true;
      startX = e.clientX;
      startWidth = this.element.getBoundingClientRect().width;

      this.element.style.transition = 'none';
      this.resizerElement.classList.add('is-resizing');
      document.body.classList.add('is-col-resizing');

      const onMouseMove = (moveEvent: MouseEvent) => {
        if (!isResizing) return;
        const dx = moveEvent.clientX - startX;
        // Moving mouse left (dx < 0) widens the right panel
        const newWidth = Math.min(700, Math.max(240, Math.round(startWidth - dx)));
        this.currentWidth = newWidth;
        this.element.style.width = `${newWidth}px`;
      };

      const onMouseUp = () => {
        if (!isResizing) return;
        isResizing = false;
        this.element.style.transition = '';
        this.resizerElement.classList.remove('is-resizing');
        document.body.classList.remove('is-col-resizing');
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);

        localStorage.setItem('mycv_inspector_width', this.currentWidth.toString());
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  private render(): void {
    if (this.isCollapsed) {
      this.element.classList.add('is-collapsed');
    } else {
      this.element.classList.remove('is-collapsed');
    }

    const selectedBlock = stateManager.getSelectedBlock();

    if (!selectedBlock) {
      this.renderDocumentOverview();
      return;
    }

    this.renderBlockProperties(selectedBlock);
  }

  private renderDocumentOverview(): void {
    const project = stateManager.getProject();
    const dims = project.pageDimensions;
    const themePresets = getLocalizedThemePresets();

    this.contentContainer.innerHTML = `
      <div class="inspector-header">
        <div style="display: flex; align-items: center; gap: 8px;">
          <h3><i class="fa-solid fa-sliders"></i> ${t('inspector.cvPropsTitle')}</h3>
        </div>
        <button id="btn-collapse-inspector" class="btn-panel-header-action" title="${t('inspector.collapseTooltip')}">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      <div class="inspector-body">
        <!-- 1. Page Dimensions & Page Management -->
        <div class="inspector-section">
          <h4><i class="fa-solid fa-file-lines"></i> ${t('inspector.docPagesTitle')}</h4>
          <div class="prop-row">
            <span class="prop-label">${t('inspector.pageSizeLabel')}</span>
            <span class="prop-val-badge">${dims.preset} (${dims.widthMm} × ${dims.heightMm} mm)</span>
          </div>
          <div class="prop-row">
            <span class="prop-label">${t('inspector.pageCountLabel')}</span>
            <span class="prop-val-badge prop-val-badge-page-count">${t('inspector.pageCountVal', { count: project.pageCount })}</span>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px;">
            <button id="btn-add-page" class="btn btn-secondary-sm">
              <i class="fa-solid fa-plus"></i> ${t('inspector.btnAddPage')}
            </button>
            <button id="btn-del-page" class="btn btn-secondary-sm" ${project.pageCount <= 1 ? 'disabled' : ''}>
              <i class="fa-solid fa-trash-can"></i> ${t('inspector.btnDelPage')}
            </button>
          </div>
          <div style="margin-top: 10px;">
            <button id="btn-inspector-new-project" class="btn btn-secondary-sm" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px;">
              <i class="fa-solid fa-file-circle-plus" style="color: var(--primary-accent);"></i> ${t('inspector.btnNewFromTemplate')}
            </button>
          </div>
        </div>

        <!-- 1.5. Column Split Setting -->
        <div class="inspector-section">
          <h4><i class="fa-solid fa-table-columns"></i> ${t('inspector.colSplitTitle')}</h4>
          <div class="form-group-sm">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <label style="margin: 0;">${t('inspector.colSplitLabel')}</label>
              <span id="col-split-val-badge" class="prop-val-badge" style="font-weight: 700; color: var(--primary-accent);">${project.theme.leftColumnWidthPercent}% | ${100 - project.theme.leftColumnWidthPercent}%</span>
            </div>
            <input type="range" id="doc-prop-col-split" min="20" max="80" value="${project.theme.leftColumnWidthPercent}" class="pane-slider" style="width: 100%;" />
            <div style="display: flex; justify-content: space-between; font-size: 10px; color: #94A3B8; margin-top: 2px;">
              <span>${t('inspector.colSplitNarrow')}</span>
              <span>${t('inspector.colSplitBalanced')}</span>
              <span>${t('inspector.colSplitWide')}</span>
            </div>
          </div>
          <p style="font-size: 11px; color: #64748B; margin-top: 6px; line-height: 1.4;">
            <i class="fa-solid fa-circle-info" style="color: var(--primary-accent);"></i> ${t('inspector.colSplitHint')}
          </p>
        </div>

        <!-- 2. Typography Settings -->
        <div class="inspector-section">
          <h4><i class="fa-solid fa-font"></i> ${t('inspector.typoTitle')}</h4>
          
          <div class="form-group-sm">
            <label>${t('inspector.fontHeadingsLabel')}</label>
            <select id="doc-prop-font-headings" class="prop-select">
              ${fontSystem.renderFontSelectOptionsHtml(project.theme.fontHeadings)}
            </select>
          </div>

          <div class="form-group-sm" style="margin-top: 8px;">
            <label>${t('inspector.fontBodyLabel')}</label>
            <select id="doc-prop-font-body" class="prop-select">
              ${fontSystem.renderFontSelectOptionsHtml(project.theme.fontBody)}
            </select>
          </div>

          <div class="font-system-picker">
            <div class="font-system-input-row">
              <input
                type="text"
                id="doc-sys-font-input"
                class="font-system-input"
                list="doc-sys-fonts-datalist"
                placeholder="${t('font.searchSystemPlaceholder')}"
              />
              <button id="btn-doc-refresh-fonts" class="btn-font-refresh" title="${t('font.refreshSystemTooltip')}">
                <i class="fa-solid fa-rotate"></i>
              </button>
            </div>
            <datalist id="doc-sys-fonts-datalist">
              ${fontSystem.renderSystemFontDatalistOptions()}
            </datalist>
            <div class="font-system-actions">
              <button id="btn-doc-apply-heading-font" class="btn-font-apply-xs">${t('font.applyToHeadingBtn')}</button>
              <button id="btn-doc-apply-body-font" class="btn-font-apply-xs">${t('font.applyToBodyBtn')}</button>
            </div>
          </div>

          <div class="prop-grid-2" style="margin-top: 8px;">
            <div class="form-group-sm">
              <label>${t('inspector.baseFontSizeLabel')}</label>
              <input type="number" id="doc-prop-base-font-size" class="prop-input" value="${project.theme.baseFontSize || 12}" min="9" max="22" />
            </div>
            <div class="form-group-sm">
              <label>${t('inspector.lineHeightLabel')}</label>
              <input type="number" id="doc-prop-line-height" class="prop-input" value="${project.theme.spacingLineHeight || 1.45}" step="0.05" min="1.1" max="2.2" />
            </div>
          </div>
        </div>

        <!-- 3. Granular Color Settings with Swatch, Hex & Copy -->
        <div class="inspector-section">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <h4><i class="fa-solid fa-palette"></i> ${t('inspector.colorDetailTitle')}</h4>
          </div>
          <p class="inspector-hint-text" style="margin-bottom: 10px;">
            ${t('inspector.colorDetailHint')}
          </p>

          <div class="color-controls-stack" style="display: flex; flex-direction: column; gap: 8px;">
            ${this.renderColorControl({
              id: 'doc-color-heading',
              label: t('inspector.color1Label'),
              value: project.theme.headingColor || project.theme.primaryColor || '#B07060',
              hint: t('inspector.color1Hint'),
            })}

            ${this.renderColorControl({
              id: 'doc-color-subheading',
              label: t('inspector.color2Label'),
              value: project.theme.subheadingColor || project.theme.primaryColor || '#8C4E40',
              hint: t('inspector.color2Hint'),
            })}

            ${this.renderColorControl({
              id: 'doc-color-bold',
              label: t('inspector.color3Label'),
              value: project.theme.boldTextColor || project.theme.textColor || '#1E1917',
              hint: t('inspector.color3Hint'),
            })}

            ${this.renderColorControl({
              id: 'doc-color-body',
              label: t('inspector.color4Label'),
              value: project.theme.textColor || '#2D2725',
              hint: t('inspector.color4Hint'),
            })}

            ${this.renderColorControl({
              id: 'doc-color-light',
              label: t('inspector.color5Label'),
              value: project.theme.textLight || '#7A6E6A',
              hint: t('inspector.color5Hint'),
            })}

            ${this.renderColorControl({
              id: 'doc-color-primary',
              label: t('inspector.color6Label'),
              value: project.theme.primaryColor || '#B07060',
              hint: t('inspector.color6Hint'),
            })}

            ${this.renderColorControl({
              id: 'doc-color-bg',
              label: t('inspector.color7Label'),
              value: project.theme.bgColor || '#FFFFFF',
              hint: t('inspector.color7Hint'),
            })}
          </div>
        </div>

        <!-- 4. Theme Presets Gallery (24 Curated Palettes) -->
        <div class="inspector-section">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <h4><i class="fa-solid fa-swatchbook"></i> ${t('inspector.presetsGalleryTitle', { count: themePresets.length })}</h4>
          </div>
          <p class="inspector-hint-text" style="margin-bottom: 8px;">
            ${t('inspector.presetsGalleryHint')}
          </p>
          <div class="theme-presets-gallery">
            ${themePresets.map(
              (p) => `
              <div class="preset-color-card ${project.theme.id === p.id ? 'is-active' : ''}" data-preset-id="${p.id}" title="${p.name}: ${p.desc}">
                <div class="preset-swatches-strip">
                  <span style="background: ${p.primary};" title="${t('inspector.swatchAccent', { hex: p.primary })}"></span>
                  <span style="background: ${p.heading};" title="${t('inspector.swatchHeading', { hex: p.heading })}"></span>
                  <span style="background: ${p.subheading};" title="${t('inspector.swatchSubheading', { hex: p.subheading })}"></span>
                  <span style="background: ${p.bold};" title="${t('inspector.swatchBold', { hex: p.bold })}"></span>
                  <span style="background: ${p.body};" title="${t('inspector.swatchBody', { hex: p.body })}"></span>
                  <span style="background: ${p.bg}; border: 1px solid #E2E8F0;" title="${t('inspector.swatchBg', { hex: p.bg })}"></span>
                </div>
                <div class="preset-card-info">
                  <span class="preset-card-name">${p.name}</span>
                  <span class="preset-card-desc">${p.desc}</span>
                </div>
                ${project.theme.id === p.id ? '<span class="preset-active-check"><i class="fa-solid fa-circle-check"></i></span>' : ''}
              </div>
            `
            ).join('')}
          </div>
        </div>

        <!-- 5. Instructions & Avatar -->
        <div class="inspector-section">
          <h4><i class="fa-solid fa-info-circle"></i> ${t('inspector.guideTitle')}</h4>
          <p class="inspector-hint-text">
            ${t('inspector.guideItems')}
          </p>
        </div>

        <div class="inspector-section">
          <h4><i class="fa-solid fa-user-gear"></i> ${t('inspector.avatarSectionTitle')}</h4>
          <button id="btn-open-avatar-settings" class="btn btn-secondary-sm" style="width: 100%;">
            <i class="fa-solid fa-image"></i> ${t('inspector.btnAvatarSettings')}
          </button>
        </div>
      </div>
    `;

    this.element.querySelector('#btn-add-page')?.addEventListener('click', () => {
      const newPageIdx = stateManager.addPage();
      eventBus.emit('ui:notification', { message: t('inspector.pageAddedToast', { page: newPageIdx + 1 }), type: 'success' });
    });

    this.element.querySelector('#btn-del-page')?.addEventListener('click', () => {
      const count = stateManager.getProject().pageCount;
      if (count > 1 && confirm(t('inspector.delPageConfirm', { count }))) {
        stateManager.deletePage(count - 1);
        eventBus.emit('ui:notification', { message: t('inspector.pageDeletedToast', { count }), type: 'info' });
      }
    });

    this.element.querySelector('#btn-open-avatar-settings')?.addEventListener('click', () => {
      eventBus.emit('ui:modal-open', { modalId: 'avatar-upload' });
    });

    // Column Split Slider listener
    const colSplitSlider = this.element.querySelector('#doc-prop-col-split') as HTMLInputElement;
    const colSplitVal = this.element.querySelector('#col-split-val-badge') as HTMLElement;
    colSplitSlider?.addEventListener('input', () => {
      const val = parseInt(colSplitSlider.value, 10);
      if (colSplitVal) colSplitVal.textContent = `${val}% | ${100 - val}%`;
      document.querySelectorAll<HTMLElement>('.cv-content-grid').forEach((grid) => {
        grid.style.setProperty('--grid-left-width', `${val}%`);
        grid.style.gridTemplateColumns = `${val}% calc(${100 - val}%)`;
      });
      document.querySelectorAll<HTMLElement>('.cv-col-resizer').forEach((resizer) => {
        resizer.style.left = `${val}%`;
      });
      document.querySelectorAll<HTMLElement>('.col-resizer-tooltip').forEach((tt) => {
        tt.textContent = `${val}% | ${100 - val}%`;
      });
      document.documentElement.style.setProperty('--grid-left-width', `${val}%`);
    });
    colSplitSlider?.addEventListener('change', () => {
      const val = parseInt(colSplitSlider.value, 10);
      stateManager.setColumnSplit(val);
    });

    // Document Typography listeners
    const fontHeadings = this.element.querySelector('#doc-prop-font-headings') as HTMLSelectElement;
    fontHeadings?.addEventListener('change', () => {
      themeManager.setFontHeadings(fontHeadings.value);
    });

    const fontBody = this.element.querySelector('#doc-prop-font-body') as HTMLSelectElement;
    fontBody?.addEventListener('change', () => {
      themeManager.setFontBody(fontBody.value);
    });

    const docSysFontInput = this.element.querySelector('#doc-sys-font-input') as HTMLInputElement;
    this.element.querySelector('#btn-doc-refresh-fonts')?.addEventListener('click', async () => {
      const fonts = await themeManager.refreshSystemFonts();
      eventBus.emit('ui:notification', {
        message: t('font.systemFontsRefreshed', { count: fonts.length }),
        type: 'info',
      });
    });

    this.element.querySelector('#btn-doc-apply-heading-font')?.addEventListener('click', () => {
      const raw = docSysFontInput?.value.trim();
      if (!raw) return;
      themeManager.setFontHeadings(formatSystemFontCss(raw));
    });

    this.element.querySelector('#btn-doc-apply-body-font')?.addEventListener('click', () => {
      const raw = docSysFontInput?.value.trim();
      if (!raw) return;
      themeManager.setFontBody(formatSystemFontCss(raw));
    });

    const baseFontSize = this.element.querySelector('#doc-prop-base-font-size') as HTMLInputElement;
    baseFontSize?.addEventListener('change', () => {
      const size = parseInt(baseFontSize.value, 10);
      if (!isNaN(size) && size > 0) themeManager.setBaseFontSize(size);
    });

    const docLineHeight = this.element.querySelector('#doc-prop-line-height') as HTMLInputElement;
    docLineHeight?.addEventListener('change', () => {
      const lh = parseFloat(docLineHeight.value);
      if (!isNaN(lh) && lh > 0) {
        const theme = stateManager.getProject().theme;
        theme.spacingLineHeight = lh;
        stateManager.setTheme(theme);
        themeManager.applyTheme(theme);
      }
    });

    // Color controls with live sync
    this.attachColorControl('doc-color-heading', (hex) => themeManager.setHeadingColor(hex));
    this.attachColorControl('doc-color-subheading', (hex) => themeManager.setSubheadingColor(hex));
    this.attachColorControl('doc-color-bold', (hex) => themeManager.setBoldTextColor(hex));
    this.attachColorControl('doc-color-body', (hex) => themeManager.setBodyTextColor(hex));
    this.attachColorControl('doc-color-light', (hex) => themeManager.setTextLightColor(hex));
    this.attachColorControl('doc-color-primary', (hex) => themeManager.setPrimaryAccentColor(hex));
    this.attachColorControl('doc-color-bg', (hex) => themeManager.setPaperBgColor(hex));

    // Preset cards click listener
    this.element.querySelectorAll('.preset-color-card').forEach((card) => {
      card.addEventListener('click', () => {
        const pid = card.getAttribute('data-preset-id');
        if (pid) {
          themeManager.setPresetTheme(pid);
          const currentTheme = stateManager.getProject().theme;
          this.syncDocumentOverviewValues(currentTheme);
        }
      });
    });

    this.element.querySelector('#btn-inspector-new-project')?.addEventListener('click', () => {
      eventBus.emit('ui:modal-open', { modalId: 'new-project' });
    });
  }

  private getDisplayModesForBlockType(type: BlockType): Array<{ id: SectionDisplayMode; name: string }> {
    switch (type) {
      case 'skills':
        return [
          { id: 'detailed-list', name: t('display.skills.detailed-list') },
          { id: 'progress-bars', name: t('display.skills.progress-bars') },
          { id: 'tags', name: t('display.skills.tags') },
          { id: 'cards', name: t('display.skills.cards') },
          { id: 'two-column', name: t('display.skills.two-column') },
          { id: 'stars', name: t('display.skills.stars') },
          { id: 'dots', name: t('display.skills.dots') },
          { id: 'list', name: t('display.skills.list') },
          { id: 'key-value', name: t('display.skills.key-value') },
          { id: 'timeline', name: t('display.skills.timeline') },
        ];
      case 'experience':
        return [
          { id: 'timeline', name: t('display.experience.timeline') },
          { id: 'cards', name: t('display.experience.cards') },
          { id: 'compact-list', name: t('display.experience.compact-list') },
          { id: 'two-column', name: t('display.experience.two-column') },
          { id: 'minimal', name: t('display.experience.minimal') },
        ];
      case 'education':
        return [
          { id: 'timeline', name: t('display.education.timeline') },
          { id: 'cards', name: t('display.education.cards') },
          { id: 'compact-list', name: t('display.education.compact-list') },
          { id: 'two-column', name: t('display.education.two-column') },
          { id: 'minimal', name: t('display.education.minimal') },
        ];
      case 'contact':
        return [
          { id: 'list', name: t('display.contact.list') },
          { id: 'grid-2', name: t('display.contact.grid-2') },
          { id: 'grid-3', name: t('display.contact.grid-3') },
          { id: 'inline-badges', name: t('display.contact.inline-badges') },
          { id: 'minimal', name: t('display.contact.minimal') },
        ];
      case 'projects':
        return [
          { id: 'cards', name: t('display.projects.cards') },
          { id: 'detailed-list', name: t('display.projects.detailed-list') },
          { id: 'two-column', name: t('display.projects.two-column') },
          { id: 'timeline', name: t('display.projects.timeline') },
        ];
      case 'certifications':
        return [
          { id: 'list', name: t('display.certifications.list') },
          { id: 'cards', name: t('display.certifications.cards') },
          { id: 'grid-2', name: t('display.certifications.grid-2') },
          { id: 'timeline', name: t('display.certifications.timeline') },
        ];
      case 'languages':
        return [
          { id: 'key-value', name: t('display.languages.key-value') },
          { id: 'progress-bars', name: t('display.languages.progress-bars') },
          { id: 'dots', name: t('display.languages.dots') },
          { id: 'tags', name: t('display.languages.tags') },
        ];
      case 'awards':
        return [
          { id: 'list', name: t('display.awards.list') },
          { id: 'cards', name: t('display.awards.cards') },
          { id: 'grid-2', name: t('display.awards.grid-2') },
          { id: 'timeline', name: t('display.awards.timeline') },
        ];
      case 'header':
        return [
          { id: 'classic-left', name: t('display.header.classic-left') },
          { id: 'centered', name: t('display.header.centered') },
          { id: 'modern-banner', name: t('display.header.modern-banner') },
          { id: 'no-avatar', name: t('display.header.no-avatar') },
          { id: 'compact-inline', name: t('display.header.compact-inline') },
        ];
      case 'summary':
        return [
          { id: 'callout-box', name: t('display.summary.callout-box') },
          { id: 'paragraph', name: t('display.summary.paragraph') },
          { id: 'minimal', name: t('display.summary.minimal') },
        ];
      case 'publications':
        return [
          { id: 'list', name: t('display.publications.list') },
          { id: 'cards', name: t('display.publications.cards') },
          { id: 'detailed-list', name: t('display.publications.detailed-list') },
        ];
      case 'references':
        return [
          { id: 'cards', name: t('display.references.cards') },
          { id: 'grid-2', name: t('display.references.grid-2') },
          { id: 'list', name: t('display.references.list') },
        ];
      case 'interests':
        return [
          { id: 'tags', name: t('display.interests.tags') },
          { id: 'cards', name: t('display.interests.cards') },
          { id: 'list', name: t('display.interests.list') },
        ];
      case 'volunteering':
        return [
          { id: 'timeline', name: t('display.volunteering.timeline') },
          { id: 'cards', name: t('display.volunteering.cards') },
          { id: 'list', name: t('display.volunteering.list') },
        ];
      case 'list':
        return [
          { id: 'list', name: t('display.list.list') },
          { id: 'compact-list', name: t('display.list.compact-list') },
          { id: 'grid-2', name: t('display.list.grid-2') },
          { id: 'tags', name: t('display.list.tags') },
        ];
      case 'checklist':
        return [
          { id: 'checklist', name: t('display.checklist.checklist') },
          { id: 'cards', name: t('display.checklist.cards') },
          { id: 'grid-2', name: t('display.checklist.grid-2') },
        ];
      case 'numbered-list':
        return [
          { id: 'numbered', name: t('display.numbered-list.numbered') },
          { id: 'steps', name: t('display.numbered-list.steps') },
          { id: 'timeline', name: t('display.numbered-list.timeline') },
        ];
      case 'hierarchy':
        return [
          { id: 'tree', name: t('display.hierarchy.tree') },
          { id: 'levels', name: t('display.hierarchy.levels') },
          { id: 'cards', name: t('display.hierarchy.cards') },
        ];
      case 'table':
        return [
          { id: 'striped', name: t('display.table.striped') },
          { id: 'cards', name: t('display.table.cards') },
          { id: 'minimal', name: t('display.table.minimal') },
        ];
      case 'quote':
        return [
          { id: 'callout-box', name: t('display.quote.callout-box') },
          { id: 'cards', name: t('display.quote.cards') },
          { id: 'minimal', name: t('display.quote.minimal') },
        ];
      default:
        return [
          { id: 'list', name: t('display.default') },
        ];
    }
  }

  private renderBlockProperties(block: BlockNode): void {
    const isFreeform = stateManager.getProject().layoutMode === 'freeform';
    const content = stateManager.getContent();
    const displayModes = this.getDisplayModesForBlockType(block.type);

    this.contentContainer.innerHTML = `
      <div class="inspector-header">
        <div style="display: flex; align-items: center; gap: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
          <i class="fa-solid ${block.icon || 'fa-cube'}" style="color: var(--primary-accent);"></i>
          <h3 style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${block.title}</h3>
        </div>
        <div class="inspector-header-actions" style="display: flex; align-items: center; gap: 6px;">
          <button id="btn-close-inspector" class="btn-close-sm" title="${t('inspector.deselectTooltip')}">&times;</button>
          <button id="btn-collapse-inspector" class="btn-panel-header-action" title="${t('inspector.collapseTooltip')}">
            <i class="fa-solid fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <div class="inspector-body">
        <!-- 1. Block Settings -->
        <div class="inspector-section">
          <h4><i class="fa-solid fa-sliders"></i> ${t('inspector.blockSettingsTitle')}</h4>
          <div class="form-group-sm">
            <label>${t('inspector.blockDisplayTitle')}</label>
            <input type="text" id="prop-block-title" class="prop-input" value="${block.title}" />
          </div>

          <div class="form-group-sm" style="margin-top: 8px;">
            <label>${t('inspector.blockIconLabel')}</label>
            <div style="display: flex; gap: 6px; align-items: center;">
              <span id="preview-block-icon" style="width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; background: #F1F5F9; border-radius: 4px; border: 1px solid #CBD5E1; color: var(--primary-accent); flex-shrink: 0; font-size: 13px;">
                <i class="fa-solid ${block.icon || 'fa-cube'}"></i>
              </span>
              <select id="prop-block-icon" class="prop-select" style="flex: 1;">
                <option value="fa-paragraph" ${block.icon === 'fa-paragraph' ? 'selected' : ''}>${t('icon.paragraph')}</option>
                <option value="fa-file-lines" ${block.icon === 'fa-file-lines' ? 'selected' : ''}>${t('icon.fileLines')}</option>
                <option value="fa-star" ${block.icon === 'fa-star' ? 'selected' : ''}>${t('icon.star')}</option>
                <option value="fa-bolt" ${block.icon === 'fa-bolt' ? 'selected' : ''}>${t('icon.bolt')}</option>
                <option value="fa-bullseye" ${block.icon === 'fa-bullseye' ? 'selected' : ''}>${t('icon.bullseye')}</option>
                <option value="fa-lightbulb" ${block.icon === 'fa-lightbulb' ? 'selected' : ''}>${t('icon.lightbulb')}</option>
                <option value="fa-award" ${block.icon === 'fa-award' ? 'selected' : ''}>${t('icon.award')}</option>
                <option value="fa-briefcase" ${block.icon === 'fa-briefcase' ? 'selected' : ''}>${t('icon.briefcase')}</option>
                <option value="fa-graduation-cap" ${block.icon === 'fa-graduation-cap' ? 'selected' : ''}>${t('icon.graduationCap')}</option>
                <option value="fa-microscope" ${block.icon === 'fa-microscope' ? 'selected' : ''}>${t('icon.microscope')}</option>
                <option value="fa-code" ${block.icon === 'fa-code' ? 'selected' : ''}>${t('icon.code')}</option>
                <option value="fa-pen-nib" ${block.icon === 'fa-pen-nib' ? 'selected' : ''}>${t('icon.penNib')}</option>
                <option value="fa-list-ul" ${block.icon === 'fa-list-ul' ? 'selected' : ''}>${t('icon.listUl')}</option>
                <option value="fa-list-check" ${block.icon === 'fa-list-check' ? 'selected' : ''}>${t('icon.listCheck')}</option>
                <option value="fa-list-ol" ${block.icon === 'fa-list-ol' ? 'selected' : ''}>${t('icon.listOl')}</option>
                <option value="fa-sitemap" ${block.icon === 'fa-sitemap' ? 'selected' : ''}>${t('icon.sitemap')}</option>
                <option value="fa-table" ${block.icon === 'fa-table' ? 'selected' : ''}>${t('icon.table')}</option>
                <option value="fa-quote-left" ${block.icon === 'fa-quote-left' ? 'selected' : ''}>${t('icon.quoteLeft')}</option>
                <option value="fa-folder-open" ${block.icon === 'fa-folder-open' ? 'selected' : ''}>${t('icon.folderOpen')}</option>
                <option value="fa-hand-holding-heart" ${block.icon === 'fa-hand-holding-heart' ? 'selected' : ''}>${t('icon.handHoldingHeart')}</option>
                <option value="fa-heart" ${block.icon === 'fa-heart' ? 'selected' : ''}>${t('icon.heart')}</option>
                <option value="fa-gem" ${block.icon === 'fa-gem' ? 'selected' : ''}>${t('icon.gem')}</option>
                <option value="fa-compass" ${block.icon === 'fa-compass' ? 'selected' : ''}>${t('icon.compass')}</option>
                <option value="fa-user-tie" ${block.icon === 'fa-user-tie' ? 'selected' : ''}>${t('icon.userTie')}</option>
                <option value="fa-cube" ${block.icon === 'fa-cube' ? 'selected' : ''}>${t('icon.cube')}</option>
              </select>
            </div>
          </div>

          <div class="form-group-sm" style="margin-top: 8px;">
            <label>${t('inspector.blockColumnLabel')}</label>
            <select id="prop-block-col" class="prop-select">
              <option value="left" ${block.column === 'left' ? 'selected' : ''}>${t('inspector.colOptionLeft')}</option>
              <option value="right" ${block.column === 'right' ? 'selected' : ''}>${t('inspector.colOptionRight')}</option>
              <option value="full" ${block.column === 'full' ? 'selected' : ''}>${t('inspector.colOptionFull')}</option>
            </select>
          </div>

          <div class="form-group-sm" style="margin-top: 8px;">
            <label>${t('inspector.blockDisplayModeLabel', { count: displayModes.length })}</label>
            <select id="prop-block-display" class="prop-select">
              ${displayModes
                .map(
                  (m) =>
                    `<option value="${m.id}" ${block.displayMode === m.id ? 'selected' : ''}>${m.name}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>

        <!-- 2. Detailed Items Manager (Add/Edit/Delete/Sliders) -->
        <div class="inspector-section inspector-items-section">
          ${this.renderItemsManager(block, content)}
        </div>

        <!-- 3. Freeform Geometry (If Freeform) -->
        ${
          isFreeform
            ? `
          <div class="inspector-section">
            <h4><i class="fa-solid fa-ruler-combined"></i> ${t('inspector.geometryTitle')}</h4>
            <div class="prop-grid-2">
              <div class="form-group-sm">
                <label>${t('inspector.posX')}</label>
                <input type="number" id="prop-pos-x" class="prop-input" value="${block.x}" />
              </div>
              <div class="form-group-sm">
                <label>${t('inspector.posY')}</label>
                <input type="number" id="prop-pos-y" class="prop-input" value="${block.y}" />
              </div>
              <div class="form-group-sm">
                <label>${t('inspector.widthLabel')}</label>
                <input type="number" id="prop-width" class="prop-input" value="${block.width}" />
              </div>
              <div class="form-group-sm">
                <label>${t('inspector.zIndexLabel')}</label>
                <input type="number" id="prop-zindex" class="prop-input" value="${block.zIndex || 1}" />
              </div>
            </div>
          </div>
        `
            : ''
        }

        <!-- 4. Appearance & Styling -->
        <div class="inspector-section">
          <h4><i class="fa-solid fa-paintbrush"></i> ${t('inspector.blockStyleTitle')}</h4>

          <div class="form-group-sm">
            <label>${t('inspector.blockFontLabel')}</label>
            <select id="prop-block-font" class="prop-select">
              ${fontSystem.renderFontSelectOptionsHtml(block.style?.fontFamily || '', {
                includeInheritDefault: true,
                inheritLabel: t('inspector.blockFontDefault'),
              })}
            </select>
            <div class="font-system-picker" style="margin-top: 6px;">
              <div class="font-system-input-row">
                <input
                  type="text"
                  id="block-sys-font-input"
                  class="font-system-input"
                  list="block-sys-fonts-datalist"
                  placeholder="${t('font.searchSystemPlaceholder')}"
                />
                <button id="btn-block-apply-sys-font" class="btn-font-apply-xs" style="flex: 0 0 auto;">${t('font.applyToBlockBtn')}</button>
              </div>
              <datalist id="block-sys-fonts-datalist">
                ${fontSystem.renderSystemFontDatalistOptions()}
              </datalist>
            </div>
          </div>

          <div class="prop-grid-2" style="margin-top: 8px;">
            <div class="form-group-sm">
              <label>${t('inspector.blockFontSizeLabel')}</label>
              <input type="number" id="prop-block-font-size" class="prop-input" value="${block.style?.fontSize || ''}" placeholder="${t('inspector.defaultPlaceholder')}" min="8" max="48" />
            </div>
            <div class="form-group-sm">
              <label>${t('inspector.blockAlignLabel')}</label>
              <select id="prop-block-align" class="prop-select">
                <option value="" ${!block.style?.textAlign ? 'selected' : ''}>${t('inspector.alignDefault')}</option>
                <option value="left" ${block.style?.textAlign === 'left' ? 'selected' : ''}>${t('inspector.alignLeft')}</option>
                <option value="center" ${block.style?.textAlign === 'center' ? 'selected' : ''}>${t('inspector.alignCenter')}</option>
                <option value="right" ${block.style?.textAlign === 'right' ? 'selected' : ''}>${t('inspector.alignRight')}</option>
                <option value="justify" ${block.style?.textAlign === 'justify' ? 'selected' : ''}>${t('inspector.alignJustify')}</option>
              </select>
            </div>
          </div>

          <div class="color-controls-stack" style="margin-top: 10px; display: flex; flex-direction: column; gap: 8px;">
            ${this.renderColorControl({
              id: 'prop-block-heading-color',
              label: t('inspector.blockHeadingColor'),
              value: block.style?.headingColor || stateManager.getProject().theme.headingColor || stateManager.getProject().theme.primaryColor || '#B07060',
              allowReset: true,
              resetTooltip: t('inspector.blockHeadingReset'),
              hint: t('inspector.blockHeadingHint'),
            })}

            ${this.renderColorControl({
              id: 'prop-block-text-color',
              label: t('inspector.blockTextColor'),
              value: block.style?.color || stateManager.getProject().theme.textColor || '#2D2725',
              allowReset: true,
              resetTooltip: t('inspector.blockTextReset'),
              hint: t('inspector.blockTextHint'),
            })}

            ${this.renderColorControl({
              id: 'prop-block-bg-color',
              label: t('inspector.blockBgColor'),
              value: block.style?.backgroundColor && block.style.backgroundColor !== 'transparent' ? block.style.backgroundColor : '#FFFFFF',
              allowReset: true,
              resetTooltip: t('inspector.blockBgReset'),
              hint: t('inspector.blockBgHint'),
            })}
          </div>

          <div class="prop-grid-2" style="margin-top: 10px;">
            <div class="form-group-sm">
              <label>${t('inspector.paddingLabel')}</label>
              <input type="number" id="prop-padding" class="prop-input" value="${block.style?.padding || 0}" min="0" max="40" />
            </div>
            <div class="form-group-sm">
              <label>${t('inspector.radiusLabel')}</label>
              <input type="number" id="prop-radius" class="prop-input" value="${block.style?.borderRadius || 0}" min="0" max="40" />
            </div>
          </div>
        </div>
      </div>
    `;

    this.setupBlockListeners(block);
  }

  /**
   * Generates interactive management controls for the items inside the selected block.
   */
  private renderItemsManager(block: BlockNode, content: any): string {
    switch (block.type) {
      case 'experience':
        return this.renderExperienceManager(content.experiences || []);
      case 'education':
        return this.renderEducationManager(content.educations || []);
      case 'contact':
        return this.renderContactManager(content.contacts || []);
      case 'skills':
        return this.renderSkillsManager(content.skills || []);
      case 'certifications':
        return this.renderCertificationsManager(content.certifications || []);
      case 'languages':
        return this.renderLanguagesManager(content.languages || []);
      case 'awards':
        return this.renderAwardsManager(content.awards || []);
      case 'projects':
        return this.renderProjectsManager(content.projects || []);
      case 'publications':
        return this.renderPublicationsManager(content.publications || []);
      case 'references':
        return this.renderReferencesManager(content.references || []);
      case 'interests':
        return this.renderInterestsManager(content.interests || []);
      case 'volunteering':
        return this.renderVolunteeringManager(content.volunteering || []);
      case 'summary':
        return this.renderSummaryManager(content.personal);
      case 'header':
        return this.renderHeaderManager(content.personal);
      case 'text':
        return this.renderCustomTextManager(block);
      case 'list':
        return this.renderSimpleListManager(content.listItems || []);
      case 'checklist':
        return this.renderChecklistManager(content.checklistItems || []);
      case 'numbered-list':
        return this.renderNumberedListManager(content.numberedListItems || []);
      case 'hierarchy':
        return this.renderHierarchyManager(content.hierarchyItems || []);
      case 'table':
        return this.renderTableManager(content.tableRows || []);
      case 'quote':
        return this.renderQuoteManager(content.quotes || []);
      default:
        return `<p class="inspector-hint-text">${t('inspector.inlineEditHint')}</p>`;
    }
  }

  // --- Sub-renderers for specific content item managers ---

  private renderExperienceManager(items: ExperienceItem[]): string {
    return `
      <h4><i class="fa-solid fa-briefcase"></i> ${t('mgr.expTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (job, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-briefcase"></i> ${job.role || t('mgr.expDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-exp" data-index="${idx}" title="${t('canvas.delExpTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.expRoleLabel')}</label>
                <input type="text" class="prop-input exp-field-role" data-index="${idx}" value="${job.role}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.expCompanyLabel')}</label>
                <input type="text" class="prop-input exp-field-company" data-index="${idx}" value="${job.company}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.expStartLabel')}</label>
                  <input type="text" class="prop-input exp-field-start" data-index="${idx}" value="${job.startDate}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.expEndLabel')}</label>
                  <input type="text" class="prop-input exp-field-end" data-index="${idx}" value="${job.endDate}" />
                </div>
              </div>
              <div class="form-group-sm" style="margin-top: 8px;">
                <label>${t('mgr.expBulletsLabel')}</label>
                <div class="bullets-list" data-index="${idx}">
                  ${job.achievements
                    .map(
                      (ach, achIdx) => `
                    <div class="bullet-row">
                      <input type="text" class="prop-input exp-bullet-input" data-job-index="${idx}" data-bullet-index="${achIdx}" value="${ach}" />
                      <button class="btn-del-bullet" data-job-index="${idx}" data-bullet-index="${achIdx}" title="${t('mgr.expDelBulletTooltip')}">&times;</button>
                    </div>
                  `
                    )
                    .join('')}
                </div>
                <button class="btn-text-sm btn-add-bullet" data-job-index="${idx}" style="margin-top: 4px;">
                  <i class="fa-solid fa-plus"></i> ${t('mgr.expAddBulletBtn')}
                </button>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-experience-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.expAddBtn')}
      </button>
    `;
  }

  private renderEducationManager(items: EducationItem[]): string {
    return `
      <h4><i class="fa-solid fa-graduation-cap"></i> ${t('mgr.eduTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (edu, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-graduation-cap"></i> ${edu.degree || t('mgr.eduDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-edu" data-index="${idx}" title="${t('canvas.delEduTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.eduDegreeLabel')}</label>
                <input type="text" class="prop-input edu-field-degree" data-index="${idx}" value="${edu.degree}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.eduSchoolLabel')}</label>
                <input type="text" class="prop-input edu-field-school" data-index="${idx}" value="${edu.school}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.eduStartLabel')}</label>
                  <input type="text" class="prop-input edu-field-start" data-index="${idx}" value="${edu.startDate}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.eduEndLabel')}</label>
                  <input type="text" class="prop-input edu-field-end" data-index="${idx}" value="${edu.endDate}" />
                </div>
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.eduDetailsLabel')}</label>
                <textarea class="prop-input edu-field-details" data-index="${idx}" rows="2">${edu.details || ''}</textarea>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-education-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.eduAddBtn')}
      </button>
    `;
  }

  private renderContactManager(items: ContactItem[]): string {
    const contactIcons = [
      { id: 'fa-envelope', label: t('contactIcon.email') },
      { id: 'fa-phone', label: t('contactIcon.phone') },
      { id: 'fa-location-dot', label: t('contactIcon.location') },
      { id: 'fa-calendar', label: t('contactIcon.calendar') },
      { id: 'fa-linkedin', label: t('contactIcon.linkedin') },
      { id: 'fa-github', label: t('contactIcon.github') },
      { id: 'fa-globe', label: t('contactIcon.globe') },
      { id: 'fa-facebook', label: t('contactIcon.facebook') },
      { id: 'fa-twitter', label: t('contactIcon.twitter') },
      { id: 'fa-telegram', label: t('contactIcon.telegram') },
      { id: 'fa-link', label: t('contactIcon.link') },
      { id: 'fa-id-card', label: t('contactIcon.idCard') },
      { id: 'fa-user', label: t('contactIcon.user') },
    ];

    return `
      <h4><i class="fa-solid fa-address-book"></i> ${t('mgr.contactTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (c, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid ${c.icon}"></i> ${c.label || t('mgr.contactDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-contact" data-index="${idx}" title="${t('canvas.delContactTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.contactIconLabel')}</label>
                <select class="prop-select contact-field-icon" data-index="${idx}">
                  ${contactIcons
                    .map(
                      (ic) =>
                        `<option value="${ic.id}" ${c.icon === ic.id ? 'selected' : ''}>${ic.label}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.contactLabelField')}</label>
                <input type="text" class="prop-input contact-field-label" data-index="${idx}" value="${c.label}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.contactValueField')}</label>
                <input type="text" class="prop-input contact-field-value" data-index="${idx}" value="${c.value}" />
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-contact-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.contactAddBtn')}
      </button>
    `;
  }

  private renderSkillsManager(items: SkillItem[]): string {
    // Current global skill unit setting
    const currentUnit = (items[0] && items[0].unit) || '%';

    return `
      <h4><i class="fa-solid fa-microscope"></i> ${t('mgr.skillsTitle', { count: items.length })}</h4>
      
      <!-- Unit & Measurement Setting -->
      <div class="skill-unit-setting-box">
        <label><strong><i class="fa-solid fa-ruler"></i> ${t('mgr.skillsUnitLabel')}</strong></label>
        <select id="skills-unit-selector" class="prop-select" style="margin-top: 4px;">
          <option value="%" ${currentUnit === '%' ? 'selected' : ''}>${t('mgr.skillsUnitPercent')}</option>
          <option value="/10" ${currentUnit === '/10' ? 'selected' : ''}>${t('mgr.skillsUnit10')}</option>
          <option value="/100" ${currentUnit === '/100' ? 'selected' : ''}>${t('mgr.skillsUnit100')}</option>
          <option value="stars" ${currentUnit === 'stars' ? 'selected' : ''}>${t('mgr.skillsUnitStars')}</option>
          <option value="text" ${currentUnit === 'text' ? 'selected' : ''}>${t('mgr.skillsUnitText')}</option>
        </select>
      </div>

      <div class="inspector-items-list" style="margin-top: 10px;">
        ${items
          .map((s, idx) => {
            const level = s.level ?? 80;
            const displayVal = this.formatSkillLevel(level, currentUnit);

            return `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-sliders"></i> ${s.name || t('mgr.skillsDefaultCard')}</span>
              <span class="item-card-level-badge badge-idx-${idx}">${displayVal}</span>
              <button class="btn-item-delete" data-action="delete-skill" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.skillsNameLabel')}</label>
                <input type="text" class="prop-input skill-field-name" data-index="${idx}" value="${s.name}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.skillsCategoryLabel')}</label>
                <input type="text" class="prop-input skill-field-category" data-index="${idx}" value="${s.category || t('mgr.skillsDefaultCat')}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.skillsDescLabel')}</label>
                <textarea class="prop-input skill-field-desc" data-index="${idx}" rows="2" placeholder="${t('mgr.skillsDescPlaceholder')}">${s.description || ''}</textarea>
              </div>

              <!-- Interactive Progress Slider -->
              <div class="form-group-sm" style="margin-top: 8px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <label>${t('mgr.skillsProgressLabel')}</label>
                  <strong class="slider-val-preview val-idx-${idx}" style="color: var(--primary-accent); font-family: monospace;">${displayVal}</strong>
                </div>
                <input type="range" class="prop-input skill-slider-range" data-index="${idx}" min="0" max="100" value="${level}" style="cursor: pointer;" />
              </div>
            </div>
          </div>
        `;
          })
          .join('')}
      </div>
      <button id="btn-add-skill-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.skillsAddBtn')}
      </button>
    `;
  }

  private renderCertificationsManager(items: CertificationItem[]): string {
    return `
      <h4><i class="fa-solid fa-certificate"></i> ${t('mgr.certTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (c, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-certificate"></i> ${c.name || t('mgr.certDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-cert" data-index="${idx}" title="${t('canvas.delCertTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.certNameLabel')}</label>
                <input type="text" class="prop-input cert-field-name" data-index="${idx}" value="${c.name}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.certIssuerLabel')}</label>
                  <input type="text" class="prop-input cert-field-issuer" data-index="${idx}" value="${c.issuer}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.certDateLabel')}</label>
                  <input type="text" class="prop-input cert-field-date" data-index="${idx}" value="${c.date}" />
                </div>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-cert-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.certAddBtn')}
      </button>
    `;
  }

  private renderLanguagesManager(items: LanguageItem[]): string {
    return `
      <h4><i class="fa-solid fa-language"></i> ${t('mgr.langTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (l, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-language"></i> ${l.language || t('mgr.langDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-lang" data-index="${idx}" title="${t('canvas.delLangTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.langNameLabel')}</label>
                <input type="text" class="prop-input lang-field-name" data-index="${idx}" value="${l.language}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.langProfLabel')}</label>
                <input type="text" class="prop-input lang-field-prof" data-index="${idx}" value="${l.proficiency}" />
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-lang-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.langAddBtn')}
      </button>
    `;
  }

  private renderAwardsManager(items: AwardItem[]): string {
    return `
      <h4><i class="fa-solid fa-award"></i> ${t('mgr.awardTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (a, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-award"></i> ${a.title || t('mgr.awardDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-award" data-index="${idx}" title="${t('canvas.delAwardTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.awardNameLabel')}</label>
                <input type="text" class="prop-input award-field-title" data-index="${idx}" value="${a.title}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.awardOrgLabel')}</label>
                  <input type="text" class="prop-input award-field-org" data-index="${idx}" value="${a.organization}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.awardDateLabel')}</label>
                  <input type="text" class="prop-input award-field-date" data-index="${idx}" value="${a.date}" />
                </div>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-award-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.awardAddBtn')}
      </button>
    `;
  }

  private renderProjectsManager(items: ProjectItem[]): string {
    return `
      <h4><i class="fa-solid fa-folder-open"></i> ${t('mgr.projTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (p, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-folder-open"></i> ${p.name || t('mgr.projDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-project" data-index="${idx}" title="${t('canvas.delProjectTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.projNameLabel')}</label>
                <input type="text" class="prop-input proj-field-name" data-index="${idx}" value="${p.name}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.projRoleLabel')}</label>
                  <input type="text" class="prop-input proj-field-role" data-index="${idx}" value="${p.role}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.projDateLabel')}</label>
                  <input type="text" class="prop-input proj-field-date" data-index="${idx}" value="${p.date}" />
                </div>
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.projDescLabel')}</label>
                <textarea class="prop-input proj-field-desc" data-index="${idx}" rows="2">${p.description}</textarea>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-project-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.projAddBtn')}
      </button>
    `;
  }

  private renderHeaderManager(personal: any): string {
    return `
      <h4><i class="fa-solid fa-user"></i> ${t('mgr.headerTitle')}</h4>
      <div class="form-group-sm">
        <label>${t('mgr.headerFullName')}</label>
        <input type="text" id="personal-field-name" class="prop-input" value="${personal.fullName}" />
      </div>
      <div class="form-group-sm" style="margin-top: 6px;">
        <label>${t('mgr.headerJobTitle')}</label>
        <input type="text" id="personal-field-title" class="prop-input" value="${personal.jobTitle}" />
      </div>
      <div class="form-group-sm" style="margin-top: 6px;">
        <label>${t('mgr.headerSummary')}</label>
        <textarea id="personal-field-summary" class="prop-input" rows="4">${personal.summary}</textarea>
      </div>
      <button id="btn-open-avatar-from-header" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-camera"></i> ${t('mgr.headerAvatarBtn')}
      </button>
    `;
  }

  private renderSummaryManager(personal: any): string {
    return `
      <h4><i class="fa-solid fa-quote-left"></i> ${t('mgr.summaryTitle')}</h4>
      <div class="form-group-sm">
        <label>${t('mgr.summaryLabel')}</label>
        <textarea id="summary-field-text" class="prop-input" rows="6">${personal.summary}</textarea>
      </div>
      <p class="inspector-hint-text" style="margin-top: 8px;">${t('mgr.summaryHint')}</p>
    `;
  }

  private renderPublicationsManager(items: PublicationItem[]): string {
    return `
      <h4><i class="fa-solid fa-book-bookmark"></i> ${t('mgr.pubTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (pub, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-file-lines"></i> ${pub.title || t('mgr.pubDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-pub" data-index="${idx}" title="${t('canvas.delPubTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.pubNameLabel')}</label>
                <input type="text" class="prop-input pub-field-title" data-index="${idx}" value="${pub.title}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.pubPublisherLabel')}</label>
                  <input type="text" class="prop-input pub-field-publisher" data-index="${idx}" value="${pub.publisher}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.pubDateLabel')}</label>
                  <input type="text" class="prop-input pub-field-date" data-index="${idx}" value="${pub.date}" />
                </div>
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.pubDescLabel')}</label>
                <textarea class="prop-input pub-field-desc" data-index="${idx}" rows="2">${pub.description || ''}</textarea>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-pub-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.pubAddBtn')}
      </button>
    `;
  }

  private renderReferencesManager(items: ReferenceItem[]): string {
    return `
      <h4><i class="fa-solid fa-user-check"></i> ${t('mgr.refTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (ref, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-user"></i> ${ref.name || t('mgr.refDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-ref" data-index="${idx}" title="${t('canvas.delRefTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.refNameLabel')}</label>
                <input type="text" class="prop-input ref-field-name" data-index="${idx}" value="${ref.name}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.refRoleLabel')}</label>
                  <input type="text" class="prop-input ref-field-role" data-index="${idx}" value="${ref.role}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.refOrgLabel')}</label>
                  <input type="text" class="prop-input ref-field-org" data-index="${idx}" value="${ref.organization}" />
                </div>
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.refEmailLabel')}</label>
                  <input type="text" class="prop-input ref-field-email" data-index="${idx}" value="${ref.email || ''}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.refPhoneLabel')}</label>
                  <input type="text" class="prop-input ref-field-phone" data-index="${idx}" value="${ref.phone || ''}" />
                </div>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-ref-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.refAddBtn')}
      </button>
    `;
  }

  private renderInterestsManager(items: InterestItem[]): string {
    return `
      <h4><i class="fa-solid fa-heart"></i> ${t('mgr.intTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (int, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid ${int.icon || 'fa-heart'}"></i> ${int.name || t('mgr.intDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-int" data-index="${idx}" title="${t('canvas.delItemTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.intNameLabel')}</label>
                <input type="text" class="prop-input int-field-name" data-index="${idx}" value="${int.name}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.intDescLabel')}</label>
                <input type="text" class="prop-input int-field-desc" data-index="${idx}" value="${int.description || ''}" />
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-int-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.intAddBtn')}
      </button>
    `;
  }

  private renderVolunteeringManager(items: VolunteerItem[]): string {
    return `
      <h4><i class="fa-solid fa-hand-holding-heart"></i> ${t('mgr.volTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (vol, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-handshake-angle"></i> ${vol.role || t('mgr.volDefaultCard')}</span>
              <button class="btn-item-delete" data-action="delete-vol" data-index="${idx}" title="${t('canvas.delVolTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.volRoleLabel')}</label>
                <input type="text" class="prop-input vol-field-role" data-index="${idx}" value="${vol.role}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.volOrgLabel')}</label>
                <input type="text" class="prop-input vol-field-org" data-index="${idx}" value="${vol.organization}" />
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.volStartLabel')}</label>
                  <input type="text" class="prop-input vol-field-start" data-index="${idx}" value="${vol.startDate}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.volEndLabel')}</label>
                  <input type="text" class="prop-input vol-field-end" data-index="${idx}" value="${vol.endDate}" />
                </div>
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.volDescLabel')}</label>
                <textarea class="prop-input vol-field-desc" data-index="${idx}" rows="2">${vol.description || ''}</textarea>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-vol-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.volAddBtn')}
      </button>
    `;
  }

  private renderSimpleListManager(items: SimpleListItem[]): string {
    return `
      <h4><i class="fa-solid fa-list-ul"></i> ${t('mgr.listTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (item, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-circle-dot"></i> ${item.text || t('mgr.listDefaultCard', { index: idx + 1 })}</span>
              <button class="btn-item-delete" data-action="delete-list-item" data-index="${idx}" title="${t('canvas.delItemTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.listTextLabel')}</label>
                <input type="text" class="prop-input list-field-text" data-index="${idx}" value="${item.text || ''}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.listSubtextLabel')}</label>
                <textarea class="prop-input list-field-subtext" data-index="${idx}" rows="2">${item.subtext || ''}</textarea>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-list-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.listAddBtn')}
      </button>
    `;
  }

  private renderChecklistManager(items: ChecklistItem[]): string {
    return `
      <h4><i class="fa-solid fa-list-check"></i> ${t('mgr.checkTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (item, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title">
                <input type="checkbox" class="checklist-field-completed" data-index="${idx}" ${item.completed ? 'checked' : ''} style="margin-right: 6px; cursor: pointer;" />
                ${item.text || t('mgr.checkDefaultCard', { index: idx + 1 })}
              </span>
              <button class="btn-item-delete" data-action="delete-checklist-item" data-index="${idx}" title="${t('canvas.delItemTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.checkTextLabel')}</label>
                <input type="text" class="prop-input checklist-field-text" data-index="${idx}" value="${item.text || ''}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.checkPriorityLabel')}</label>
                <select class="prop-input checklist-field-priority" data-index="${idx}">
                  <option value="high" ${item.priority === 'high' ? 'selected' : ''}>${t('mgr.checkPrioHigh')}</option>
                  <option value="medium" ${item.priority === 'medium' || !item.priority ? 'selected' : ''}>${t('mgr.checkPrioMedium')}</option>
                  <option value="low" ${item.priority === 'low' ? 'selected' : ''}>${t('mgr.checkPrioLow')}</option>
                </select>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-checklist-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.checkAddBtn')}
      </button>
    `;
  }

  private renderNumberedListManager(items: NumberedListItem[]): string {
    return `
      <h4><i class="fa-solid fa-list-ol"></i> ${t('mgr.numTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (item, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><strong style="color: var(--primary-accent); margin-right: 4px;">#${item.step || idx + 1}</strong> ${item.title || t('mgr.numDefaultCard', { index: idx + 1 })}</span>
              <button class="btn-item-delete" data-action="delete-numbered-item" data-index="${idx}" title="${t('canvas.delStepTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.numStepTitleLabel')}</label>
                <input type="text" class="prop-input numbered-field-title" data-index="${idx}" value="${item.title}" />
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.numDescLabel')}</label>
                <textarea class="prop-input numbered-field-desc" data-index="${idx}" rows="2">${item.description || ''}</textarea>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-numbered-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.numAddBtn')}
      </button>
    `;
  }

  private renderHierarchyManager(items: HierarchyItem[]): string {
    return `
      <h4><i class="fa-solid fa-sitemap"></i> ${t('mgr.hierTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (item, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-user-tie"></i> ${item.title || t('mgr.hierDefaultName')} (${item.role || t('mgr.hierDefaultRole')})</span>
              <button class="btn-item-delete" data-action="delete-hierarchy-item" data-index="${idx}" title="${t('canvas.delLevelTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="prop-grid-2">
                <div class="form-group-sm">
                  <label>${t('mgr.hierTitleLabel')}</label>
                  <input type="text" class="prop-input hier-field-title" data-index="${idx}" value="${item.title}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.hierRoleLabel')}</label>
                  <input type="text" class="prop-input hier-field-role" data-index="${idx}" value="${item.role}" />
                </div>
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.hierLevelLabel')}</label>
                  <select class="prop-input hier-field-level" data-index="${idx}">
                    <option value="1" ${item.level === 1 ? 'selected' : ''}>${t('mgr.hierLevel1')}</option>
                    <option value="2" ${item.level === 2 ? 'selected' : ''}>${t('mgr.hierLevel2')}</option>
                    <option value="3" ${item.level === 3 ? 'selected' : ''}>${t('mgr.hierLevel3')}</option>
                  </select>
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.hierDescLabel')}</label>
                  <input type="text" class="prop-input hier-field-desc" data-index="${idx}" value="${item.description || ''}" />
                </div>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-hierarchy-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.hierAddBtn')}
      </button>
    `;
  }

  private renderTableManager(items: TableRowItem[]): string {
    return `
      <h4><i class="fa-solid fa-table"></i> ${t('mgr.tableTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (row, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title">${idx === 0 ? `<strong style="color: var(--primary-accent);">${t('mgr.tableHeaderTag')}</strong>` : t('mgr.tableRowLabel', { index: idx })}</span>
              ${idx > 0 ? `
              <button class="btn-item-delete" data-action="delete-table-item" data-index="${idx}" title="${t('canvas.delRowTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>` : ''}
            </div>
            <div class="item-card-body">
              <div class="prop-grid-2">
                <div class="form-group-sm">
                  <label>${t('mgr.tableCol1Label')}</label>
                  <input type="text" class="prop-input table-field-col1" data-index="${idx}" value="${row.col1}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.tableCol2Label')}</label>
                  <input type="text" class="prop-input table-field-col2" data-index="${idx}" value="${row.col2}" />
                </div>
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.tableCol3Label')}</label>
                  <input type="text" class="prop-input table-field-col3" data-index="${idx}" value="${row.col3 || ''}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.tableCol4Label')}</label>
                  <input type="text" class="prop-input table-field-col4" data-index="${idx}" value="${row.col4 || ''}" />
                </div>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-table-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.tableAddBtn')}
      </button>
    `;
  }

  private renderQuoteManager(items: QuoteItem[]): string {
    return `
      <h4><i class="fa-solid fa-quote-left"></i> ${t('mgr.quoteTitle', { count: items.length })}</h4>
      <div class="inspector-items-list">
        ${items
          .map(
            (quote, idx) => `
          <div class="inspector-item-card" data-index="${idx}">
            <div class="item-card-header">
              <span class="item-card-title"><i class="fa-solid fa-quote-left"></i> ${quote.author || t('mgr.quoteDefaultCard', { index: idx + 1 })}</span>
              <button class="btn-item-delete" data-action="delete-quote-item" data-index="${idx}" title="${t('canvas.delQuoteTooltip')}">
                <i class="fa-solid fa-trash-can"></i> ${t('mgr.deleteBtn')}
              </button>
            </div>
            <div class="item-card-body">
              <div class="form-group-sm">
                <label>${t('mgr.quoteTextLabel')}</label>
                <textarea class="prop-input quote-field-quote" data-index="${idx}" rows="2">${quote.quote}</textarea>
              </div>
              <div class="prop-grid-2" style="margin-top: 6px;">
                <div class="form-group-sm">
                  <label>${t('mgr.quoteAuthorLabel')}</label>
                  <input type="text" class="prop-input quote-field-author" data-index="${idx}" value="${quote.author}" />
                </div>
                <div class="form-group-sm">
                  <label>${t('mgr.quoteRoleLabel')}</label>
                  <input type="text" class="prop-input quote-field-role" data-index="${idx}" value="${quote.role || ''}" />
                </div>
              </div>
              <div class="form-group-sm" style="margin-top: 6px;">
                <label>${t('mgr.quoteOrgLabel')}</label>
                <input type="text" class="prop-input quote-field-org" data-index="${idx}" value="${quote.organization || ''}" />
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-add-quote-item" class="btn btn-secondary-sm btn-full" style="margin-top: 10px;">
        <i class="fa-solid fa-plus"></i> ${t('mgr.quoteAddBtn')}
      </button>
    `;
  }

  // --- Helper to format skill level based on unit ---
  private formatSkillLevel(level: number, unit: string): string {
    switch (unit) {
      case '/10':
        return `${(level / 10).toFixed(1)}/10`;
      case '/100':
        return `${level}/100`;
      case 'stars':
        const starsCount = Math.round(level / 20);
        return '★'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
      case 'text':
        if (level >= 90) return t('canvas.skillLevelExcellent');
        if (level >= 75) return t('canvas.skillLevelProficient');
        if (level >= 50) return t('canvas.skillLevelFair');
        return t('canvas.skillLevelBasic');
      case '%':
      default:
        return `${level}%`;
    }
  }

  private setupBlockListeners(block: BlockNode): void {
    const content = stateManager.getContent();

    this.element.querySelector('#btn-close-inspector')?.addEventListener('click', () => {
      stateManager.selectBlock(null);
    });

    // Title change
    const titleInput = this.element.querySelector('#prop-block-title') as HTMLInputElement;
    titleInput?.addEventListener('change', () => {
      block.title = titleInput.value.trim() || block.title;
      stateManager.updateBlock(block);
    });

    // Icon change
    const iconSelect = this.element.querySelector('#prop-block-icon') as HTMLSelectElement;
    iconSelect?.addEventListener('change', () => {
      block.icon = iconSelect.value;
      const preview = this.element.querySelector('#preview-block-icon i');
      if (preview) {
        preview.className = `fa-solid ${block.icon}`;
      }
      stateManager.updateBlock(block);
    });

    // Column change
    const colSelect = this.element.querySelector('#prop-block-col') as HTMLSelectElement;
    colSelect?.addEventListener('change', () => {
      block.column = colSelect.value as any;
      stateManager.updateBlock(block);
    });

    // Display mode change
    const displaySelect = this.element.querySelector('#prop-block-display') as HTMLSelectElement;
    displaySelect?.addEventListener('change', () => {
      block.displayMode = displaySelect.value as SectionDisplayMode;
      stateManager.updateBlock(block);
    });

    // Geometry
    const posX = this.element.querySelector('#prop-pos-x') as HTMLInputElement;
    const posY = this.element.querySelector('#prop-pos-y') as HTMLInputElement;
    const width = this.element.querySelector('#prop-width') as HTMLInputElement;
    const zIndex = this.element.querySelector('#prop-zindex') as HTMLInputElement;

    posX?.addEventListener('change', () => {
      block.x = parseInt(posX.value, 10) || 0;
      stateManager.updateBlock(block);
    });
    posY?.addEventListener('change', () => {
      block.y = parseInt(posY.value, 10) || 0;
      stateManager.updateBlock(block);
    });
    width?.addEventListener('change', () => {
      block.width = parseInt(width.value, 10) || 200;
      stateManager.updateBlock(block);
    });
    zIndex?.addEventListener('change', () => {
      block.zIndex = parseInt(zIndex.value, 10) || 1;
      stateManager.updateBlock(block);
    });

    // Styling
    const blockFont = this.element.querySelector('#prop-block-font') as HTMLSelectElement;
    blockFont?.addEventListener('change', () => {
      const val = blockFont.value;
      stateManager.updateBlockStyle(block.id, { fontFamily: val || undefined });
    });

    const blockSysFontInput = this.element.querySelector('#block-sys-font-input') as HTMLInputElement;
    this.element.querySelector('#btn-block-apply-sys-font')?.addEventListener('click', () => {
      const raw = blockSysFontInput?.value.trim();
      if (!raw) return;
      const cssFont = formatSystemFontCss(raw);
      stateManager.updateBlockStyle(block.id, { fontFamily: cssFont });
      fontSystem.syncSelectToFont(blockFont, cssFont);
    });

    const blockFontSize = this.element.querySelector('#prop-block-font-size') as HTMLInputElement;
    blockFontSize?.addEventListener('change', () => {
      const val = parseInt(blockFontSize.value, 10);
      stateManager.updateBlockStyle(block.id, { fontSize: !isNaN(val) && val > 0 ? val : undefined });
    });

    const blockAlign = this.element.querySelector('#prop-block-align') as HTMLSelectElement;
    blockAlign?.addEventListener('change', () => {
      const val = blockAlign.value;
      stateManager.updateBlockStyle(block.id, { textAlign: (val as any) || undefined });
    });

    // Block Color Controls with Swatch, Hex and Copy
    this.attachColorControl(
      'prop-block-heading-color',
      (hex) => {
        stateManager.updateBlockStyle(block.id, { headingColor: hex });
      },
      () => {
        stateManager.updateBlockStyle(block.id, { headingColor: undefined });
        const fallback =
          stateManager.getProject().theme.headingColor ||
          stateManager.getProject().theme.primaryColor ||
          '#B07060';
        this.updateControlValue('prop-block-heading-color', fallback);
      }
    );

    this.attachColorControl(
      'prop-block-text-color',
      (hex) => {
        stateManager.updateBlockStyle(block.id, { color: hex });
      },
      () => {
        stateManager.updateBlockStyle(block.id, { color: undefined });
        const fallback = stateManager.getProject().theme.textColor || '#2D2725';
        this.updateControlValue('prop-block-text-color', fallback);
      }
    );

    this.attachColorControl(
      'prop-block-bg-color',
      (hex) => {
        stateManager.updateBlockStyle(block.id, { backgroundColor: hex });
      },
      () => {
        stateManager.updateBlockStyle(block.id, { backgroundColor: 'transparent' });
        this.updateControlValue('prop-block-bg-color', '#FFFFFF');
      }
    );

    const padding = this.element.querySelector('#prop-padding') as HTMLInputElement;
    const radius = this.element.querySelector('#prop-radius') as HTMLInputElement;

    padding?.addEventListener('change', () => {
      stateManager.updateBlockStyle(block.id, { padding: parseInt(padding.value, 10) || 0 });
    });
    radius?.addEventListener('change', () => {
      stateManager.updateBlockStyle(block.id, { borderRadius: parseInt(radius.value, 10) || 0 });
    });

    // Setup custom text editor if text block
    this.setupCustomTextListeners(block);

    // --- Experience Item Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-exp"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.expDelConfirm'))) {
          content.experiences.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.expDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.exp-field-role').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.experiences[idx].role = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.exp-field-company').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.experiences[idx].company = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.exp-field-start').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.experiences[idx].startDate = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.exp-field-end').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.experiences[idx].endDate = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    // Bullets edit and delete
    this.element.querySelectorAll('.exp-bullet-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const jobIdx = parseInt((e.target as HTMLElement).getAttribute('data-job-index') || '0', 10);
        const bIdx = parseInt((e.target as HTMLElement).getAttribute('data-bullet-index') || '0', 10);
        content.experiences[jobIdx].achievements[bIdx] = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.btn-del-bullet').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const jobIdx = parseInt((e.currentTarget as HTMLElement).getAttribute('data-job-index') || '0', 10);
        const bIdx = parseInt((e.currentTarget as HTMLElement).getAttribute('data-bullet-index') || '0', 10);
        content.experiences[jobIdx].achievements.splice(bIdx, 1);
        stateManager.setContent(content);
        this.render();
      });
    });

    this.element.querySelectorAll('.btn-add-bullet').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const jobIdx = parseInt((e.currentTarget as HTMLElement).getAttribute('data-job-index') || '0', 10);
        content.experiences[jobIdx].achievements.push(t('mgr.expNewBullet'));
        stateManager.setContent(content);
        this.render();
      });
    });

    this.element.querySelector('#btn-add-experience-item')?.addEventListener('click', () => {
      content.experiences.push({
        id: `exp-${Date.now()}`,
        role: t('mgr.expNewRole'),
        company: t('mgr.expNewCompany'),
        startDate: '01/2024',
        endDate: t('mgr.expNewEnd'),
        achievements: [t('mgr.expNewAch')],
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.expAddedToast'), type: 'success' });
    });

    // --- Education Item Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-edu"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.eduDelConfirm'))) {
          content.educations.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.eduDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.edu-field-degree').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.educations[idx].degree = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.edu-field-school').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.educations[idx].school = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.edu-field-start').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.educations[idx].startDate = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.edu-field-end').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.educations[idx].endDate = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.edu-field-details').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.educations[idx].details = (e.target as HTMLTextAreaElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-education-item')?.addEventListener('click', () => {
      content.educations.push({
        id: `edu-${Date.now()}`,
        degree: t('mgr.eduNewDegree'),
        school: t('mgr.eduNewSchool'),
        startDate: '2020',
        endDate: '2024',
        details: t('mgr.eduNewDetails'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.eduAddedToast'), type: 'success' });
    });

    // --- Contact Item Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-contact"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.contactDelConfirm'))) {
          content.contacts.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.contactDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.contact-field-icon').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.contacts[idx].icon = (e.target as HTMLSelectElement).value;
        stateManager.setContent(content);
        this.render();
      });
    });

    this.element.querySelectorAll('.contact-field-label').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.contacts[idx].label = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.contact-field-value').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.contacts[idx].value = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-contact-item')?.addEventListener('click', () => {
      content.contacts.push({
        id: `c-${Date.now()}`,
        icon: 'fa-link',
        label: t('mgr.contactNewLabel'),
        value: t('mgr.contactNewValue'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.contactAddedToast'), type: 'success' });
    });

    // --- Skills Item Listeners & Slider ---
    const unitSelector = this.element.querySelector('#skills-unit-selector') as HTMLSelectElement;
    unitSelector?.addEventListener('change', () => {
      const unit = unitSelector.value;
      content.skills.forEach((s: SkillItem) => (s.unit = unit as any));
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.skillsUnitChangedToast', { unit }), type: 'success' });
    });

    this.element.querySelectorAll('.btn-item-delete[data-action="delete-skill"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.skillsDelConfirm'))) {
          content.skills.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.skillsDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.skill-field-name').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.skills[idx].name = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.skill-field-category').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.skills[idx].category = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.skill-field-desc').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.skills[idx].description = (e.target as HTMLTextAreaElement).value;
        stateManager.setContent(content);
      });
    });

    // Live slider dragging
    this.element.querySelectorAll('.skill-slider-range').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        const level = parseInt((e.target as HTMLInputElement).value, 10);
        content.skills[idx].level = level;

        const currentUnit = (content.skills[0] && content.skills[0].unit) || '%';
        const formatted = this.formatSkillLevel(level, currentUnit);

        // Update preview labels
        const preview = this.element.querySelector(`.val-idx-${idx}`);
        if (preview) preview.textContent = formatted;
        const badge = this.element.querySelector(`.badge-idx-${idx}`);
        if (badge) badge.textContent = formatted;

        // Update live on canvas without losing focus
        stateManager.setContent(content, false);
        const cvSkillPercent = document.querySelectorAll(`.cv-block-skills .skill-percent`)[idx];
        if (cvSkillPercent) cvSkillPercent.textContent = formatted;
        const cvSkillTrack = document.querySelectorAll<HTMLElement>(`.cv-block-skills .skill-progress-fill`)[idx];
        if (cvSkillTrack) cvSkillTrack.style.width = `${level}%`;
      });

      slider.addEventListener('change', () => {
        // Full commit
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-skill-item')?.addEventListener('click', () => {
      const currentUnit = (content.skills[0] && content.skills[0].unit) || '%';
      content.skills.push({
        id: `skill-${Date.now()}`,
        name: t('mgr.skillsNewName'),
        level: 80,
        category: t('mgr.skillsDefaultCat'),
        unit: currentUnit as any,
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.skillsAddedToast'), type: 'success' });
    });

    // --- Certifications Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-cert"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.certDelConfirm'))) {
          content.certifications.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.certDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.cert-field-name').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.certifications[idx].name = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.cert-field-issuer').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.certifications[idx].issuer = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.cert-field-date').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.certifications[idx].date = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-cert-item')?.addEventListener('click', () => {
      content.certifications.push({
        id: `cert-${Date.now()}`,
        name: t('mgr.certNewName'),
        issuer: t('mgr.certNewIssuer'),
        date: '2024',
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.certAddedToast'), type: 'success' });
    });

    // --- Languages Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-lang"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.langDelConfirm'))) {
          content.languages.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.langDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.lang-field-name').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.languages[idx].language = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.lang-field-prof').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        content.languages[idx].proficiency = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-lang-item')?.addEventListener('click', () => {
      content.languages.push({
        id: `lang-${Date.now()}`,
        language: t('mgr.langNewName'),
        proficiency: t('mgr.langNewProf'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.langAddedToast'), type: 'success' });
    });

    // --- Awards & Projects Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-award"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.awardDelConfirm'))) {
          content.awards.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.awardDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelector('#btn-add-award-item')?.addEventListener('click', () => {
      content.awards.push({
        id: `award-${Date.now()}`,
        title: t('mgr.awardNewTitle'),
        organization: t('mgr.awardNewOrg'),
        date: '2024',
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.awardAddedToast'), type: 'success' });
    });

    this.element.querySelectorAll('.btn-item-delete[data-action="delete-project"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.projDelConfirm'))) {
          content.projects.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.projDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelector('#btn-add-project-item')?.addEventListener('click', () => {
      content.projects.push({
        id: `proj-${Date.now()}`,
        name: t('mgr.projNewName'),
        role: t('mgr.projNewRole'),
        date: '2024',
        description: t('mgr.projNewDesc'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.projAddedToast'), type: 'success' });
    });

    // --- Header Personal Listeners ---
    const pName = this.element.querySelector('#personal-field-name') as HTMLInputElement;
    pName?.addEventListener('change', () => {
      content.personal.fullName = pName.value;
      stateManager.setContent(content);
    });

    const pTitle = this.element.querySelector('#personal-field-title') as HTMLInputElement;
    pTitle?.addEventListener('change', () => {
      content.personal.jobTitle = pTitle.value;
      stateManager.setContent(content);
    });

    const pSummary = this.element.querySelector('#personal-field-summary') as HTMLTextAreaElement;
    pSummary?.addEventListener('change', () => {
      content.personal.summary = pSummary.value;
      stateManager.setContent(content);
    });

    this.element.querySelector('#btn-open-avatar-from-header')?.addEventListener('click', () => {
      eventBus.emit('ui:modal-open', { modalId: 'avatar-upload' });
    });

    // --- Summary Listeners ---
    const summaryInput = this.element.querySelector('#summary-field-text') as HTMLTextAreaElement;
    summaryInput?.addEventListener('change', () => {
      content.personal.summary = summaryInput.value;
      stateManager.setContent(content);
    });

    // --- Publications Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-pub"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.pubDelConfirm'))) {
          if (!content.publications) content.publications = [];
          content.publications.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.pubDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.pub-field-title').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.publications) content.publications = [];
        content.publications[idx].title = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.pub-field-publisher').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.publications) content.publications = [];
        content.publications[idx].publisher = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.pub-field-date').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.publications) content.publications = [];
        content.publications[idx].date = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.pub-field-desc').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.publications) content.publications = [];
        content.publications[idx].description = (e.target as HTMLTextAreaElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-pub-item')?.addEventListener('click', () => {
      if (!content.publications) content.publications = [];
      content.publications.push({
        id: `pub-${Date.now()}`,
        title: t('mgr.pubNewTitle'),
        publisher: t('mgr.pubNewPublisher'),
        date: '2024',
        description: t('mgr.pubNewDesc'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.pubAddedToast'), type: 'success' });
    });

    // --- References Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-ref"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.refDelConfirm'))) {
          if (!content.references) content.references = [];
          content.references.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.refDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.ref-field-name').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.references) content.references = [];
        content.references[idx].name = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.ref-field-role').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.references) content.references = [];
        content.references[idx].role = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.ref-field-org').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.references) content.references = [];
        content.references[idx].organization = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.ref-field-email').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.references) content.references = [];
        content.references[idx].email = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.ref-field-phone').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.references) content.references = [];
        content.references[idx].phone = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-ref-item')?.addEventListener('click', () => {
      if (!content.references) content.references = [];
      content.references.push({
        id: `ref-${Date.now()}`,
        name: t('mgr.refNewName'),
        role: t('mgr.refNewRole'),
        organization: t('mgr.refNewOrg'),
        email: 'contact@example.com',
        phone: '0912 345 678',
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.refAddedToast'), type: 'success' });
    });

    // --- Interests Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-int"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.intDelConfirm'))) {
          if (!content.interests) content.interests = [];
          content.interests.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.intDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.int-field-name').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.interests) content.interests = [];
        content.interests[idx].name = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.int-field-desc').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.interests) content.interests = [];
        content.interests[idx].description = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-int-item')?.addEventListener('click', () => {
      if (!content.interests) content.interests = [];
      content.interests.push({
        id: `int-${Date.now()}`,
        name: t('mgr.intNewName'),
        icon: 'fa-heart',
        description: t('mgr.intNewDesc'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.intAddedToast'), type: 'success' });
    });

    // --- Volunteering Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-vol"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.volDelConfirm'))) {
          if (!content.volunteering) content.volunteering = [];
          content.volunteering.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.volDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.vol-field-role').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.volunteering) content.volunteering = [];
        content.volunteering[idx].role = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.vol-field-org').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.volunteering) content.volunteering = [];
        content.volunteering[idx].organization = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.vol-field-start').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.volunteering) content.volunteering = [];
        content.volunteering[idx].startDate = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.vol-field-end').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.volunteering) content.volunteering = [];
        content.volunteering[idx].endDate = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.vol-field-desc').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.volunteering) content.volunteering = [];
        content.volunteering[idx].description = (e.target as HTMLTextAreaElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-vol-item')?.addEventListener('click', () => {
      if (!content.volunteering) content.volunteering = [];
      content.volunteering.push({
        id: `vol-${Date.now()}`,
        role: t('mgr.volNewRole'),
        organization: t('mgr.volNewOrg'),
        startDate: '2023',
        endDate: '2024',
        description: t('mgr.volNewDesc'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.volAddedToast'), type: 'success' });
    });

    // --- Simple List Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-list-item"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.listDelConfirm'))) {
          if (!content.listItems) content.listItems = [];
          content.listItems.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.listDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.list-field-text').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.listItems) content.listItems = [];
        content.listItems[idx].text = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.list-field-subtext').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.listItems) content.listItems = [];
        content.listItems[idx].subtext = (e.target as HTMLTextAreaElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-list-item')?.addEventListener('click', () => {
      if (!content.listItems) content.listItems = [];
      content.listItems.push({
        id: `list-${Date.now()}`,
        text: t('mgr.listNewText'),
        subtext: t('mgr.listNewSubtext'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.listAddedToast'), type: 'success' });
    });

    // --- Checklist Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-checklist-item"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.checkDelConfirm'))) {
          if (!content.checklistItems) content.checklistItems = [];
          content.checklistItems.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.checkDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.checklist-field-completed').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.checklistItems) content.checklistItems = [];
        content.checklistItems[idx].completed = (e.target as HTMLInputElement).checked;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.checklist-field-text').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.checklistItems) content.checklistItems = [];
        content.checklistItems[idx].text = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.checklist-field-priority').forEach((select) => {
      select.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.checklistItems) content.checklistItems = [];
        content.checklistItems[idx].priority = (e.target as HTMLSelectElement).value as any;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-checklist-item')?.addEventListener('click', () => {
      if (!content.checklistItems) content.checklistItems = [];
      content.checklistItems.push({
        id: `check-${Date.now()}`,
        text: t('mgr.checkNewText'),
        completed: false,
        priority: 'medium',
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.checkAddedToast'), type: 'success' });
    });

    // --- Numbered List Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-numbered-item"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.numDelConfirm'))) {
          if (!content.numberedListItems) content.numberedListItems = [];
          content.numberedListItems.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.numDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.numbered-field-title').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.numberedListItems) content.numberedListItems = [];
        content.numberedListItems[idx].title = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.numbered-field-desc').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.numberedListItems) content.numberedListItems = [];
        content.numberedListItems[idx].description = (e.target as HTMLTextAreaElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-numbered-item')?.addEventListener('click', () => {
      if (!content.numberedListItems) content.numberedListItems = [];
      const nextStep = content.numberedListItems.length + 1;
      content.numberedListItems.push({
        id: `num-${Date.now()}`,
        step: nextStep,
        title: t('mgr.numNewTitle', { step: nextStep }),
        description: t('mgr.numNewDesc'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.numAddedToast'), type: 'success' });
    });

    // --- Hierarchy Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-hierarchy-item"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.hierDelConfirm'))) {
          if (!content.hierarchyItems) content.hierarchyItems = [];
          content.hierarchyItems.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.hierDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.hier-field-title').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.hierarchyItems) content.hierarchyItems = [];
        content.hierarchyItems[idx].title = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.hier-field-role').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.hierarchyItems) content.hierarchyItems = [];
        content.hierarchyItems[idx].role = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.hier-field-level').forEach((select) => {
      select.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.hierarchyItems) content.hierarchyItems = [];
        content.hierarchyItems[idx].level = parseInt((e.target as HTMLSelectElement).value, 10) as any;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.hier-field-desc').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.hierarchyItems) content.hierarchyItems = [];
        content.hierarchyItems[idx].description = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-hierarchy-item')?.addEventListener('click', () => {
      if (!content.hierarchyItems) content.hierarchyItems = [];
      content.hierarchyItems.push({
        id: `hier-${Date.now()}`,
        title: t('mgr.hierNewTitle'),
        role: t('mgr.hierNewRole'),
        level: 2,
        description: t('mgr.hierNewDesc'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.hierAddedToast'), type: 'success' });
    });

    // --- Table Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-table-item"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.tableDelConfirm'))) {
          if (!content.tableRows) content.tableRows = [];
          content.tableRows.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.tableDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.table-field-col1').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.tableRows) content.tableRows = [];
        content.tableRows[idx].col1 = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.table-field-col2').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.tableRows) content.tableRows = [];
        content.tableRows[idx].col2 = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.table-field-col3').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.tableRows) content.tableRows = [];
        content.tableRows[idx].col3 = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.table-field-col4').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.tableRows) content.tableRows = [];
        content.tableRows[idx].col4 = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-table-item')?.addEventListener('click', () => {
      if (!content.tableRows) content.tableRows = [];
      content.tableRows.push({
        id: `row-${Date.now()}`,
        col1: t('mgr.tableNewVal1'),
        col2: t('mgr.tableNewVal2'),
        col3: t('mgr.tableNewVal3'),
        col4: t('mgr.tableNewVal4'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.tableAddedToast'), type: 'success' });
    });

    // --- Quote Listeners ---
    this.element.querySelectorAll('.btn-item-delete[data-action="delete-quote-item"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('mgr.quoteDelConfirm'))) {
          if (!content.quotes) content.quotes = [];
          content.quotes.splice(idx, 1);
          stateManager.setContent(content);
          this.render();
          eventBus.emit('ui:notification', { message: t('mgr.quoteDeletedToast'), type: 'info' });
        }
      });
    });

    this.element.querySelectorAll('.quote-field-quote').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.quotes) content.quotes = [];
        content.quotes[idx].quote = (e.target as HTMLTextAreaElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.quote-field-author').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.quotes) content.quotes = [];
        content.quotes[idx].author = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.quote-field-role').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.quotes) content.quotes = [];
        content.quotes[idx].role = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelectorAll('.quote-field-org').forEach((input) => {
      input.addEventListener('change', (e) => {
        const idx = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
        if (!content.quotes) content.quotes = [];
        content.quotes[idx].organization = (e.target as HTMLInputElement).value;
        stateManager.setContent(content);
      });
    });

    this.element.querySelector('#btn-add-quote-item')?.addEventListener('click', () => {
      if (!content.quotes) content.quotes = [];
      content.quotes.push({
        id: `quote-${Date.now()}`,
        quote: t('mgr.quoteNewQuote'),
        author: t('mgr.quoteNewAuthor'),
        role: t('mgr.quoteNewRole'),
        organization: t('mgr.quoteNewOrg'),
      });
      stateManager.setContent(content);
      this.render();
      eventBus.emit('ui:notification', { message: t('mgr.quoteAddedToast'), type: 'success' });
    });
  }

  // --- Reusable Color Controls, Text Persistence, and Event Listeners ---

  private renderCustomTextManager(block: BlockNode): string {
    const rawContent = block.customContent ?? '';
    return `
      <h4><i class="fa-solid fa-file-lines"></i> ${t('md.title')}</h4>
      
      <!-- Markdown Quick Toolbar -->
      <div class="md-editor-toolbar" style="display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; padding: 4px; background: #F1F5F9; border-radius: 6px; border: 1px solid #E2E8F0;">
        <button type="button" class="btn-md-action" data-action="h1" title="${t('md.h1Tooltip')}"><strong># H1</strong></button>
        <button type="button" class="btn-md-action" data-action="h2" title="${t('md.h2Tooltip')}"><strong>## H2</strong></button>
        <button type="button" class="btn-md-action" data-action="h3" title="${t('md.h3Tooltip')}"><strong>### H3</strong></button>
        <button type="button" class="btn-md-action" data-action="h4" title="${t('md.h4Tooltip')}"><strong>#### H4</strong></button>
        <button type="button" class="btn-md-action" data-action="h5" title="${t('md.h5Tooltip')}"><strong>H5</strong></button>
        <button type="button" class="btn-md-action" data-action="h6" title="${t('md.h6Tooltip')}"><strong>H6</strong></button>
        <button type="button" class="btn-md-action" data-action="bold" title="${t('md.boldTooltip')}"><i class="fa-solid fa-bold"></i></button>
        <button type="button" class="btn-md-action" data-action="italic" title="${t('md.italicTooltip')}"><i class="fa-solid fa-italic"></i></button>
        <button type="button" class="btn-md-action" data-action="bullet" title="${t('md.bulletTooltip')}"><i class="fa-solid fa-list-ul"></i> Bullet</button>
        <button type="button" class="btn-md-action" data-action="number" title="${t('md.numberTooltip')}"><i class="fa-solid fa-list-ol"></i> #</button>
        <button type="button" class="btn-md-action" data-action="checkbox" title="${t('md.checkTooltip')}"><i class="fa-regular fa-square-check"></i> Check</button>
        <button type="button" class="btn-md-action" data-action="quote" title="${t('md.quoteTooltip')}"><i class="fa-solid fa-quote-left"></i> Quote</button>
        <button type="button" class="btn-md-action" data-action="sample" title="${t('md.sampleTooltip')}"><i class="fa-solid fa-wand-magic-sparkles"></i> ${t('md.sampleBtn')}</button>
      </div>

      <div class="form-group-sm">
        <textarea id="prop-custom-text-editor" class="prop-textarea" rows="10" placeholder="${t('md.placeholder')}" style="width: 100%; font-size: 12px; font-family: monospace; line-height: 1.5; padding: 8px; border: 1px solid #CBD5E1; border-radius: 6px; resize: vertical;">${rawContent}</textarea>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
          <span class="inspector-hint-text" id="prop-custom-text-count" style="font-size: 11px; color: var(--text-light);">${t('md.charCount', { count: rawContent.length })}</span>
          <button id="btn-clear-custom-text" class="btn-text-sm" style="color: #EF4444; font-size: 11px;"><i class="fa-solid fa-trash-can"></i> ${t('md.clearBtn')}</button>
        </div>
      </div>

      <!-- Markdown & CV Typography Guide Card -->
      <div class="markdown-guide-card" style="margin-top: 10px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px; font-size: 11px; line-height: 1.5;">
        <div style="font-weight: 700; color: #1E293B; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          <i class="fa-brands fa-markdown" style="color: #3B82F6; font-size: 14px;"></i> ${t('md.guideTitle')}
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 10.5px;">
          <tbody>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7; width: 95px;"># H1</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideH1')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">## H2</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideH2')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">### H3</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideH3')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">#### H4</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideH4')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">##### H5</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideH5')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">###### H6</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideH6')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">${t('md.guideBoldSyntax')}</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideBoldDesc')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">${t('md.guideItalicSyntax')}</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideItalicDesc')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">${t('md.guideBulletSyntax')}</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideBulletDesc')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">${t('md.guideNumSyntax')}</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideNumDesc')}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">${t('md.guideCheckSyntax')}</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideCheckDesc')}</td>
            </tr>
            <tr>
              <td style="padding: 3px 0; font-family: monospace; font-weight: 600; color: #0284C7;">${t('md.guideQuoteSyntax')}</td>
              <td style="padding: 3px 0; color: #475569;">${t('md.guideQuoteDesc')}</td>
            </tr>
          </tbody>
        </table>
        <div style="margin-top: 6px; font-size: 10px; color: #64748B;">
          <i class="fa-solid fa-lightbulb" style="color: #F59E0B;"></i> ${t('md.guideTip')}
        </div>
      </div>
    `;
  }

  private setupCustomTextListeners(block: BlockNode): void {
    if (block.type !== 'text') return;
    const customTextarea = this.element.querySelector('#prop-custom-text-editor') as HTMLTextAreaElement;
    const countSpan = this.element.querySelector('#prop-custom-text-count');

    const updateCanvasContent = (raw: string) => {
      const canvasNode = document.querySelector(`[data-block-id="${block.id}"] .custom-text-content`);
      if (canvasNode) {
        canvasNode.innerHTML = MarkdownParser.parse(raw) || t('canvas.customTextPlaceholder');
      }
    };

    const insertTextAtCursor = (prefix: string, suffix = '') => {
      if (!customTextarea) return;
      const start = customTextarea.selectionStart;
      const end = customTextarea.selectionEnd;
      const sel = customTextarea.value.substring(start, end);
      const textToInsert = prefix + (sel || '') + suffix;
      customTextarea.setRangeText(textToInsert, start, end, 'select');
      customTextarea.dispatchEvent(new Event('input'));
      customTextarea.focus();
    };

    // Toolbar buttons
    this.element.querySelectorAll('.btn-md-action').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        switch (action) {
          case 'h1':
            insertTextAtCursor(`\n# ${t('md.guideH1').split(':')[0]}\n`);
            break;
          case 'h2':
            insertTextAtCursor(`\n## ${t('md.guideH2').split(':')[0]}\n`);
            break;
          case 'h3':
            insertTextAtCursor(`\n### ${t('md.guideH3').split(':')[0]}\n`);
            break;
          case 'h4':
            insertTextAtCursor(`\n#### ${t('md.guideH4').split(':')[0]}\n`);
            break;
          case 'h5':
            insertTextAtCursor(`\n##### ${t('md.guideH5').split(':')[0]}\n`);
            break;
          case 'h6':
            insertTextAtCursor(`\n###### ${t('md.guideH6').split(':')[0]}\n`);
            break;
          case 'bold':
            insertTextAtCursor('**', '**');
            break;
          case 'italic':
            insertTextAtCursor('*', '*');
            break;
          case 'bullet':
            insertTextAtCursor(t('md.insertBulletText'));
            break;
          case 'number':
            insertTextAtCursor(t('md.insertNumText'));
            break;
          case 'checkbox':
            insertTextAtCursor(t('md.insertCheckText'));
            break;
          case 'quote':
            insertTextAtCursor(t('md.insertQuoteText'));
            break;
          case 'sample':
            customTextarea.value = t('md.sampleContent');
            customTextarea.dispatchEvent(new Event('input'));
            customTextarea.dispatchEvent(new Event('blur'));
            break;
        }
      });
    });

    if (customTextarea) {
      customTextarea.addEventListener('input', () => {
        block.customContent = customTextarea.value;
        if (countSpan) countSpan.textContent = t('md.charCount', { count: customTextarea.value.length });
        updateCanvasContent(customTextarea.value);
      });

      customTextarea.addEventListener('blur', () => {
        block.customContent = customTextarea.value;
        stateManager.updateBlock(block);
      });

      this.element.querySelector('#btn-clear-custom-text')?.addEventListener('click', () => {
        if (confirm(t('md.clearConfirm'))) {
          customTextarea.value = '';
          block.customContent = '';
          if (countSpan) countSpan.textContent = t('md.charCount', { count: 0 });
          updateCanvasContent('');
          stateManager.updateBlock(block);
        }
      });
    }
  }

  private renderColorControl(options: {
    id: string;
    label: string;
    value: string;
    allowReset?: boolean;
    resetTooltip?: string;
    hint?: string;
  }): string {
    const val = this.sanitizeHex(options.value);
    return `
      <div class="color-picker-control" id="ctrl-wrap-${options.id}">
        <div class="color-control-header">
          <label class="color-control-label" for="${options.id}-text">${options.label}</label>
          ${options.hint ? `<span class="color-control-hint">${options.hint}</span>` : ''}
        </div>
        <div class="color-picker-input-row">
          <div class="color-swatch-box" style="background-color: ${val};" title="${t('color.openPickerTooltip')}">
            <input type="color" id="${options.id}-picker" class="color-swatch-picker" value="${val}" />
          </div>
          <input type="text" id="${options.id}-text" class="color-hex-text" value="${val.toUpperCase()}" maxlength="9" placeholder="#000000" spellcheck="false" title="${t('color.hexInputTooltip')}" />
          <button type="button" class="btn-copy-color" data-target="${options.id}-text" title="${t('color.copyTooltip')}">
            <i class="fa-regular fa-copy"></i>
          </button>
          ${
            options.allowReset
              ? `<button type="button" id="${options.id}-reset" class="btn-reset-color" title="${options.resetTooltip || t('color.resetDefaultTooltip')}"><i class="fa-solid fa-rotate-left"></i></button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  private attachColorControl(
    id: string,
    onChange: (hex: string) => void,
    onReset?: () => void
  ): void {
    const picker = this.element.querySelector(`#${id}-picker`) as HTMLInputElement;
    const textInput = this.element.querySelector(`#${id}-text`) as HTMLInputElement;
    const swatch = this.element.querySelector(`#ctrl-wrap-${id} .color-swatch-box`) as HTMLElement;
    const resetBtn = this.element.querySelector(`#${id}-reset`) as HTMLButtonElement;

    if (!picker || !textInput) return;

    // 1. Color Picker changed
    picker.addEventListener('input', () => {
      const hex = picker.value.toUpperCase();
      textInput.value = hex;
      if (swatch) swatch.style.backgroundColor = hex;
      onChange(hex);
    });

    // 2. Hex text input edited live
    textInput.addEventListener('input', () => {
      let val = textInput.value.trim();
      if (!val.startsWith('#') && (val.length === 3 || val.length === 6)) {
        val = '#' + val;
      }
      if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(val)) {
        if (swatch) swatch.style.backgroundColor = val;
        if (val.length === 7) picker.value = val;
        onChange(val);
      }
    });

    textInput.addEventListener('blur', () => {
      let val = textInput.value.trim();
      if (!val.startsWith('#') && (val.length === 3 || val.length === 6)) {
        val = '#' + val;
      }
      if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(val)) {
        const normalized = val.toUpperCase();
        textInput.value = normalized;
        if (val.length === 7) picker.value = normalized;
        if (swatch) swatch.style.backgroundColor = normalized;
        onChange(normalized);
      } else {
        textInput.value = picker.value.toUpperCase();
        if (swatch) swatch.style.backgroundColor = picker.value;
      }
    });

    // 3. Reset button
    if (resetBtn && onReset) {
      resetBtn.addEventListener('click', (e) => {
        e.preventDefault();
        onReset();
      });
    }
  }

  private updateControlValue(id: string, hex: string): void {
    const clean = this.sanitizeHex(hex);
    const picker = this.element.querySelector(`#${id}-picker`) as HTMLInputElement;
    const textInput = this.element.querySelector(`#${id}-text`) as HTMLInputElement;
    const swatch = this.element.querySelector(`#ctrl-wrap-${id} .color-swatch-box`) as HTMLElement;
    if (picker) picker.value = clean;
    if (textInput) textInput.value = clean.toUpperCase();
    if (swatch) swatch.style.backgroundColor = clean;
  }

  private sanitizeHex(hex?: string): string {
    if (!hex || hex === 'transparent') return '#FFFFFF';
    if (hex.startsWith('#')) {
      if (hex.length === 4) {
        return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
      }
      if (hex.length >= 7) return hex.substring(0, 7);
      return hex;
    }
    if (/^[0-9A-Fa-f]{3}$/.test(hex)) {
      return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
    }
    if (/^[0-9A-Fa-f]{6}$/.test(hex)) {
      return `#${hex}`;
    }
    return '#000000';
  }

  private syncDocumentOverviewValues(theme: CVTheme): void {
    this.updateControlValue('doc-color-heading', theme.headingColor || theme.primaryColor || '#B07060');
    this.updateControlValue('doc-color-subheading', theme.subheadingColor || theme.primaryColor || '#8C4E40');
    this.updateControlValue('doc-color-bold', theme.boldTextColor || theme.textColor || '#1E1917');
    this.updateControlValue('doc-color-body', theme.textColor || '#2D2725');
    this.updateControlValue('doc-color-light', theme.textLight || '#7A6E6A');
    this.updateControlValue('doc-color-primary', theme.primaryColor || '#B07060');
    this.updateControlValue('doc-color-bg', theme.bgColor || '#FFFFFF');

    const fontHeadings = this.element.querySelector('#doc-prop-font-headings') as HTMLSelectElement | null;
    const fontBody = this.element.querySelector('#doc-prop-font-body') as HTMLSelectElement | null;
    fontSystem.syncSelectToFont(fontHeadings, theme.fontHeadings);
    fontSystem.syncSelectToFont(fontBody, theme.fontBody);

    // Update active state in preset cards
    this.element.querySelectorAll('.preset-color-card').forEach((card) => {
      const pid = card.getAttribute('data-preset-id');
      if (pid === theme.id) {
        card.classList.add('is-active');
        if (!card.querySelector('.preset-active-check')) {
          card.insertAdjacentHTML('beforeend', '<span class="preset-active-check"><i class="fa-solid fa-circle-check"></i></span>');
        }
      } else {
        card.classList.remove('is-active');
        card.querySelector('.preset-active-check')?.remove();
      }
    });
  }

  private setupListeners(): void {
    // Event delegation for collapse button
    this.element.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('#btn-collapse-inspector')) {
        this.collapse();
      }
    });

    // Delegated clipboard copy for all .btn-copy-color
    this.element.addEventListener('click', async (e) => {
      const btn = (e.target as HTMLElement).closest('.btn-copy-color') as HTMLButtonElement;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();

      const targetId = btn.getAttribute('data-target');
      if (!targetId) return;

      const input = this.element.querySelector(`#${targetId}`) as HTMLInputElement;
      const textToCopy = input ? input.value.trim() : '';

      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);
        const icon = btn.querySelector('i');
        if (icon) {
          icon.className = 'fa-solid fa-check';
          icon.style.color = '#10B981';
          setTimeout(() => {
            icon.className = 'fa-regular fa-copy';
            icon.style.color = '';
          }, 1500);
        }
        eventBus.emit('ui:notification', {
          message: t('color.copiedToast', { hex: textToCopy }),
          type: 'success',
        });
      } catch (err) {
        console.warn('Clipboard write failed, fallbacking:', err);
        if (input) {
          input.select();
          document.execCommand('copy');
          eventBus.emit('ui:notification', {
            message: t('color.copiedToast', { hex: textToCopy }),
            type: 'success',
          });
        }
      }
    });

    eventBus.on('ui:toggle-right-inspector', () => {
      this.toggle();
    });

    eventBus.on('selection:changed', () => {
      this.render();
    });

    eventBus.on('state:project-loaded', () => {
      this.render();
    });

    eventBus.on('block:removed', () => {
      this.render();
    });

    eventBus.on('canvas:page-added', () => {
      if (!stateManager.getSelectedBlock()) {
        const count = stateManager.getProject().pageCount;
        const badge = this.element.querySelector('.prop-val-badge-page-count');
        if (badge) badge.textContent = t('inspector.pageCountVal', { count });
        const delBtn = this.element.querySelector('#btn-del-page') as HTMLButtonElement | null;
        if (delBtn) delBtn.disabled = count <= 1;
      }
    });

    eventBus.on('canvas:page-deleted', () => {
      if (!stateManager.getSelectedBlock()) {
        const count = stateManager.getProject().pageCount;
        const badge = this.element.querySelector('.prop-val-badge-page-count');
        if (badge) badge.textContent = t('inspector.pageCountVal', { count });
        const delBtn = this.element.querySelector('#btn-del-page') as HTMLButtonElement | null;
        if (delBtn) delBtn.disabled = count <= 1;
      }
    });

    eventBus.on('theme:changed', ({ theme }) => {
      if (!stateManager.getSelectedBlock()) {
        this.syncDocumentOverviewValues(theme);
      }
    });

    eventBus.on('layout:column-split-changed', ({ leftWidthPercent }) => {
      const slider = this.element.querySelector('#doc-prop-col-split') as HTMLInputElement;
      const badge = this.element.querySelector('#col-split-val-badge');
      if (slider) slider.value = `${leftWidthPercent}`;
      if (badge) badge.textContent = `${leftWidthPercent}% | ${100 - leftWidthPercent}%`;
    });

    eventBus.on('theme:fonts-updated', () => {
      this.render();
    });

    eventBus.on('i18n:language-changed', () => {
      this.resizerElement.title = t('inspector.resizerTooltip');
      this.render();
    });
  }
}
