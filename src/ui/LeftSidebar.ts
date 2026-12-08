import { getLocalizedLayoutPresets } from '../systems/layout/LayoutEngine';
import { getLocalizedThemePresets, themeManager } from '../systems/theme/ThemeManager';
import { fontSystem, formatSystemFontCss } from '../systems/theme/FontSystem';
import { layoutEngine } from '../systems/layout/LayoutEngine';
import { stateManager } from '../systems/core/StateManager';
import { eventBus } from '../systems/core/EventBus';
import { ElementFactory } from '../systems/elements/ElementFactory';
import { t } from '../systems/i18n/I18nManager';
import { BlockType } from '../types/canvas';

export class LeftSidebar {
  private element: HTMLElement;
  private activeTab: 'elements' | 'layouts' | 'themes' | 'sections' = 'elements';
  private currentWidth = 290;
  private isCollapsed = false;

  constructor() {
    this.element = document.createElement('aside');
    this.element.className = 'app-left-sidebar';

    const savedWidth = localStorage.getItem('mycv_sidebar_width');
    if (savedWidth) {
      const parsed = parseInt(savedWidth, 10);
      if (!isNaN(parsed) && parsed >= 220 && parsed <= 650) {
        this.currentWidth = parsed;
      }
    }
    this.element.style.width = `${this.currentWidth}px`;

    this.render();
    this.setupEventBusSubscriptions();
  }

  public getElement(): HTMLElement {
    return this.element;
  }

  public collapse(): void {
    this.isCollapsed = true;
    this.element.classList.add('is-collapsed');
    eventBus.emit('ui:left-panel-toggled', { collapsed: true });
  }

  public expand(): void {
    this.isCollapsed = false;
    this.element.classList.remove('is-collapsed');
    this.element.style.width = `${this.currentWidth}px`;
    eventBus.emit('ui:left-panel-toggled', { collapsed: false });
  }

  public toggle(): void {
    if (this.isCollapsed) {
      this.expand();
    } else {
      this.collapse();
    }
  }

  private render(): void {
    const layoutPresets = getLocalizedLayoutPresets();
    const themePresets = getLocalizedThemePresets();
    const currentTheme = stateManager.getProject().theme;

    this.element.innerHTML = `
      <div class="sidebar-top-bar">
        <div class="sidebar-tab-nav">
          <button class="sidebar-tab-btn ${this.activeTab === 'elements' ? 'active' : ''}" data-tab="elements" title="${t('sidebar.tabElementsTooltip')}">
            <i class="fa-solid fa-plus"></i>
            <span>${t('sidebar.tabElements')}</span>
          </button>
          <button class="sidebar-tab-btn ${this.activeTab === 'layouts' ? 'active' : ''}" data-tab="layouts" title="${t('sidebar.tabLayoutsTooltip')}">
            <i class="fa-solid fa-table-columns"></i>
            <span>${t('sidebar.tabLayouts')}</span>
          </button>
          <button class="sidebar-tab-btn ${this.activeTab === 'themes' ? 'active' : ''}" data-tab="themes" title="${t('sidebar.tabThemesTooltip')}">
            <i class="fa-solid fa-palette"></i>
            <span>${t('sidebar.tabThemes')}</span>
          </button>
          <button class="sidebar-tab-btn ${this.activeTab === 'sections' ? 'active' : ''}" data-tab="sections" title="${t('sidebar.tabSectionsTooltip')}">
            <i class="fa-solid fa-list-check"></i>
            <span>${t('sidebar.tabSections')}</span>
          </button>
        </div>
        <button id="btn-collapse-sidebar" class="sidebar-collapse-btn" title="${t('sidebar.collapseTooltip')}">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
      </div>

      <div class="sidebar-tab-content">
        <!-- Tab 1: Elements -->
        <div id="tab-elements" class="tab-pane ${this.activeTab === 'elements' ? 'active' : ''}">
          <h4 class="pane-title"><i class="fa-solid fa-cube"></i> ${t('sidebar.elementsTitle')}</h4>
          <p class="pane-desc">${t('sidebar.elementsDesc')}</p>
          <div class="element-insert-grid">
            <button class="btn-insert-block" data-type="summary">
              <i class="fa-solid fa-quote-left"></i>
              <span>${t('blockBtn.summary')}</span>
            </button>
            <button class="btn-insert-block" data-type="experience">
              <i class="fa-solid fa-briefcase"></i>
              <span>${t('blockBtn.experience')}</span>
            </button>
            <button class="btn-insert-block" data-type="education">
              <i class="fa-solid fa-graduation-cap"></i>
              <span>${t('blockBtn.education')}</span>
            </button>
            <button class="btn-insert-block" data-type="skills">
              <i class="fa-solid fa-microscope"></i>
              <span>${t('blockBtn.skills')}</span>
            </button>
            <button class="btn-insert-block" data-type="contact">
              <i class="fa-solid fa-address-book"></i>
              <span>${t('blockBtn.contact')}</span>
            </button>
            <button class="btn-insert-block" data-type="projects">
              <i class="fa-solid fa-folder-open"></i>
              <span>${t('blockBtn.projects')}</span>
            </button>
            <button class="btn-insert-block" data-type="certifications">
              <i class="fa-solid fa-certificate"></i>
              <span>${t('blockBtn.certifications')}</span>
            </button>
            <button class="btn-insert-block" data-type="languages">
              <i class="fa-solid fa-language"></i>
              <span>${t('blockBtn.languages')}</span>
            </button>
            <button class="btn-insert-block" data-type="awards">
              <i class="fa-solid fa-award"></i>
              <span>${t('blockBtn.awards')}</span>
            </button>
            <button class="btn-insert-block" data-type="publications">
              <i class="fa-solid fa-book-bookmark"></i>
              <span>${t('blockBtn.publications')}</span>
            </button>
            <button class="btn-insert-block" data-type="references">
              <i class="fa-solid fa-user-check"></i>
              <span>${t('blockBtn.references')}</span>
            </button>
            <button class="btn-insert-block" data-type="interests">
              <i class="fa-solid fa-heart"></i>
              <span>${t('blockBtn.interests')}</span>
            </button>
            <button class="btn-insert-block" data-type="volunteering">
              <i class="fa-solid fa-hand-holding-heart"></i>
              <span>${t('blockBtn.volunteering')}</span>
            </button>
            <button class="btn-insert-block" data-type="list">
              <i class="fa-solid fa-list-ul"></i>
              <span>${t('blockBtn.list')}</span>
            </button>
            <button class="btn-insert-block" data-type="checklist">
              <i class="fa-solid fa-list-check"></i>
              <span>${t('blockBtn.checklist')}</span>
            </button>
            <button class="btn-insert-block" data-type="numbered-list">
              <i class="fa-solid fa-list-ol"></i>
              <span>${t('blockBtn.numberedList')}</span>
            </button>
            <button class="btn-insert-block" data-type="hierarchy">
              <i class="fa-solid fa-sitemap"></i>
              <span>${t('blockBtn.hierarchy')}</span>
            </button>
            <button class="btn-insert-block" data-type="table">
              <i class="fa-solid fa-table-cells"></i>
              <span>${t('blockBtn.table')}</span>
            </button>
            <button class="btn-insert-block" data-type="quote">
              <i class="fa-solid fa-quote-right"></i>
              <span>${t('blockBtn.quote')}</span>
            </button>
            <button class="btn-insert-block" data-type="text">
              <i class="fa-solid fa-paragraph"></i>
              <span>${t('blockBtn.text')}</span>
            </button>
            <button class="btn-insert-block" data-type="shape">
              <i class="fa-solid fa-minus"></i>
              <span>${t('blockBtn.shape')}</span>
            </button>
          </div>
        </div>

        <!-- Tab 2: Layouts -->
        <div id="tab-layouts" class="tab-pane ${this.activeTab === 'layouts' ? 'active' : ''}">
          <h4 class="pane-title"><i class="fa-solid fa-table-columns"></i> ${t('sidebar.layoutsTitle')}</h4>
          <p class="pane-desc">${t('sidebar.layoutsDesc')}</p>
          <div class="layout-preset-list">
            ${layoutPresets.map(
              (lp) => `
              <div class="layout-card ${stateManager.getProject().flowPreset === lp.id ? 'active' : ''}" data-preset="${lp.id}">
                <div class="layout-card-icon"><i class="fa-solid ${lp.icon}"></i></div>
                <div class="layout-card-info">
                  <div class="layout-card-title">${lp.name}</div>
                  <div class="layout-card-desc">${lp.desc}</div>
                </div>
              </div>
            `
            ).join('')}
          </div>
          <div style="margin-top: 14px; padding-top: 10px; border-top: 1px dashed var(--border-color);">
            <button id="btn-sidebar-create-new-cv" class="btn btn-secondary-sm" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;">
              <i class="fa-solid fa-file-circle-plus" style="color: var(--primary-accent);"></i> ${t('sidebar.btnCreateNewCv')}
            </button>
          </div>
        </div>

        <!-- Tab 3: Themes & Fonts -->
        <div id="tab-themes" class="tab-pane ${this.activeTab === 'themes' ? 'active' : ''}">
          <h4 class="pane-title"><i class="fa-solid fa-palette"></i> ${t('sidebar.themesTitle')}</h4>
          <div class="theme-palette-grid">
            ${themePresets.map(
              (tp) => `
              <div class="theme-dot-item ${stateManager.getProject().theme.id === tp.id ? 'active' : ''}" data-theme="${tp.id}" title="${tp.name}: ${tp.desc}">
                <div class="theme-dot" style="background: ${tp.primary};"></div>
                <span class="theme-name">${tp.name}</span>
              </div>
            `
            ).join('')}
          </div>

          <div class="custom-color-row">
            <label for="input-custom-hex">${t('sidebar.customColorLabel')}</label>
            <div style="display: flex; align-items: center; gap: 8px;">
              <input type="color" id="input-custom-color" value="${stateManager.getProject().theme.primaryColor}" />
              <input type="text" id="input-custom-hex" class="hex-text-input" value="${stateManager.getProject().theme.primaryColor}" />
            </div>
          </div>

          <div class="divider-line"></div>

          <h4 class="pane-title"><i class="fa-solid fa-font"></i> ${t('sidebar.fontHeadingsTitle')}</h4>
          <select id="select-font-headings" class="pane-select">
            ${fontSystem.renderFontSelectOptionsHtml(currentTheme.fontHeadings)}
          </select>

          <h4 class="pane-title" style="margin-top: 12px;"><i class="fa-solid fa-font"></i> ${t('sidebar.fontBodyTitle')}</h4>
          <select id="select-font-body" class="pane-select">
            ${fontSystem.renderFontSelectOptionsHtml(currentTheme.fontBody)}
          </select>

          <div class="font-system-picker">
            <div class="font-system-input-row">
              <input
                type="text"
                id="sidebar-sys-font-input"
                class="font-system-input"
                list="sidebar-sys-fonts-datalist"
                placeholder="${t('font.searchSystemPlaceholder')}"
              />
              <button id="btn-sidebar-refresh-fonts" class="btn-font-refresh" title="${t('font.refreshSystemTooltip')}">
                <i class="fa-solid fa-rotate"></i>
              </button>
            </div>
            <datalist id="sidebar-sys-fonts-datalist">
              ${fontSystem.renderSystemFontDatalistOptions()}
            </datalist>
            <div class="font-system-actions">
              <button id="btn-sidebar-apply-heading-font" class="btn-font-apply-xs">${t('font.applyToHeadingBtn')}</button>
              <button id="btn-sidebar-apply-body-font" class="btn-font-apply-xs">${t('font.applyToBodyBtn')}</button>
            </div>
          </div>

          <div class="divider-line"></div>

          <h4 class="pane-title"><i class="fa-solid fa-arrows-up-down"></i> ${t('sidebar.spacingTitle')}</h4>
          <div class="pane-slider-group">
            <div class="slider-header">
              <span>${t('sidebar.spacingItem')}</span>
              <span id="val-item-spacing">${stateManager.getProject().theme.spacingItemMargin}px</span>
            </div>
            <input type="range" id="slider-item-spacing" min="4" max="28" value="${stateManager.getProject().theme.spacingItemMargin}" class="pane-slider" />
          </div>

          <div class="pane-slider-group">
            <div class="slider-header">
              <span>${t('sidebar.spacingSection')}</span>
              <span id="val-section-spacing">${stateManager.getProject().theme.spacingSectionMargin}px</span>
            </div>
            <input type="range" id="slider-section-spacing" min="6" max="32" value="${stateManager.getProject().theme.spacingSectionMargin}" class="pane-slider" />
          </div>
        </div>

        <!-- Tab 4: Section Management -->
        <div id="tab-sections" class="tab-pane ${this.activeTab === 'sections' ? 'active' : ''}">
          <h4 class="pane-title"><i class="fa-solid fa-list-check"></i> ${t('sidebar.sectionsTitle')}</h4>
          <p class="pane-desc">${t('sidebar.sectionsDesc')}</p>
          <div id="section-order-list" class="section-order-list">
            <!-- Dynamically populated -->
          </div>
        </div>
      </div>

      <!-- Resizer Handle for drag resizing -->
      <div class="sidebar-resizer-handle" title="${t('sidebar.resizerTooltip')}"></div>
    `;

    this.attachDomListeners();
    this.setupResizer();
    if (this.activeTab === 'sections') {
      this.renderSectionOrderList();
    }
  }

  private setupResizer(): void {
    const resizer = this.element.querySelector('.sidebar-resizer-handle') as HTMLElement;
    if (!resizer) return;

    let isResizing = false;
    let startX = 0;
    let startWidth = this.currentWidth;

    resizer.addEventListener('mousedown', (e: MouseEvent) => {
      if (e.button !== 0 || this.isCollapsed) return;
      e.preventDefault();
      isResizing = true;
      startX = e.clientX;
      startWidth = this.element.getBoundingClientRect().width;

      this.element.style.transition = 'none';
      resizer.classList.add('is-resizing');
      document.body.classList.add('is-col-resizing');

      const onMouseMove = (moveEvent: MouseEvent) => {
        if (!isResizing) return;
        const dx = moveEvent.clientX - startX;
        const newWidth = Math.min(650, Math.max(220, Math.round(startWidth + dx)));
        this.currentWidth = newWidth;
        this.element.style.width = `${newWidth}px`;
      };

      const onMouseUp = () => {
        if (!isResizing) return;
        isResizing = false;
        this.element.style.transition = '';
        resizer.classList.remove('is-resizing');
        document.body.classList.remove('is-col-resizing');
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);

        localStorage.setItem('mycv_sidebar_width', this.currentWidth.toString());
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  private attachDomListeners(): void {
    // Collapse button
    this.element.querySelector('#btn-collapse-sidebar')?.addEventListener('click', () => {
      this.collapse();
    });

    this.element.querySelector('#btn-sidebar-create-new-cv')?.addEventListener('click', () => {
      eventBus.emit('ui:modal-open', { modalId: 'new-project' });
    });

    // Tab switching
    const tabBtns = this.element.querySelectorAll<HTMLButtonElement>('.sidebar-tab-btn');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab') as any;
        if (!tab) return;
        this.activeTab = tab;

        tabBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        this.element.querySelectorAll('.tab-pane').forEach((pane) => pane.classList.remove('active'));
        this.element.querySelector(`#tab-${tab}`)?.classList.add('active');

        if (tab === 'sections') {
          this.renderSectionOrderList();
        }
      });
    });

    // Insert block buttons
    this.element.querySelectorAll('.btn-insert-block').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-type') as BlockType;
        if (type) {
          const newBlock = ElementFactory.createBlock(type);
          stateManager.addBlock(newBlock);
          eventBus.emit('ui:notification', { message: t('sidebar.blockAddedToast', { title: newBlock.title }), type: 'success' });
        }
      });
    });

    // Layout cards
    this.element.querySelectorAll('.layout-card').forEach((card) => {
      card.addEventListener('click', () => {
        const preset = card.getAttribute('data-preset') as any;
        if (preset) {
          this.element.querySelectorAll('.layout-card').forEach((c) => c.classList.remove('active'));
          card.classList.add('active');
          stateManager.setFlowPreset(preset);
          layoutEngine.applyFlowPreset(preset);
        }
      });
    });

    // Theme dots
    this.element.querySelectorAll('.theme-dot-item').forEach((dot) => {
      dot.addEventListener('click', () => {
        const themeId = dot.getAttribute('data-theme');
        if (themeId) {
          this.element.querySelectorAll('.theme-dot-item').forEach((d) => d.classList.remove('active'));
          dot.classList.add('active');
          themeManager.setPresetTheme(themeId);
        }
      });
    });

    // Custom color picker
    const customColorInput = this.element.querySelector('#input-custom-color') as HTMLInputElement;
    const customHexInput = this.element.querySelector('#input-custom-hex') as HTMLInputElement;

    customColorInput?.addEventListener('input', () => {
      customHexInput.value = customColorInput.value;
      themeManager.applyCustomColor(customColorInput.value);
    });

    customHexInput?.addEventListener('change', () => {
      if (/^#[0-9A-Fa-f]{6}$/.test(customHexInput.value)) {
        customColorInput.value = customHexInput.value;
        themeManager.applyCustomColor(customHexInput.value);
      }
    });

    // Font selectors
    const selectHeading = this.element.querySelector('#select-font-headings') as HTMLSelectElement;
    selectHeading?.addEventListener('change', () => {
      themeManager.setFontHeadings(selectHeading.value);
    });

    const selectBody = this.element.querySelector('#select-font-body') as HTMLSelectElement;
    selectBody?.addEventListener('change', () => {
      themeManager.setFontBody(selectBody.value);
    });

    // Quick system font picker & reload button
    const sysFontInput = this.element.querySelector('#sidebar-sys-font-input') as HTMLInputElement;
    this.element.querySelector('#btn-sidebar-refresh-fonts')?.addEventListener('click', async () => {
      const fonts = await themeManager.refreshSystemFonts();
      eventBus.emit('ui:notification', {
        message: t('font.systemFontsRefreshed', { count: fonts.length }),
        type: 'info',
      });
    });

    this.element.querySelector('#btn-sidebar-apply-heading-font')?.addEventListener('click', () => {
      const raw = sysFontInput?.value.trim();
      if (!raw) return;
      themeManager.setFontHeadings(formatSystemFontCss(raw));
    });

    this.element.querySelector('#btn-sidebar-apply-body-font')?.addEventListener('click', () => {
      const raw = sysFontInput?.value.trim();
      if (!raw) return;
      themeManager.setFontBody(formatSystemFontCss(raw));
    });

    // Spacing sliders
    const sliderItem = this.element.querySelector('#slider-item-spacing') as HTMLInputElement;
    const valItem = this.element.querySelector('#val-item-spacing') as HTMLElement;
    sliderItem?.addEventListener('input', () => {
      const val = parseInt(sliderItem.value, 10);
      valItem.textContent = `${val}px`;
      const theme = stateManager.getProject().theme;
      theme.spacingItemMargin = val;
      stateManager.setTheme(theme);
    });

    const sliderSec = this.element.querySelector('#slider-section-spacing') as HTMLInputElement;
    const valSec = this.element.querySelector('#val-section-spacing') as HTMLElement;
    sliderSec?.addEventListener('input', () => {
      const val = parseInt(sliderSec.value, 10);
      valSec.textContent = `${val}px`;
      const theme = stateManager.getProject().theme;
      theme.spacingSectionMargin = val;
      stateManager.setTheme(theme);
    });
  }

  private setupEventBusSubscriptions(): void {
    eventBus.on('ui:toggle-left-sidebar', () => {
      this.toggle();
    });

    // Re-render section list when blocks update
    eventBus.on('state:project-updated', () => {
      if (this.activeTab === 'sections') {
        this.renderSectionOrderList();
      }
    });

    eventBus.on('theme:changed', ({ theme }) => {
      const selectHeading = this.element.querySelector('#select-font-headings') as HTMLSelectElement | null;
      const selectBody = this.element.querySelector('#select-font-body') as HTMLSelectElement | null;
      fontSystem.syncSelectToFont(selectHeading, theme.fontHeadings);
      fontSystem.syncSelectToFont(selectBody, theme.fontBody);
    });

    eventBus.on('state:project-loaded', () => {
      this.render();
    });

    eventBus.on('theme:fonts-updated', () => {
      this.render();
    });

    eventBus.on('i18n:language-changed', () => {
      this.render();
    });
  }

  private renderSectionOrderList(): void {
    const listEl = this.element.querySelector('#section-order-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    const blocks = stateManager.getProject().blocks;
    blocks.forEach((block, idx) => {
      const row = document.createElement('div');
      row.className = `section-order-row ${block.visible ? '' : 'is-hidden'}`;
      row.innerHTML = `
        <div class="row-left">
          <i class="fa-solid ${block.icon || 'fa-star'} row-icon"></i>
          <span class="row-title">${block.title}</span>
          <span class="row-col-badge">${block.column === 'left' ? t('sidebar.colLeft') : block.column === 'right' ? t('sidebar.colRight') : t('sidebar.colFull')}</span>
        </div>
        <div class="row-actions">
          <button class="btn-order-action btn-move-up" title="${t('sidebar.moveUpTooltip')}" ${idx === 0 ? 'disabled' : ''}><i class="fa-solid fa-chevron-up"></i></button>
          <button class="btn-order-action btn-move-down" title="${t('sidebar.moveDownTooltip')}" ${idx === blocks.length - 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-down"></i></button>
          <button class="btn-order-action btn-toggle-vis" title="${block.visible ? t('sidebar.hideSectionTooltip') : t('sidebar.showSectionTooltip')}">
            <i class="fa-solid ${block.visible ? 'fa-eye' : 'fa-eye-slash'}"></i>
          </button>
        </div>
      `;

      row.querySelector('.btn-move-up')?.addEventListener('click', () => {
        if (idx > 0) {
          const temp = blocks[idx];
          blocks[idx] = blocks[idx - 1];
          blocks[idx - 1] = temp;
          stateManager.reorderBlocks(blocks);
          this.renderSectionOrderList();
        }
      });

      row.querySelector('.btn-move-down')?.addEventListener('click', () => {
        if (idx < blocks.length - 1) {
          const temp = blocks[idx];
          blocks[idx] = blocks[idx + 1];
          blocks[idx + 1] = temp;
          stateManager.reorderBlocks(blocks);
          this.renderSectionOrderList();
        }
      });

      row.querySelector('.btn-toggle-vis')?.addEventListener('click', () => {
        block.visible = !block.visible;
        stateManager.updateBlock(block);
        this.renderSectionOrderList();
      });

      listEl.appendChild(row);
    });
  }
}
