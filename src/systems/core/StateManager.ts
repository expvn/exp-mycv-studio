import { CVContent } from '../../types/cv';
import { CVProject, BlockNode, PageDimensions, FlowPreset, LayoutMode, CVTheme, BlockStyle } from '../../types/canvas';
import { eventBus } from './EventBus';
import { INITIAL_PROJECT, SAMPLE_CV_CONTENT } from '../../data/sampleCV';
import { t } from '../i18n/I18nManager';
import { ElementFactory } from '../elements/ElementFactory';

export class StateManager {
  private static instance: StateManager;

  private project: CVProject;
  private content: CVContent;
  private selectedBlockId: string | null = null;
  private activeTool: string = 'select'; // 'select' | 'hand' | 'text' | 'artboard'
  private zoom: number = 1.0;
  private panX: number = 0;
  private panY: number = 0;
  private artboardResizeActive: boolean = false;

  private constructor() {
    this.project = JSON.parse(JSON.stringify(INITIAL_PROJECT));
    this.content = JSON.parse(JSON.stringify(SAMPLE_CV_CONTENT));
    this.loadFromLocalStorage();

    eventBus.on('i18n:language-changed', () => {
      let changed = false;
      this.project.blocks.forEach((b) => {
        if (ElementFactory.isDefaultTitleForType(b.type, b.title)) {
          b.title = ElementFactory.getDefaultTitle(b.type);
          changed = true;
        }
      });
      if (changed) {
        this.saveToLocalStorage();
      }
    });
  }

  public static getInstance(): StateManager {
    if (!StateManager.instance) {
      StateManager.instance = new StateManager();
    }
    return StateManager.instance;
  }

  // --- Getters ---
  public getProject(): CVProject {
    return this.project;
  }

  public getContent(): CVContent {
    return this.content;
  }

  public getSelectedBlockId(): string | null {
    return this.selectedBlockId;
  }

  public getSelectedBlock(): BlockNode | null {
    if (!this.selectedBlockId) return null;
    return this.project.blocks.find((b) => b.id === this.selectedBlockId) || null;
  }

  public getActiveTool(): string {
    return this.activeTool;
  }

  public getZoom(): number {
    return this.zoom;
  }

  public getPan(): { x: number; y: number } {
    return { x: this.panX, y: this.panY };
  }

  public isArtboardResizeActive(): boolean {
    return this.artboardResizeActive;
  }

  // --- Setters and Actions ---

  public setProject(project: CVProject, emitEvent = true): void {
    this.project = project;
    this.saveToLocalStorage();
    if (emitEvent) {
      eventBus.emit('state:project-updated', { project: this.project });
    }
  }

  public setContent(content: CVContent, emitEvent = true): void {
    this.content = content;
    this.saveToLocalStorage();
    if (emitEvent) {
      eventBus.emit('state:content-updated', { content: this.content });
    }
  }

  public loadProjectAndContent(project: CVProject, content: CVContent): void {
    this.project = JSON.parse(JSON.stringify(project));
    this.content = JSON.parse(JSON.stringify(content));
    this.selectedBlockId = null;
    this.saveToLocalStorage();
    eventBus.emit('theme:changed', { theme: this.project.theme });
    eventBus.emit('state:project-loaded', { project: this.project, content: this.content });
    eventBus.emit('state:project-updated', { project: this.project });
    eventBus.emit('state:content-updated', { content: this.content });
    eventBus.emit('selection:changed', { blockId: null });
  }

  public createNewProject(project: CVProject, content: CVContent): void {
    this.project = JSON.parse(JSON.stringify(project));
    this.content = JSON.parse(JSON.stringify(content));
    this.project.id = `project-${Date.now()}`;
    this.project.createdAt = new Date().toISOString();
    this.project.updatedAt = new Date().toISOString();
    this.selectedBlockId = null;
    this.zoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.saveToLocalStorage();
    eventBus.emit('theme:changed', { theme: this.project.theme });
    eventBus.emit('state:project-loaded', { project: this.project, content: this.content });
    eventBus.emit('state:project-updated', { project: this.project });
    eventBus.emit('state:content-updated', { content: this.content });
    eventBus.emit('selection:changed', { blockId: null });
    eventBus.emit('canvas:zoom-changed', { zoom: 1.0 });
    eventBus.emit('canvas:pan-changed', { x: 0, y: 0 });
    eventBus.emit('history:can-undo-changed', { canUndo: false });
    eventBus.emit('history:can-redo-changed', { canRedo: false });
    eventBus.emit('ui:notification', {
      message: t('state.newProjectCreated', { name: this.project.name }),
      type: 'success',
    });
  }

  public selectBlock(blockId: string | null): void {
    if (this.selectedBlockId !== blockId) {
      this.selectedBlockId = blockId;
      eventBus.emit('selection:changed', { blockId });
    }
  }

  public setActiveTool(tool: string): void {
    this.activeTool = tool;
    eventBus.emit('tool:active-changed', { tool });
  }

  public setZoom(zoom: number): void {
    this.zoom = Math.max(0.25, Math.min(3.0, zoom));
    eventBus.emit('canvas:zoom-changed', { zoom: this.zoom });
  }

  public setPan(x: number, y: number): void {
    this.panX = x;
    this.panY = y;
    eventBus.emit('canvas:pan-changed', { x: this.panX, y: this.panY });
  }

  public setArtboardResizeActive(active: boolean): void {
    this.artboardResizeActive = active;
    eventBus.emit('canvas:artboard-resize-active', { active });
  }

  // --- Block Operations ---

  public updateBlock(block: BlockNode): void {
    const idx = this.project.blocks.findIndex((b) => b.id === block.id);
    if (idx !== -1) {
      this.project.blocks[idx] = block;
      this.project.updatedAt = new Date().toISOString();
      this.saveToLocalStorage();
      eventBus.emit('block:updated', { block });
      eventBus.emit('state:project-updated', { project: this.project });
    }
  }

  public updateBlockStyle(blockId: string, styleUpdates: Partial<BlockStyle>): void {
    const block = this.project.blocks.find((b) => b.id === blockId);
    if (block) {
      block.style = { ...block.style, ...styleUpdates };
      this.updateBlock(block);
    }
  }

  public addBlock(block: BlockNode): void {
    this.project.blocks.push(block);
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('block:added', { block });
    eventBus.emit('state:project-updated', { project: this.project });
    this.selectBlock(block.id);
  }

  public removeBlock(blockId: string): void {
    const idx = this.project.blocks.findIndex((b) => b.id === blockId);
    if (idx !== -1) {
      this.project.blocks.splice(idx, 1);
      this.project.updatedAt = new Date().toISOString();
      if (this.selectedBlockId === blockId) {
        this.selectBlock(null);
      }
      this.saveToLocalStorage();
      eventBus.emit('block:removed', { blockId });
      eventBus.emit('state:project-updated', { project: this.project });
    }
  }

  public moveBlockPosition(blockId: string, x: number, y: number): void {
    const block = this.project.blocks.find((b) => b.id === blockId);
    if (block) {
      block.x = x;
      block.y = y;
      this.saveToLocalStorage();
      eventBus.emit('block:moved', { blockId, x, y });
    }
  }

  public resizeBlock(blockId: string, width: number, height: number): void {
    const block = this.project.blocks.find((b) => b.id === blockId);
    if (block) {
      block.width = width;
      block.height = height;
      this.saveToLocalStorage();
      eventBus.emit('block:resized', { blockId, width, height });
    }
  }

  public reorderBlocks(blocks: BlockNode[]): void {
    this.project.blocks = blocks;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('layout:blocks-reordered', { blocks });
    eventBus.emit('state:project-updated', { project: this.project });
  }

  // --- Page Operations ---

  public setPageDimensions(dims: PageDimensions): void {
    this.project.pageDimensions = dims;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('canvas:dimensions-changed', { dimensions: dims });
    eventBus.emit('state:project-updated', { project: this.project });
  }

  public addPage(): number {
    this.project.pageCount += 1;
    const newPageIndex = this.project.pageCount - 1;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('canvas:page-added', { pageIndex: newPageIndex });
    eventBus.emit('state:project-updated', { project: this.project });
    return newPageIndex;
  }

  public deletePage(pageIndex: number): void {
    if (this.project.pageCount <= 1) return; // Keep at least 1 page
    this.project.pageCount -= 1;
    // Reassign blocks on subsequent pages
    this.project.blocks.forEach((b) => {
      if (b.pageIndex > pageIndex) {
        b.pageIndex -= 1;
      } else if (b.pageIndex === pageIndex) {
        b.pageIndex = Math.max(0, pageIndex - 1);
      }
    });
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('canvas:page-deleted', { pageIndex });
    eventBus.emit('state:project-updated', { project: this.project });
  }

  // --- Layout & Theme Operations ---

  public setLayoutMode(mode: LayoutMode): void {
    this.project.layoutMode = mode;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('layout:mode-changed', { mode });
    eventBus.emit('state:project-updated', { project: this.project });
  }

  public setFlowPreset(preset: FlowPreset): void {
    this.project.flowPreset = preset;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('layout:flow-preset-changed', { preset });
    eventBus.emit('state:project-updated', { project: this.project });
  }

  public setColumnSplit(leftPercent: number): void {
    this.project.theme.leftColumnWidthPercent = leftPercent;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('layout:column-split-changed', { leftWidthPercent: leftPercent });
    eventBus.emit('state:project-updated', { project: this.project });
  }

  public setTheme(theme: CVTheme): void {
    this.project.theme = theme;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('theme:changed', { theme });
    eventBus.emit('state:project-updated', { project: this.project });
  }

  public setCustomColor(color: string): void {
    this.project.theme.primaryColor = color;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('theme:custom-color', { color });
    eventBus.emit('theme:changed', { theme: this.project.theme });
  }

  public setProjectName(name: string): void {
    this.project.name = name;
    this.project.updatedAt = new Date().toISOString();
    this.saveToLocalStorage();
    eventBus.emit('state:project-updated', { project: this.project });
  }

  // --- Persistence to LocalStorage ---

  private saveToLocalStorage(): void {
    try {
      localStorage.setItem('mycv_studio_project_v1', JSON.stringify(this.project));
      localStorage.setItem('mycv_studio_content_v1', JSON.stringify(this.content));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  }

  private loadFromLocalStorage(): void {
    try {
      const savedProj = localStorage.getItem('mycv_studio_project_v1');
      const savedCont = localStorage.getItem('mycv_studio_content_v1');
      if (savedProj) {
        const parsedProj = JSON.parse(savedProj);
        const parsedCont = savedCont ? JSON.parse(savedCont) : null;

        // Upgrade legacy stock sample project (pre-v1.8 Vietnamese demo) to new English default
        const isUntouchedLegacyDemo =
          parsedProj?.id === 'project-default' &&
          parsedProj?.name === 'CV_Chuyen_Nghiep_Nguyen_Hoang_Long' &&
          parsedCont?.personal?.fullName === 'NGUYỄN HOÀNG LONG';

        if (isUntouchedLegacyDemo) {
          this.saveToLocalStorage();
          return;
        }

        this.project = parsedProj;
      }
      if (savedCont) {
        this.content = JSON.parse(savedCont);
      }
    } catch (e) {
      console.warn('LocalStorage load failed, using defaults:', e);
    }
  }

  public resetToDefault(): void {
    this.project = JSON.parse(JSON.stringify(INITIAL_PROJECT));
    this.content = JSON.parse(JSON.stringify(SAMPLE_CV_CONTENT));
    this.selectedBlockId = null;
    this.saveToLocalStorage();
    this.loadProjectAndContent(this.project, this.content);
  }
}

export const stateManager = StateManager.getInstance();
