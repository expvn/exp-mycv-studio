import { ISubsystem } from '../../types/system';
import { FlowPreset, LayoutMode } from '../../types/canvas';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';
import { t } from '../i18n/I18nManager';

export interface LayoutPresetInfo {
  id: FlowPreset;
  name: string;
  desc: string;
  icon: string;
}

export const LAYOUT_PRESETS: LayoutPresetInfo[] = [
  { id: 'right-sidebar', name: 'Default (Right Sidebar)', desc: 'Main column on the left, contact & skills sidebar on the right', icon: 'fa-table-columns' },
  { id: 'left-sidebar', name: 'Left Sidebar', desc: 'Sidebar on the left, experience & education on the right', icon: 'fa-table-columns' },
  { id: 'split-50', name: '50/50 Balanced Split', desc: 'Two balanced columns of equal width', icon: 'fa-pause' },
  { id: 'single-column', name: 'Single Column Clean', desc: 'All sections stacked cleanly top to bottom', icon: 'fa-bars' },
  { id: 'cards', name: 'Modern Cards', desc: 'Each section framed inside sleek elevated cards', icon: 'fa-border-all' },
  { id: 'banner', name: 'Highlight Header Banner', desc: 'Full-width tinted banner framing your name and title', icon: 'fa-window-maximize' },
  { id: 'minimal', name: 'Flat Minimalist', desc: 'Clean borderless layout without heavy decorations', icon: 'fa-align-left' },
  { id: 'frame', name: 'Classic Framed Page', desc: 'Elegant double border framing the entire CV sheet', icon: 'fa-square' },
];

export function getLocalizedLayoutPresets(): LayoutPresetInfo[] {
  return LAYOUT_PRESETS.map((lp) => ({
    ...lp,
    name: t(`layout.${lp.id}.name`),
    desc: t(`layout.${lp.id}.desc`),
  }));
}

export class LayoutEngine implements ISubsystem {
  readonly id = 'layout-system';
  readonly name = 'Layout & Flow Engine';

  private static instance: LayoutEngine;
  private isResizingColumns = false;
  private startX = 0;
  private startLeftWidth = 62;

  private constructor() {}

  public static getInstance(): LayoutEngine {
    if (!LayoutEngine.instance) {
      LayoutEngine.instance = new LayoutEngine();
    }
    return LayoutEngine.instance;
  }

  public init(): void {
    eventBus.on('layout:mode-changed', ({ mode }) => {
      this.applyLayoutMode(mode);
    });

    eventBus.on('layout:flow-preset-changed', ({ preset }) => {
      this.applyFlowPreset(preset);
    });
  }

  public applyLayoutMode(mode: LayoutMode): void {
    const artboard = document.querySelector('.cv-artboard-page');
    if (!artboard) return;

    if (mode === 'freeform') {
      artboard.classList.add('mode-freeform');
      artboard.classList.remove('mode-flow');
    } else {
      artboard.classList.add('mode-flow');
      artboard.classList.remove('mode-freeform');
    }
  }

  public applyFlowPreset(preset: FlowPreset): void {
    const artboard = document.querySelector('.cv-artboard-page');
    if (!artboard) return;

    // Reset layout classes
    LAYOUT_PRESETS.forEach((p) => artboard.classList.remove(`preset-${p.id}`));
    artboard.classList.add(`preset-${preset}`);

    // Adjust left column width default if split-50 or sidebar
    if (preset === 'split-50') {
      stateManager.setColumnSplit(50);
    } else if (preset === 'left-sidebar') {
      stateManager.setColumnSplit(38);
    } else if (preset === 'right-sidebar') {
      stateManager.setColumnSplit(62);
    }
  }

  public initColumnResizer(resizerEl: HTMLElement, containerEl: HTMLElement): void {
    resizerEl.addEventListener('mousedown', (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      this.isResizingColumns = true;
      this.startX = e.clientX;
      this.startLeftWidth = stateManager.getProject().theme.leftColumnWidthPercent;
      let currentLeft = this.startLeftWidth;

      resizerEl.classList.add('is-dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onMouseMove = (moveEvent: MouseEvent) => {
        if (!this.isResizingColumns) return;
        const dx = moveEvent.clientX - this.startX;
        const containerWidth = containerEl.clientWidth;
        if (containerWidth > 0) {
          const deltaPercent = (dx / containerWidth) * 100;
          currentLeft = Math.max(20, Math.min(80, Math.round(this.startLeftWidth + deltaPercent)));

          // Smooth live update directly on DOM without re-rendering entire page
          document.querySelectorAll<HTMLElement>('.cv-content-grid').forEach((grid) => {
            grid.style.setProperty('--grid-left-width', `${currentLeft}%`);
            grid.style.gridTemplateColumns = `${currentLeft}% calc(${100 - currentLeft}%)`;
          });
          document.querySelectorAll<HTMLElement>('.cv-col-resizer').forEach((resizer) => {
            resizer.style.left = `${currentLeft}%`;
          });
          document.querySelectorAll<HTMLElement>('.col-resizer-tooltip').forEach((tt) => {
            tt.textContent = `${currentLeft}% | ${100 - currentLeft}%`;
          });
          document.documentElement.style.setProperty('--grid-left-width', `${currentLeft}%`);
        }
      };

      const onMouseUp = () => {
        if (!this.isResizingColumns) return;
        this.isResizingColumns = false;
        resizerEl.classList.remove('is-dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);

        // Commit final column ratio to state & persistence
        if (currentLeft !== this.startLeftWidth) {
          stateManager.setColumnSplit(currentLeft);
        }
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }
}

export const layoutEngine = LayoutEngine.getInstance();
