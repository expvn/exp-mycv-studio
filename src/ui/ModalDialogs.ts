import { projectManager, ProjectSummary } from '../systems/persistence/ProjectManager';
import { stateManager } from '../systems/core/StateManager';
import { eventBus } from '../systems/core/EventBus';
import { TEMPLATES } from '../data/templates';
import { getLocalizedThemePresets } from '../systems/theme/ThemeManager';
import { PageSizePreset, LayoutMode, PageDimensions } from '../types/canvas';
import { canvasEngine } from '../systems/canvas/CanvasEngine';
import { ElementFactory } from '../systems/elements/ElementFactory';
import { t } from '../systems/i18n/I18nManager';

const TEMPLATE_CATEGORY_KEY_MAP: Record<string, string> = {
  'Công nghệ thông tin': 'tplCat.tech',
  'Thiết kế & Sáng tạo': 'tplCat.design',
  'Marketing & Truyền thông': 'tplCat.marketing',
  'Tài chính & Ngân hàng': 'tplCat.finance',
  'Kỹ thuật & Sản xuất': 'tplCat.engineering',
  'Nhân sự & Hành chính': 'tplCat.hr',
  'Vận tải & Chuỗi cung ứng': 'tplCat.supplyChain',
  'Quản lý & Dự án': 'tplCat.management',
  'Y tế & Dược phẩm': 'tplCat.pharma',
  'Kiến trúc & Xây dựng': 'tplCat.architecture',
  'Luật & Pháp chế': 'tplCat.legal',
  'Thực tập sinh & Fresher': 'tplCat.fresher',
  'Tùy biến tự do': 'tplCat.blank',
};

export class ModalDialogs {
  private container: HTMLElement;
  private activeModalId: string | null = null;
  private activeModalData: any = null;

  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'app-modals-container';
    this.setupListeners();
  }

  public getElement(): HTMLElement {
    return this.container;
  }

  private setupListeners(): void {
    eventBus.on('ui:modal-open', ({ modalId, data }) => {
      this.openModal(modalId, data);
    });

    eventBus.on('ui:modal-close', () => {
      this.closeModal();
    });

    eventBus.on('ui:notification', ({ message, type }) => {
      this.showToast(message, type || 'info');
    });

    eventBus.on('i18n:language-changed', () => {
      if (this.activeModalId) {
        this.openModal(this.activeModalId, this.activeModalData);
      }
    });
  }

  public closeModal(): void {
    this.activeModalId = null;
    this.activeModalData = null;
    this.container.innerHTML = '';
  }

  private openModal(modalId: string, data?: any): void {
    this.closeModal();
    this.activeModalId = modalId;
    this.activeModalData = data;

    switch (modalId) {
      case 'new-project':
        this.renderNewProjectModal();
        break;
      case 'open-project':
        this.renderOpenProjectModal();
        break;
      case 'avatar-upload':
        this.renderAvatarModal();
        break;
      default:
        console.warn('Unknown modal id:', modalId);
    }
  }

  /**
   * Modal: Tạo Dự Án CV Mới (Từ mẫu có sẵn hoặc Trang trắng)
   */
  private renderNewProjectModal(): void {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';

    const uniqueCategories = Array.from(new Set(TEMPLATES.map((tpl) => tpl.category))).filter((c) => c !== 'Tùy biến tự do');
    const localizedThemes = getLocalizedThemePresets();
    const getCategoryLabel = (rawCat: string): string => {
      const key = TEMPLATE_CATEGORY_KEY_MAP[rawCat];
      return key ? t(key) : rawCat;
    };

    modal.innerHTML = `
      <div class="modal-card modal-card-xl">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div class="modal-header-icon" style="background: #EFF6FF; color: #2563EB; width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 16px;">
              <i class="fa-solid fa-file-circle-plus"></i>
            </div>
            <div>
              <h3 style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">${t('modal.newProjTitle')}</h3>
              <p style="margin: 2px 0 0; font-size: 11.5px; color: #64748B;">${t('modal.newProjSubtitle')}</p>
            </div>
          </div>
          <button class="btn-close-modal">&times;</button>
        </div>

        <div class="modal-tabs-header">
          <button class="modal-tab-btn active" data-tab="tab-templates">
            <i class="fa-solid fa-layer-group"></i> ${t('modal.tabTemplates', { count: TEMPLATES.length })}
          </button>
          <button class="modal-tab-btn" data-tab="tab-blank">
            <i class="fa-solid fa-file"></i> ${t('modal.tabBlank')}
          </button>
        </div>

        <div class="modal-body modal-body-scrollable">
          <!-- Tab 1: Template Selection -->
          <div id="tab-templates" class="modal-tab-pane active">
            <div class="template-filter-bar">
              <span class="filter-label"><i class="fa-solid fa-filter"></i> ${t('modal.filterIndustry')}</span>
              <button class="tpl-filter-pill active" data-filter="all">${t('modal.filterAll', { count: TEMPLATES.length })}</button>
              ${uniqueCategories.map((cat) => `<button class="tpl-filter-pill" data-filter="${cat}">${getCategoryLabel(cat)}</button>`).join('')}
            </div>

            <div class="templates-grid">
              ${TEMPLATES.map((tpl) => {
                const tplName = t(`tpl.${tpl.id}.name`);
                const tplSubtitle = t(`tpl.${tpl.id}.subtitle`);
                const tplBadge = t(`tpl.${tpl.id}.badge`);
                const tplDesc = t(`tpl.${tpl.id}.desc`);
                const tplCatLabel = getCategoryLabel(tpl.category);
                return `
                <div class="template-card" data-category="${tpl.category}" data-id="${tpl.id}">
                  <div class="template-card-top" style="border-top: 3px solid ${tpl.accentColor};">
                    <div class="tpl-card-header">
                      <div class="tpl-icon" style="background: ${tpl.accentColor}18; color: ${tpl.accentColor};">
                        <i class="fa-solid ${tpl.icon}"></i>
                      </div>
                      <span class="tpl-badge" style="background: ${tpl.accentColor}18; color: ${tpl.accentColor};">${tplBadge}</span>
                    </div>
                    <h4 class="tpl-title">${tplName}</h4>
                    <div class="tpl-subtitle">${tplSubtitle}</div>
                    <p class="tpl-desc">${tplDesc}</p>
                    <div class="tpl-tags">
                      ${tpl.tags.map((tag) => `<span class="tpl-tag-chip">${tag}</span>`).join('')}
                    </div>
                  </div>
                  <div class="template-card-footer">
                    <span class="tpl-category-tag"><i class="fa-solid fa-tag"></i> ${tplCatLabel}</span>
                    <button class="btn btn-primary-sm btn-use-template" data-id="${tpl.id}">
                      <i class="fa-solid fa-check"></i> ${t('modal.useTemplateBtn')}
                    </button>
                  </div>
                </div>
              `;
              }).join('')}
            </div>
          </div>

          <!-- Tab 2: Blank Canvas Creation Form -->
          <div id="tab-blank" class="modal-tab-pane">
            <div class="blank-cv-form-container">
              <div class="form-row-2">
                <div class="form-group-sm">
                  <label for="new-cv-name">${t('modal.blankProjName')} <span style="color: #EF4444;">*</span></label>
                  <input type="text" id="new-cv-name" class="modal-input" value="${t('topbar.defaultProjectName')}_${new Date().getFullYear()}" placeholder="${t('modal.blankProjNamePlaceholder')}" />
                </div>
                <div class="form-group-sm">
                  <label for="new-cv-fullname">${t('modal.blankFullName')}</label>
                  <input type="text" id="new-cv-fullname" class="modal-input" value="${t('modal.blankFullNameDefault')}" placeholder="${t('modal.blankFullNamePlaceholder')}" />
                </div>
              </div>

              <div class="form-row-2" style="margin-top: 12px;">
                <div class="form-group-sm">
                  <label for="new-cv-jobtitle">${t('modal.blankJobTitle')}</label>
                  <input type="text" id="new-cv-jobtitle" class="modal-input" value="${t('modal.blankJobTitleDefault')}" placeholder="${t('modal.blankJobTitlePlaceholder')}" />
                </div>
                <div class="form-group-sm">
                  <label for="new-cv-page-preset">${t('modal.blankPagePreset')}</label>
                  <select id="new-cv-page-preset" class="modal-select">
                    <option value="A4" selected>${t('modal.blankA4Option')}</option>
                    <option value="Letter">${t('modal.blankLetterOption')}</option>
                    <option value="A5">${t('modal.blankA5Option')}</option>
                    <option value="A3">${t('modal.blankA3Option')}</option>
                  </select>
                </div>
              </div>

              <div class="form-row-2" style="margin-top: 12px;">
                <div class="form-group-sm">
                  <label for="new-cv-layout-mode">${t('modal.blankLayoutMode')}</label>
                  <select id="new-cv-layout-mode" class="modal-select">
                    <option value="flow" selected>${t('modal.blankFlowOption')}</option>
                    <option value="freeform">${t('modal.blankFreeformOption')}</option>
                  </select>
                </div>
                <div class="form-group-sm">
                  <label>${t('modal.blankThemeLabel')}</label>
                  <div class="theme-swatch-picker" id="new-cv-theme-picker">
                    ${localizedThemes.map((p, idx) => `
                      <label class="theme-swatch-item ${idx === 0 ? 'selected' : ''}" title="${p.name} - ${p.desc}">
                        <input type="radio" name="new-cv-theme" value="${p.id}" ${idx === 0 ? 'checked' : ''} style="display: none;" />
                        <span class="swatch-circle" style="background: ${p.primary};"></span>
                        <span class="swatch-name">${p.name}</span>
                      </label>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="blank-notice-box" style="margin-top: 16px;">
                <i class="fa-solid fa-circle-info"></i>
                <p>${t('modal.blankNotice')}</p>
              </div>

              <div style="margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px;">
                <button class="btn btn-secondary btn-close-modal">${t('modal.cancelBtn')}</button>
                <button id="btn-submit-create-blank" class="btn btn-create-cv" style="padding: 8px 18px; font-size: 13px;">
                  <i class="fa-solid fa-check"></i> ${t('modal.createBlankBtn')}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer" style="display: flex; justify-content: space-between; align-items: center;">
          <div style="font-size: 11.5px; color: var(--text-light);">
            <i class="fa-solid fa-lightbulb" style="color: #F59E0B;"></i> ${t('modal.tipSaveProject')}
          </div>
          <button class="btn btn-secondary btn-close-modal">${t('modal.closeBtn')}</button>
        </div>
      </div>
    `;

    modal.querySelectorAll('.btn-close-modal').forEach((btn) => {
      btn.addEventListener('click', () => this.closeModal());
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeModal();
    });

    // Tab switcher
    modal.querySelectorAll('.modal-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        modal.querySelectorAll('.modal-tab-btn').forEach((b) => b.classList.remove('active'));
        modal.querySelectorAll('.modal-tab-pane').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        modal.querySelector(`#${targetTab}`)?.classList.add('active');
      });
    });

    // Category filter pills
    modal.querySelectorAll('.tpl-filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const filter = pill.getAttribute('data-filter');
        modal.querySelectorAll('.tpl-filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');

        modal.querySelectorAll<HTMLElement>('.template-card').forEach((card) => {
          const cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });

    // Template selection actions
    const applyTemplate = (tplId: string) => {
      const template = TEMPLATES.find((tpl) => tpl.id === tplId);
      if (!template) return;

      const localizedName = t(`tpl.${template.id}.name`);
      if (confirm(t('modal.confirmUseTemplate', { name: localizedName }))) {
        const clonedProj = JSON.parse(JSON.stringify(template.project));
        if (Array.isArray(clonedProj.blocks)) {
          clonedProj.blocks = clonedProj.blocks.map((blk: any) => ({
            ...blk,
            title: ElementFactory.isDefaultTitleForType(blk.type, blk.title)
              ? ElementFactory.getDefaultTitle(blk.type)
              : blk.title,
          }));
        }
        stateManager.createNewProject(clonedProj, template.content);
        this.closeModal();
        setTimeout(() => canvasEngine.fitToScreen(), 200);
      }
    };

    modal.querySelectorAll('.btn-use-template').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        if (id) applyTemplate(id);
      });
    });

    modal.querySelectorAll('.template-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-id');
        if (id) applyTemplate(id);
      });
    });

    // Theme swatch radio interaction in blank tab
    modal.querySelectorAll('.theme-swatch-item').forEach((item) => {
      item.addEventListener('click', () => {
        modal.querySelectorAll('.theme-swatch-item').forEach((i) => i.classList.remove('selected'));
        item.classList.add('selected');
        const radio = item.querySelector('input[type="radio"]') as HTMLInputElement;
        if (radio) radio.checked = true;
      });
    });

    // Submit Blank CV Form
    modal.querySelector('#btn-submit-create-blank')?.addEventListener('click', () => {
      const nameInput = modal.querySelector('#new-cv-name') as HTMLInputElement;
      const fullnameInput = modal.querySelector('#new-cv-fullname') as HTMLInputElement;
      const jobtitleInput = modal.querySelector('#new-cv-jobtitle') as HTMLInputElement;
      const presetSelect = modal.querySelector('#new-cv-page-preset') as HTMLSelectElement;
      const layoutSelect = modal.querySelector('#new-cv-layout-mode') as HTMLSelectElement;
      const selectedThemeRadio = modal.querySelector('input[name="new-cv-theme"]:checked') as HTMLInputElement;

      const blankTpl = TEMPLATES.find((tpl) => tpl.id === 'template-blank' || tpl.id === 'blank');
      if (!blankTpl) return;

      const newProj = JSON.parse(JSON.stringify(blankTpl.project));
      const newContent = JSON.parse(JSON.stringify(blankTpl.content));

      newProj.name = nameInput?.value?.trim() || t('topbar.defaultProjectName');
      newContent.personal.fullName = fullnameInput?.value?.trim() || t('modal.blankFullNameDefault');
      newContent.personal.jobTitle = jobtitleInput?.value?.trim() || t('modal.blankJobTitleDefault');
      if (Array.isArray(newProj.blocks)) {
        newProj.blocks = newProj.blocks.map((blk: any) => ({
          ...blk,
          title: ElementFactory.getDefaultTitle(blk.type),
        }));
      }

      const preset = (presetSelect?.value as PageSizePreset) || 'A4';
      newProj.pageDimensions = this.computePageDimensions(preset);
      newProj.layoutMode = (layoutSelect?.value as LayoutMode) || 'flow';

      const themeId = selectedThemeRadio?.value || 'rose-gold';
      const themePreset = localizedThemes.find((p) => p.id === themeId);
      if (themePreset) {
        newProj.theme.id = themePreset.id;
        newProj.theme.name = themePreset.name;
        newProj.theme.primaryColor = themePreset.primary;
        newProj.theme.secondaryColor = themePreset.secondary;
        newProj.theme.primaryLight = themePreset.light;
        newProj.theme.headingColor = themePreset.heading;
        newProj.theme.subheadingColor = themePreset.subheading;
        newProj.theme.boldTextColor = themePreset.bold;
        newProj.theme.textColor = themePreset.body || themePreset.dark || '#2D2725';
        newProj.theme.textLight = themePreset.lightText;
        newProj.theme.bgColor = themePreset.bg;
      }

      stateManager.createNewProject(newProj, newContent);
      this.closeModal();
      setTimeout(() => canvasEngine.fitToScreen(), 200);
    });

    this.container.appendChild(modal);
  }

  private computePageDimensions(preset: PageSizePreset): PageDimensions {
    let widthMm = 210;
    let heightMm = 297;
    switch (preset) {
      case 'A4': widthMm = 210; heightMm = 297; break;
      case 'Letter': widthMm = 215.9; heightMm = 279.4; break;
      case 'A5': widthMm = 148; heightMm = 210; break;
      case 'A3': widthMm = 297; heightMm = 420; break;
      case 'Custom': widthMm = 210; heightMm = 297; break;
    }
    const mmToPx = 96 / 25.4;
    return {
      preset,
      widthMm,
      heightMm,
      widthPx: Math.round(widthMm * mmToPx),
      heightPx: Math.round(heightMm * mmToPx),
      marginsMm: { top: 10, right: 12, bottom: 10, left: 12 },
    };
  }

  private async renderOpenProjectModal(): Promise<void> {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';

    modal.innerHTML = `
      <div class="modal-card modal-card-lg">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <h3><i class="fa-solid fa-folder-open"></i> ${t('modal.openTitle')}</h3>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button id="btn-modal-goto-new" class="btn btn-primary-sm" title="${t('topbar.newCvTooltip')}">
              <i class="fa-solid fa-file-circle-plus"></i> ${t('modal.openCreateNewBtn')}
            </button>
            <button class="btn-close-modal">&times;</button>
          </div>
        </div>
        <div class="modal-body">
          <div class="modal-section-box">
            <h4><i class="fa-solid fa-hard-drive"></i> ${t('modal.openSavedHeading')}</h4>
            <div id="modal-projects-list" class="saved-projects-list">
              <div class="loading-spinner"><i class="fa-solid fa-spinner fa-spin"></i> ${t('modal.openLoading')}</div>
            </div>
          </div>

          <div class="modal-section-box" style="margin-top: 16px;">
            <h4><i class="fa-solid fa-file-import"></i> ${t('modal.openFromFileHeading')}</h4>
            <div class="drop-zone-upload">
              <i class="fa-solid fa-cloud-arrow-up drop-zone-icon"></i>
              <p>${t('modal.openDropHint')}</p>
              <input type="file" id="modal-upload-file-input" accept=".zip,.json" style="display: none;" />
              <button id="btn-browse-file" class="btn btn-secondary-sm">
                <i class="fa-solid fa-folder-plus"></i> ${t('modal.openBrowseBtn')}
              </button>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary btn-close-modal">${t('modal.closeBtn')}</button>
        </div>
      </div>
    `;

    modal.querySelector('#btn-modal-goto-new')?.addEventListener('click', () => {
      this.openModal('new-project');
    });

    modal.querySelectorAll('.btn-close-modal').forEach((btn) => {
      btn.addEventListener('click', () => this.closeModal());
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeModal();
    });

    this.container.appendChild(modal);

    // Load saved projects list
    const listEl = modal.querySelector('#modal-projects-list') as HTMLElement;
    try {
      const projects: ProjectSummary[] = await projectManager.listSavedProjects();
      if (projects.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state-notice">
            <i class="fa-solid fa-folder-minus"></i>
            <p>${t('modal.openEmptyText')}</p>
            <p style="font-size: 11px; color: var(--text-light); margin-top: 4px;">${t('modal.openEmptyHint')}</p>
            <div style="margin-top: 10px;">
              <button id="btn-empty-goto-new" class="btn btn-primary-sm">
                <i class="fa-solid fa-file-circle-plus"></i> ${t('modal.openCreateNewBtn')}
              </button>
            </div>
          </div>
        `;
        listEl.querySelector('#btn-empty-goto-new')?.addEventListener('click', () => {
          this.openModal('new-project');
        });
      } else {
        listEl.innerHTML = '';
        projects.forEach((proj) => {
          const item = document.createElement('div');
          item.className = 'saved-project-item';
          item.innerHTML = `
            <div class="saved-proj-info">
              <div class="saved-proj-name"><i class="fa-solid fa-file-invoice"></i> ${proj.name}</div>
              <div class="saved-proj-path" title="${proj.folder_path}">${proj.folder_path}</div>
            </div>
            <div class="saved-proj-actions">
              <button class="btn btn-secondary-sm btn-open-dir" title="${t('modal.openDirTooltip')}">
                <i class="fa-solid fa-arrow-up-right-from-square"></i> ${t('modal.openDirBtn')}
              </button>
              <button class="btn btn-primary-sm btn-load-proj" title="${t('modal.openLoadTooltip')}">
                <i class="fa-solid fa-folder-open"></i> ${t('modal.openLoadBtn')}
              </button>
            </div>
          `;

          item.querySelector('.btn-open-dir')?.addEventListener('click', () => {
            projectManager.openInExplorer(proj.folder_path);
          });

          item.querySelector('.btn-load-proj')?.addEventListener('click', async () => {
            const success = await projectManager.loadProjectFromPath(proj.folder_path);
            if (success) this.closeModal();
          });

          listEl.appendChild(item);
        });
      }
    } catch (e) {
      listEl.innerHTML = `<div class="empty-state-notice">${t('modal.openReadError', { error: String(e) })}</div>`;
    }

    // File upload
    const fileInput = modal.querySelector('#modal-upload-file-input') as HTMLInputElement;
    modal.querySelector('#btn-browse-file')?.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;

      if (file.name.endsWith('.zip')) {
        const success = await projectManager.loadFromZipFile(file);
        if (success) this.closeModal();
      } else if (file.name.endsWith('.json')) {
        try {
          const text = await file.text();
          const json = JSON.parse(text);
          if (json.personal || json.experiences || json.contacts) {
            stateManager.setContent(json);
            eventBus.emit('ui:notification', { message: t('modal.importContentToast', { name: file.name }), type: 'success' });
            this.closeModal();
          } else if (json.pageDimensions && json.blocks) {
            stateManager.setProject(json);
            eventBus.emit('ui:notification', { message: t('modal.importProjectToast', { name: file.name }), type: 'success' });
            this.closeModal();
          }
        } catch (err: any) {
          eventBus.emit('ui:notification', { message: t('modal.importJsonError', { error: err.message }), type: 'error' });
        }
      }
    });
  }

  private renderAvatarModal(): void {
    const content = stateManager.getContent();
    const p = content.personal;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';

    modal.innerHTML = `
      <div class="modal-card modal-card-md">
        <div class="modal-header">
          <h3><i class="fa-solid fa-user-gear"></i> ${t('modal.avatarTitle')}</h3>
          <button class="btn-close-modal">&times;</button>
        </div>
        <div class="modal-body">
          <div style="display: flex; gap: 20px; align-items: center; margin-bottom: 16px;">
            <div id="modal-avatar-preview" class="avatar-preview-box shape-${p.avatarShape || 'circle'} ${p.avatarBorder ? 'has-border' : ''}">
              <img id="modal-avatar-img" src="${p.avatarUrl}" alt="Avatar" style="object-position: ${p.avatarPosX}% ${p.avatarPosY}%;" />
            </div>
            <div>
              <input type="file" id="avatar-file-input" accept="image/*" style="display: none;" />
              <button id="btn-browse-avatar" class="btn btn-primary-sm">
                <i class="fa-solid fa-cloud-arrow-up"></i> ${t('modal.avatarBrowseBtn')}
              </button>
              <p style="font-size: 11px; color: var(--text-light); margin-top: 6px;">${t('modal.avatarFormatHint')}</p>
            </div>
          </div>

          <div class="form-group">
            <label>${t('modal.avatarShapeLabel')}</label>
            <select id="modal-avatar-shape" class="pane-select">
              <option value="circle" ${p.avatarShape === 'circle' ? 'selected' : ''}>${t('modal.avatarShapeCircle')}</option>
              <option value="square" ${p.avatarShape === 'square' ? 'selected' : ''}>${t('modal.avatarShapeRounded')}</option>
              <option value="diamond" ${p.avatarShape === 'diamond' ? 'selected' : ''}>${t('modal.avatarShapeDiamond')}</option>
              <option value="hexagon" ${p.avatarShape === 'hexagon' ? 'selected' : ''}>${t('modal.avatarShapeHexagon')}</option>
            </select>
          </div>

          <div class="pane-slider-group" style="margin-top: 12px;">
            <div class="slider-header">
              <span>${t('modal.avatarSizeLabel')}</span>
              <span id="modal-val-avatar-size">${p.avatarSize || 90}px</span>
            </div>
            <input type="range" id="modal-slider-avatar-size" min="50" max="180" value="${p.avatarSize || 90}" class="pane-slider" />
          </div>

          <div class="pane-slider-group" style="margin-top: 12px;">
            <div class="slider-header">
              <span>${t('modal.avatarPosXLabel')}</span>
              <span id="modal-val-avatar-pos-x">${p.avatarPosX || 50}%</span>
            </div>
            <input type="range" id="modal-slider-avatar-pos-x" min="0" max="100" value="${p.avatarPosX || 50}" class="pane-slider" />
          </div>

          <div class="pane-slider-group" style="margin-top: 12px;">
            <div class="slider-header">
              <span>${t('modal.avatarPosYLabel')}</span>
              <span id="modal-val-avatar-pos-y">${p.avatarPosY || 50}%</span>
            </div>
            <input type="range" id="modal-slider-avatar-pos-y" min="0" max="100" value="${p.avatarPosY || 50}" class="pane-slider" />
          </div>

          <div style="display: flex; gap: 20px; margin-top: 14px;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12px;">
              <input type="checkbox" id="modal-avatar-border" ${p.avatarBorder ? 'checked' : ''} /> ${t('modal.avatarBorderCheck')}
            </label>
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12px;">
              <input type="checkbox" id="modal-avatar-shadow" ${p.avatarShadow ? 'checked' : ''} /> ${t('modal.avatarShadowCheck')}
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button id="btn-save-avatar" class="btn btn-primary btn-full">${t('modal.avatarApplyBtn')}</button>
        </div>
      </div>
    `;

    modal.querySelectorAll('.btn-close-modal').forEach((btn) => {
      btn.addEventListener('click', () => this.closeModal());
    });

    const fileInput = modal.querySelector('#avatar-file-input') as HTMLInputElement;
    const previewImg = modal.querySelector('#modal-avatar-img') as HTMLImageElement;
    const previewBox = modal.querySelector('#modal-avatar-preview') as HTMLElement;

    modal.querySelector('#btn-browse-avatar')?.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const res = e.target?.result as string;
          previewImg.src = res;
          p.avatarUrl = res;
        };
        reader.readAsDataURL(file);
      }
    });

    // Shape change
    const shapeSelect = modal.querySelector('#modal-avatar-shape') as HTMLSelectElement;
    shapeSelect.addEventListener('change', () => {
      previewBox.className = `avatar-preview-box shape-${shapeSelect.value}`;
    });

    // Sliders
    const sliderSize = modal.querySelector('#modal-slider-avatar-size') as HTMLInputElement;
    const valSize = modal.querySelector('#modal-val-avatar-size') as HTMLElement;
    sliderSize.addEventListener('input', () => {
      valSize.textContent = `${sliderSize.value}px`;
    });

    const sliderPosX = modal.querySelector('#modal-slider-avatar-pos-x') as HTMLInputElement;
    const valPosX = modal.querySelector('#modal-val-avatar-pos-x') as HTMLElement;
    sliderPosX.addEventListener('input', () => {
      valPosX.textContent = `${sliderPosX.value}%`;
      previewImg.style.objectPosition = `${sliderPosX.value}% ${sliderPosY.value}%`;
    });

    const sliderPosY = modal.querySelector('#modal-slider-avatar-pos-y') as HTMLInputElement;
    const valPosY = modal.querySelector('#modal-val-avatar-pos-y') as HTMLElement;
    sliderPosY.addEventListener('input', () => {
      valPosY.textContent = `${sliderPosY.value}%`;
      previewImg.style.objectPosition = `${sliderPosX.value}% ${sliderPosY.value}%`;
    });

    // Apply button
    modal.querySelector('#btn-save-avatar')?.addEventListener('click', () => {
      p.avatarShape = shapeSelect.value as any;
      p.avatarSize = parseInt(sliderSize.value, 10);
      p.avatarPosX = parseInt(sliderPosX.value, 10);
      p.avatarPosY = parseInt(sliderPosY.value, 10);
      p.avatarBorder = (modal.querySelector('#modal-avatar-border') as HTMLInputElement).checked;
      p.avatarShadow = (modal.querySelector('#modal-avatar-shadow') as HTMLInputElement).checked;

      stateManager.setContent(content);
      eventBus.emit('ui:notification', { message: t('modal.avatarUpdatedToast'), type: 'success' });
      this.closeModal();
    });

    this.container.appendChild(modal);
  }

  public showToast(message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info'): void {
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'toast-container';
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'warning') icon = 'fa-triangle-exclamation';
    if (type === 'error') icon = 'fa-circle-xmark';

    toast.innerHTML = `
      <i class="fa-solid ${icon}"></i>
      <span class="toast-message">${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-fade-out');
      setTimeout(() => toast.remove(), 400);
    }, 3200);
  }
}
