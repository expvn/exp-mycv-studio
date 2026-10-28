import { ISubsystem } from '../../types/system';
import { FlowPreset, LayoutMode } from '../../types/canvas';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';

export interface LayoutPresetInfo {
  id: FlowPreset;
  name: string;
  desc: string;
  icon: string;
}

export const LAYOUT_PRESETS: LayoutPresetInfo[] = [
  { id: 'right-sidebar', name: 'Mặc định (Cột phải)', desc: 'Cột chính bên trái, cột liên hệ & kỹ năng bên phải', icon: 'fa-table-columns' },
  { id: 'left-sidebar', name: 'Cột phụ bên trái', desc: 'Đổi cột phụ sang trái, kinh nghiệm & học vấn sang phải', icon: 'fa-table-columns' },
  { id: 'split-50', name: 'Chia đôi 50/50', desc: 'Chia đều 2 cột cân bằng đối xứng', icon: 'fa-pause' },
  { id: 'single-column', name: 'Một cột tinh gọn', desc: 'Tất cả nội dung xếp chồng tuần tự', icon: 'fa-bars' },
  { id: 'cards', name: 'Dạng thẻ hiện đại', desc: 'Từng mục đóng khung thẻ có bóng đổ nhẹ sang trọng', icon: 'fa-border-all' },
  { id: 'banner', name: 'Banner màu nổi bật', desc: 'Phần tên và chức danh ở đầu có dải màu nền nổi bật', icon: 'fa-window-maximize' },
  { id: 'minimal', name: 'Tối giản phẳng', desc: 'Cắt giảm đường viền và timeline, tinh khiết', icon: 'fa-align-left' },
  { id: 'frame', name: 'Khung viền cổ điển', desc: 'Bao quanh trang CV bằng viền đôi trang nhã', icon: 'fa-square' },
];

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
