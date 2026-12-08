import { stateManager } from '../systems/core/StateManager';
import { historyManager } from '../systems/history/HistoryManager';
import { projectManager } from '../systems/persistence/ProjectManager';
import { exportEngine } from '../systems/export/ExportEngine';
import { canvasEngine } from '../systems/canvas/CanvasEngine';
import { eventBus } from '../systems/core/EventBus';
import { i18nManager, t } from '../systems/i18n/I18nManager';
import { SupportedLanguage } from '../systems/i18n/types';
import { PageSizePreset, PageDimensions } from '../types/canvas';

export class TopNavbar {
  private element: HTMLElement;
  private btnUndo!: HTMLButtonElement;
  private btnRedo!: HTMLButtonElement;
  private zoomLevelEl!: HTMLElement;
  private projectNameInput!: HTMLInputElement;

  constructor() {
    this.element = document.createElement('header');
    this.element.className = 'app-topbar';
    this.render();
    this.setupEventBusSubscriptions();
  }

  public getElement(): HTMLElement {
    return this.element;
  }

  private render(): void {
    const project = stateManager.getProject();

    this.element.innerHTML = `
      <div class="topbar-left">
        <div class="app-brand" title="${t('topbar.brandTooltip', { version: 'v1.9.2' })}">
          <div class="brand-logo"><i class="fa-solid fa-file-invoice"></i></div>
          <div class="brand-text">
            <span class="brand-name">EXP MyCV <span class="brand-badge">v1.9.2</span></span>
            <span class="brand-sub">${t('app.tagline')}</span>
          </div>
        </div>

        <div class="topbar-divider"></div>

        <div class="project-title-container" title="${t('topbar.projectTitleTooltip')}">
          <i class="fa-solid fa-pen-nib"></i>
          <input type="text" id="project-name-input" class="project-name-input" value="${project.name || t('topbar.defaultProjectName')}" spellcheck="false" />
        </div>

        <div class="topbar-divider"></div>

        <div class="topbar-panel-toggles">
          <button id="btn-toggle-left-panel" class="btn-icon" title="${t('topbar.toggleLeftTooltip')}">
            <i class="fa-solid fa-bars-staggered"></i>
          </button>
          <button id="btn-toggle-right-panel" class="btn-icon" title="${t('topbar.toggleRightTooltip')}">
            <i class="fa-solid fa-sliders"></i>
          </button>
        </div>
      </div>

      <div class="topbar-center">
        <!-- Layout Mode Toggle (Flow vs Freeform) -->
        <div class="mode-toggle-group">
          <button id="btn-mode-flow" class="btn-toggle ${project.layoutMode === 'flow' ? 'active' : ''}" title="${t('topbar.modeFlowTooltip')}">
            <i class="fa-solid fa-table-columns"></i> ${t('topbar.modeFlow')}
          </button>
          <button id="btn-mode-freeform" class="btn-toggle ${project.layoutMode === 'freeform' ? 'active' : ''}" title="${t('topbar.modeFreeformTooltip')}">
            <i class="fa-solid fa-shapes"></i> ${t('topbar.modeFreeform')}
          </button>
        </div>

        <div class="topbar-divider"></div>

        <!-- Page Preset Selector -->
        <div class="page-size-selector" title="${t('topbar.pagePresetTooltip')}">
          <i class="fa-solid fa-file"></i>
          <select id="select-page-preset" class="topbar-select">
            <option value="A4" ${project.pageDimensions.preset === 'A4' ? 'selected' : ''}>${t('topbar.presetA4')}</option>
            <option value="Letter" ${project.pageDimensions.preset === 'Letter' ? 'selected' : ''}>${t('topbar.presetLetter')}</option>
            <option value="A5" ${project.pageDimensions.preset === 'A5' ? 'selected' : ''}>${t('topbar.presetA5')}</option>
            <option value="A3" ${project.pageDimensions.preset === 'A3' ? 'selected' : ''}>${t('topbar.presetA3')}</option>
            <option value="Custom" ${project.pageDimensions.preset === 'Custom' ? 'selected' : ''}>${t('topbar.presetCustom')}</option>
          </select>
        </div>

        <!-- Illustrator Artboard Resize Tool Button -->
        <button id="btn-toggle-artboard-resize" class="btn-icon ${stateManager.isArtboardResizeActive() ? 'active' : ''}" title="${t('topbar.artboardTooltip')}">
          <i class="fa-solid fa-crop-simple"></i>
        </button>

        <div class="topbar-divider"></div>

        <!-- Undo / Redo -->
        <div class="undo-redo-group">
          <button id="btn-undo" class="btn-icon" title="${t('topbar.undoTooltip')}" ${!historyManager.canUndo() ? 'disabled' : ''}>
            <i class="fa-solid fa-rotate-left"></i>
          </button>
          <button id="btn-redo" class="btn-icon" title="${t('topbar.redoTooltip')}" ${!historyManager.canRedo() ? 'disabled' : ''}>
            <i class="fa-solid fa-rotate-right"></i>
          </button>
        </div>

        <div class="topbar-divider"></div>

        <!-- Zoom Controls -->
        <div class="zoom-controls">
          <button id="btn-zoom-out" class="btn-icon-sm" title="${t('topbar.zoomOutTooltip')}"><i class="fa-solid fa-minus"></i></button>
          <span id="zoom-level-text" class="zoom-text">${Math.round(stateManager.getZoom() * 100)}%</span>
          <button id="btn-zoom-in" class="btn-icon-sm" title="${t('topbar.zoomInTooltip')}"><i class="fa-solid fa-plus"></i></button>
          <button id="btn-zoom-fit" class="btn-icon-sm" title="${t('topbar.zoomFitTooltip')}"><i class="fa-solid fa-expand"></i></button>
        </div>
      </div>

      <div class="topbar-right">
        <!-- Language Selector -->
        <div class="lang-selector" title="${t('topbar.langTooltip')}">
          <i class="fa-solid fa-globe"></i>
          <select id="select-app-lang" class="topbar-select">
            ${i18nManager.getAvailableLanguages().map(
              (lang) => `<option value="${lang.code}" ${i18nManager.getLanguage() === lang.code ? 'selected' : ''}>${lang.shortCode} · ${lang.nativeName}</option>`
            ).join('')}
          </select>
        </div>

        <!-- New Project / Create CV -->
        <button id="btn-new-project" class="btn btn-create-cv" title="${t('topbar.newCvTooltip')}">
          <i class="fa-solid fa-file-circle-plus"></i> ${t('topbar.newCv')}
        </button>

        <!-- Open Project -->
        <button id="btn-open-project" class="btn btn-secondary-flat" title="${t('topbar.openProjectTooltip')}">
          <i class="fa-solid fa-folder-open"></i> ${t('topbar.openProject')}
        </button>

        <!-- Save Project -->
        <button id="btn-save-project" class="btn btn-secondary-flat" title="${t('topbar.saveProjectTooltip')}">
          <i class="fa-solid fa-floppy-disk"></i> ${t('topbar.saveProject')}
        </button>

        <!-- Print -->
        <button id="btn-print-cv" class="btn btn-secondary-flat" title="${t('topbar.printCvTooltip')}">
          <i class="fa-solid fa-print"></i> ${t('topbar.printCv')}
        </button>

        <!-- Export PDF -->
        <button id="btn-export-pdf" class="btn btn-primary-gradient" title="${t('topbar.exportPdfTooltip')}">
          <i class="fa-solid fa-file-pdf"></i> ${t('topbar.exportPdf')}
        </button>
      </div>
    `;

    this.btnUndo = this.element.querySelector('#btn-undo') as HTMLButtonElement;
    this.btnRedo = this.element.querySelector('#btn-redo') as HTMLButtonElement;
    this.zoomLevelEl = this.element.querySelector('#zoom-level-text') as HTMLElement;
    this.projectNameInput = this.element.querySelector('#project-name-input') as HTMLInputElement;

    this.attachDomListeners();
  }

  private attachDomListeners(): void {
    // Panel Toggle Buttons
    this.element.querySelector('#btn-toggle-left-panel')?.addEventListener('click', () => {
      eventBus.emit('ui:toggle-left-sidebar', {});
    });

    this.element.querySelector('#btn-toggle-right-panel')?.addEventListener('click', () => {
      eventBus.emit('ui:toggle-right-inspector', {});
    });

    // Language Selector
    const langSelect = this.element.querySelector('#select-app-lang') as HTMLSelectElement;
    langSelect?.addEventListener('change', () => {
      const lang = langSelect.value as SupportedLanguage;
      i18nManager.setLanguage(lang);
    });

    // Project Name change
    this.projectNameInput?.addEventListener('change', () => {
      const name = this.projectNameInput.value.trim() || t('topbar.defaultProjectName');
      stateManager.setProjectName(name);
    });

    // Undo / Redo buttons
    this.btnUndo?.addEventListener('click', () => historyManager.undo());
    this.btnRedo?.addEventListener('click', () => historyManager.redo());

    // Layout Mode Buttons
    const btnFlow = this.element.querySelector('#btn-mode-flow');
    const btnFreeform = this.element.querySelector('#btn-mode-freeform');

    btnFlow?.addEventListener('click', () => {
      btnFlow.classList.add('active');
      btnFreeform?.classList.remove('active');
      stateManager.setLayoutMode('flow');
    });

    btnFreeform?.addEventListener('click', () => {
      btnFreeform.classList.add('active');
      btnFlow?.classList.remove('active');
      stateManager.setLayoutMode('freeform');
    });

    // Page preset selector
    const pageSelect = this.element.querySelector('#select-page-preset') as HTMLSelectElement;
    pageSelect?.addEventListener('change', () => {
      const preset = pageSelect.value as PageSizePreset;
      this.changePagePreset(preset);
    });

    // Artboard interactive resize button
    const btnArtboard = this.element.querySelector('#btn-toggle-artboard-resize');
    btnArtboard?.addEventListener('click', () => {
      const isActive = !stateManager.isArtboardResizeActive();
      stateManager.setArtboardResizeActive(isActive);
      btnArtboard.classList.toggle('active', isActive);
      if (isActive && pageSelect) {
        pageSelect.value = 'Custom';
        eventBus.emit('ui:notification', {
          message: t('topbar.artboardActivatedToast'),
          type: 'info',
        });
      }
    });

    // Zoom Buttons
    this.element.querySelector('#btn-zoom-in')?.addEventListener('click', () => canvasEngine.zoomIn());
    this.element.querySelector('#btn-zoom-out')?.addEventListener('click', () => canvasEngine.zoomOut());
    this.element.querySelector('#btn-zoom-fit')?.addEventListener('click', () => canvasEngine.fitToScreen());

    // Project Actions
    this.element.querySelector('#btn-new-project')?.addEventListener('click', () => {
      eventBus.emit('ui:modal-open', { modalId: 'new-project' });
    });

    this.element.querySelector('#btn-save-project')?.addEventListener('click', () => {
      projectManager.saveProject(this.projectNameInput.value);
    });

    this.element.querySelector('#btn-open-project')?.addEventListener('click', () => {
      eventBus.emit('ui:modal-open', { modalId: 'open-project' });
    });

    this.element.querySelector('#btn-print-cv')?.addEventListener('click', () => {
      exportEngine.printCV();
    });

    this.element.querySelector('#btn-export-pdf')?.addEventListener('click', () => {
      exportEngine.exportToPdf();
    });
  }

  private setupEventBusSubscriptions(): void {
    eventBus.on('history:can-undo-changed', ({ canUndo }) => {
      if (this.btnUndo) this.btnUndo.disabled = !canUndo;
    });

    eventBus.on('history:can-redo-changed', ({ canRedo }) => {
      if (this.btnRedo) this.btnRedo.disabled = !canRedo;
    });

    eventBus.on('layout:mode-changed', ({ mode }) => {
      const btnFlow = this.element.querySelector('#btn-mode-flow');
      const btnFreeform = this.element.querySelector('#btn-mode-freeform');
      if (mode === 'flow') {
        btnFlow?.classList.add('active');
        btnFreeform?.classList.remove('active');
      } else {
        btnFreeform?.classList.add('active');
        btnFlow?.classList.remove('active');
      }
    });

    eventBus.on('canvas:artboard-resize-active', ({ active }) => {
      this.element.querySelector('#btn-toggle-artboard-resize')?.classList.toggle('active', active);
    });

    eventBus.on('canvas:zoom-changed', ({ zoom }) => {
      if (this.zoomLevelEl) {
        this.zoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
      }
    });

    // Sync project name and settings if loaded
    eventBus.on('state:project-loaded', ({ project }) => {
      if (this.projectNameInput) {
        this.projectNameInput.value = project.name || t('topbar.defaultProjectName');
      }
      const pageSelect = this.element.querySelector('#select-page-preset') as HTMLSelectElement | null;
      if (pageSelect) {
        pageSelect.value = project.pageDimensions.preset || 'A4';
      }
      this.element.querySelector('#btn-mode-flow')?.classList.toggle('active', project.layoutMode === 'flow');
      this.element.querySelector('#btn-mode-freeform')?.classList.toggle('active', project.layoutMode === 'freeform');
    });

    eventBus.on('i18n:language-changed', () => {
      this.render();
    });
  }

  private changePagePreset(preset: PageSizePreset): void {
    const currentDims = stateManager.getProject().pageDimensions;
    let widthMm = 210;
    let heightMm = 297;

    switch (preset) {
      case 'A4':
        widthMm = 210;
        heightMm = 297;
        break;
      case 'Letter':
        widthMm = 215.9;
        heightMm = 279.4;
        break;
      case 'A5':
        widthMm = 148;
        heightMm = 210;
        break;
      case 'A3':
        widthMm = 297;
        heightMm = 420;
        break;
      case 'Custom':
        // Keep current custom dimensions
        widthMm = currentDims.widthMm;
        heightMm = currentDims.heightMm;
        break;
    }

    const mmToPx = 96 / 25.4;
    const newDims: PageDimensions = {
      preset,
      widthMm,
      heightMm,
      widthPx: Math.round(widthMm * mmToPx),
      heightPx: Math.round(heightMm * mmToPx),
      marginsMm: currentDims.marginsMm,
    };

    stateManager.setPageDimensions(newDims);
  }
}
