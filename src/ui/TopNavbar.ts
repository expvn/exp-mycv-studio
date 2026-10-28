import { stateManager } from '../systems/core/StateManager';
import { historyManager } from '../systems/history/HistoryManager';
import { projectManager } from '../systems/persistence/ProjectManager';
import { exportEngine } from '../systems/export/ExportEngine';
import { canvasEngine } from '../systems/canvas/CanvasEngine';
import { eventBus } from '../systems/core/EventBus';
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
    this.setupListeners();
  }

  public getElement(): HTMLElement {
    return this.element;
  }

  private render(): void {
    const project = stateManager.getProject();

    this.element.innerHTML = `
      <div class="topbar-left">
        <div class="app-brand" title="EXP MyCV Studio v1.7.1 - Professional CV Creator">
          <div class="brand-logo"><i class="fa-solid fa-file-invoice"></i></div>
          <div class="brand-text">
            <span class="brand-name">EXP MyCV <span class="brand-badge">v1.7.1</span></span>
            <span class="brand-sub">Professional CV Creator</span>
          </div>
        </div>

        <div class="topbar-divider"></div>

        <div class="project-title-container" title="Nhấp để đổi tên dự án CV">
          <i class="fa-solid fa-pen-nib"></i>
          <input type="text" id="project-name-input" class="project-name-input" value="${project.name || 'CV_Cua_Toi'}" spellcheck="false" />
        </div>

        <div class="topbar-divider"></div>

        <div class="topbar-panel-toggles">
          <button id="btn-toggle-left-panel" class="btn-icon" title="Ẩn/Hiện thanh công cụ bên trái">
            <i class="fa-solid fa-bars-staggered"></i>
          </button>
          <button id="btn-toggle-right-panel" class="btn-icon" title="Ẩn/Hiện bảng thuộc tính bên phải">
            <i class="fa-solid fa-sliders"></i>
          </button>
        </div>
      </div>

      <div class="topbar-center">
        <!-- Layout Mode Toggle (Flow vs Freeform) -->
        <div class="mode-toggle-group">
          <button id="btn-mode-flow" class="btn-toggle ${project.layoutMode === 'flow' ? 'active' : ''}" title="Chế độ Bố cục Cột Thông minh">
            <i class="fa-solid fa-table-columns"></i> Bố cục Cột
          </button>
          <button id="btn-mode-freeform" class="btn-toggle ${project.layoutMode === 'freeform' ? 'active' : ''}" title="Chế độ Tự do (Figma / Illustrator Canvas)">
            <i class="fa-solid fa-shapes"></i> Tự do (Canvas)
          </button>
        </div>

        <div class="topbar-divider"></div>

        <!-- Page Preset Selector -->
        <div class="page-size-selector" title="Chọn khổ trang CV">
          <i class="fa-solid fa-file"></i>
          <select id="select-page-preset" class="topbar-select">
            <option value="A4" ${project.pageDimensions.preset === 'A4' ? 'selected' : ''}>Khổ A4 (210×297mm)</option>
            <option value="Letter" ${project.pageDimensions.preset === 'Letter' ? 'selected' : ''}>Khổ Letter (8.5×11")</option>
            <option value="A5" ${project.pageDimensions.preset === 'A5' ? 'selected' : ''}>Khổ A5 (148×210mm)</option>
            <option value="A3" ${project.pageDimensions.preset === 'A3' ? 'selected' : ''}>Khổ A3 (297×420mm)</option>
            <option value="Custom" ${project.pageDimensions.preset === 'Custom' ? 'selected' : ''}>Tùy chỉnh (Kéo thả)</option>
          </select>
        </div>

        <!-- Illustrator Artboard Resize Tool Button -->
        <button id="btn-toggle-artboard-resize" class="btn-icon ${stateManager.isArtboardResizeActive() ? 'active' : ''}" title="Bật/Tắt công cụ kéo thả cỡ trang (Artboard Tool giống Illustrator)">
          <i class="fa-solid fa-crop-simple"></i>
        </button>

        <div class="topbar-divider"></div>

        <!-- Undo / Redo -->
        <div class="undo-redo-group">
          <button id="btn-undo" class="btn-icon" title="Hoàn tác (Ctrl+Z)" disabled>
            <i class="fa-solid fa-rotate-left"></i>
          </button>
          <button id="btn-redo" class="btn-icon" title="Làm lại (Ctrl+Y)" disabled>
            <i class="fa-solid fa-rotate-right"></i>
          </button>
        </div>

        <div class="topbar-divider"></div>

        <!-- Zoom Controls -->
        <div class="zoom-controls">
          <button id="btn-zoom-out" class="btn-icon-sm" title="Thu nhỏ (Ctrl + Cuộn chuột)"><i class="fa-solid fa-minus"></i></button>
          <span id="zoom-level-text" class="zoom-text">100%</span>
          <button id="btn-zoom-in" class="btn-icon-sm" title="Phóng to (Ctrl + Cuộn chuột)"><i class="fa-solid fa-plus"></i></button>
          <button id="btn-zoom-fit" class="btn-icon-sm" title="Vừa màn hình"><i class="fa-solid fa-expand"></i></button>
        </div>
      </div>

      <div class="topbar-right">
        <!-- New Project / Create CV -->
        <button id="btn-new-project" class="btn btn-create-cv" title="Tạo CV mới từ mẫu chuyên nghiệp hoặc trang trống">
          <i class="fa-solid fa-file-circle-plus"></i> Tạo CV
        </button>

        <!-- Open Project -->
        <button id="btn-open-project" class="btn btn-secondary-flat" title="Mở dự án đã lưu hoặc nhập file">
          <i class="fa-solid fa-folder-open"></i> Mở dự án
        </button>

        <!-- Save Project -->
        <button id="btn-save-project" class="btn btn-secondary-flat" title="Lưu dự án CV vào thư mục cạnh ứng dụng">
          <i class="fa-solid fa-floppy-disk"></i> Lưu dự án
        </button>

        <!-- Print -->
        <button id="btn-print-cv" class="btn btn-secondary-flat" title="In trực tiếp hoặc xem trước in">
          <i class="fa-solid fa-print"></i> In CV
        </button>

        <!-- Export PDF -->
        <button id="btn-export-pdf" class="btn btn-primary-gradient" title="Xuất file PDF chuyên nghiệp">
          <i class="fa-solid fa-file-pdf"></i> Xuất PDF
        </button>
      </div>
    `;

    this.btnUndo = this.element.querySelector('#btn-undo') as HTMLButtonElement;
    this.btnRedo = this.element.querySelector('#btn-redo') as HTMLButtonElement;

    // Panel Toggle Buttons
    this.element.querySelector('#btn-toggle-left-panel')?.addEventListener('click', () => {
      eventBus.emit('ui:toggle-left-sidebar', {});
    });

    this.element.querySelector('#btn-toggle-right-panel')?.addEventListener('click', () => {
      eventBus.emit('ui:toggle-right-inspector', {});
    });
    this.zoomLevelEl = this.element.querySelector('#zoom-level-text') as HTMLElement;
    this.projectNameInput = this.element.querySelector('#project-name-input') as HTMLInputElement;
  }

  private setupListeners(): void {
    // Project Name change
    this.projectNameInput.addEventListener('change', () => {
      const name = this.projectNameInput.value.trim() || 'CV_Cua_Toi';
      stateManager.setProjectName(name);
    });

    // Undo / Redo buttons
    this.btnUndo.addEventListener('click', () => historyManager.undo());
    this.btnRedo.addEventListener('click', () => historyManager.redo());

    eventBus.on('history:can-undo-changed', ({ canUndo }) => {
      this.btnUndo.disabled = !canUndo;
    });

    eventBus.on('history:can-redo-changed', ({ canRedo }) => {
      this.btnRedo.disabled = !canRedo;
    });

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

    eventBus.on('layout:mode-changed', ({ mode }) => {
      if (mode === 'flow') {
        btnFlow?.classList.add('active');
        btnFreeform?.classList.remove('active');
      } else {
        btnFreeform?.classList.add('active');
        btnFlow?.classList.remove('active');
      }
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
      if (isActive) {
        pageSelect.value = 'Custom';
        eventBus.emit('ui:notification', {
          message: 'Đã bật Công cụ kéo kích thước trang (kéo các tay cầm viền để đổi cỡ trang)',
          type: 'info',
        });
      }
    });

    eventBus.on('canvas:artboard-resize-active', ({ active }) => {
      btnArtboard?.classList.toggle('active', active);
    });

    // Zoom Buttons
    this.element.querySelector('#btn-zoom-in')?.addEventListener('click', () => canvasEngine.zoomIn());
    this.element.querySelector('#btn-zoom-out')?.addEventListener('click', () => canvasEngine.zoomOut());
    this.element.querySelector('#btn-zoom-fit')?.addEventListener('click', () => canvasEngine.fitToScreen());

    eventBus.on('canvas:zoom-changed', ({ zoom }) => {
      this.zoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
    });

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

    // Sync project name and settings if loaded
    eventBus.on('state:project-loaded', ({ project }) => {
      this.projectNameInput.value = project.name || 'CV_Cua_Toi';
      pageSelect.value = project.pageDimensions.preset || 'A4';
      this.element.querySelector('#btn-mode-flow')?.classList.toggle('active', project.layoutMode === 'flow');
      this.element.querySelector('#btn-mode-freeform')?.classList.toggle('active', project.layoutMode === 'freeform');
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
