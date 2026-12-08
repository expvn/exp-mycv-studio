import { PageDimensions } from '../../types/canvas';
import { stateManager } from '../core/StateManager';
import { historyManager } from '../history/HistoryManager';
import { ResizePageDimensionsCommand } from '../history/Commands';
import { t } from '../i18n/I18nManager';

export class ArtboardResizer {
  private activeHandle: string | null = null;
  private startX = 0;
  private startY = 0;
  private startWidthPx = 0;
  private startHeightPx = 0;
  private currentWidthPx = 0;
  private currentHeightPx = 0;
  private overlayElement: HTMLElement | null = null;
  private badgeElement: HTMLElement | null = null;

  public init(pageElement: HTMLElement): void {
    this.createResizeOverlay(pageElement);
  }

  public destroy(): void {
    if (this.overlayElement) {
      this.overlayElement.remove();
      this.overlayElement = null;
    }
  }

  private createResizeOverlay(pageElement: HTMLElement): void {
    this.destroy();

    const overlay = document.createElement('div');
    overlay.className = 'artboard-resize-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.pointerEvents = 'none';
    overlay.style.border = '2px dashed var(--primary-accent, #B07060)';
    overlay.style.zIndex = '999';

    // Dimension badge
    const badge = document.createElement('div');
    badge.className = 'artboard-dim-badge';
    badge.style.position = 'absolute';
    badge.style.bottom = '-32px';
    badge.style.left = '50%';
    badge.style.transform = 'translateX(-50%)';
    badge.style.backgroundColor = 'var(--primary-accent, #B07060)';
    badge.style.color = '#fff';
    badge.style.padding = '4px 10px';
    badge.style.borderRadius = '20px';
    badge.style.fontSize = '11px';
    badge.style.fontWeight = '700';
    badge.style.fontFamily = 'monospace';
    badge.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
    badge.style.pointerEvents = 'none';
    badge.style.whiteSpace = 'nowrap';
    this.badgeElement = badge;
    this.updateBadge(pageElement.offsetWidth, pageElement.offsetHeight);
    overlay.appendChild(badge);

    // 8 resize handles
    const handles = [
      { id: 'top', cursor: 'ns-resize', style: 'top: -6px; left: calc(50% - 6px);' },
      { id: 'bottom', cursor: 'ns-resize', style: 'bottom: -6px; left: calc(50% - 6px);' },
      { id: 'left', cursor: 'ew-resize', style: 'top: calc(50% - 6px); left: -6px;' },
      { id: 'right', cursor: 'ew-resize', style: 'top: calc(50% - 6px); right: -6px;' },
      { id: 'top-left', cursor: 'nwse-resize', style: 'top: -6px; left: -6px;' },
      { id: 'top-right', cursor: 'nesw-resize', style: 'top: -6px; right: -6px;' },
      { id: 'bottom-left', cursor: 'nesw-resize', style: 'bottom: -6px; left: -6px;' },
      { id: 'bottom-right', cursor: 'nwse-resize', style: 'bottom: -6px; right: -6px;' },
    ];

    handles.forEach((h) => {
      const handleEl = document.createElement('div');
      handleEl.className = `artboard-handle artboard-handle-${h.id}`;
      handleEl.style.cssText = `
        position: absolute;
        width: 12px;
        height: 12px;
        background: #FFFFFF;
        border: 2px solid var(--primary-accent, #B07060);
        border-radius: 2px;
        cursor: ${h.cursor};
        pointer-events: auto;
        box-shadow: 0 1px 4px rgba(0,0,0,0.2);
        z-index: 1000;
        ${h.style}
      `;

      handleEl.addEventListener('mousedown', (e) => this.onMouseDown(e, h.id, pageElement));
      overlay.appendChild(handleEl);
    });

    pageElement.appendChild(overlay);
    this.overlayElement = overlay;
  }

  private onMouseDown(e: MouseEvent, handle: string, pageElement: HTMLElement): void {
    e.preventDefault();
    e.stopPropagation();

    this.activeHandle = handle;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.startWidthPx = pageElement.offsetWidth;
    this.startHeightPx = pageElement.offsetHeight;
    this.currentWidthPx = this.startWidthPx;
    this.currentHeightPx = this.startHeightPx;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const zoom = stateManager.getZoom();
      const dx = (moveEvent.clientX - this.startX) / zoom;
      const dy = (moveEvent.clientY - this.startY) / zoom;

      let newW = this.startWidthPx;
      let newH = this.startHeightPx;

      if (this.activeHandle?.includes('right')) newW = Math.max(300, this.startWidthPx + dx);
      if (this.activeHandle?.includes('left')) newW = Math.max(300, this.startWidthPx - dx);
      if (this.activeHandle?.includes('bottom')) newH = Math.max(400, this.startHeightPx + dy);
      if (this.activeHandle?.includes('top')) newH = Math.max(400, this.startHeightPx - dy);

      this.currentWidthPx = Math.round(newW);
      this.currentHeightPx = Math.round(newH);

      pageElement.style.width = `${this.currentWidthPx}px`;
      pageElement.style.minHeight = `${this.currentHeightPx}px`;
      pageElement.style.height = `${this.currentHeightPx}px`;

      this.updateBadge(this.currentWidthPx, this.currentHeightPx);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      if (this.currentWidthPx !== this.startWidthPx || this.currentHeightPx !== this.startHeightPx) {
        // Convert px to mm (at 96 DPI: 1 inch = 25.4 mm, 1 px = 25.4 / 96 mm ≈ 0.264583 mm)
        const pxToMm = 25.4 / 96;
        const widthMm = Math.round(this.currentWidthPx * pxToMm);
        const heightMm = Math.round(this.currentHeightPx * pxToMm);

        const currentDims = stateManager.getProject().pageDimensions;
        const newDims: PageDimensions = {
          preset: 'Custom',
          widthMm,
          heightMm,
          widthPx: this.currentWidthPx,
          heightPx: this.currentHeightPx,
          marginsMm: currentDims.marginsMm,
        };

        const cmd = new ResizePageDimensionsCommand(newDims);
        historyManager.execute(cmd, true);
      }

      this.activeHandle = null;
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  private updateBadge(wPx: number, hPx: number): void {
    if (!badgeText(wPx, hPx, this.badgeElement)) return;
  }
}

function badgeText(wPx: number, hPx: number, badge: HTMLElement | null): boolean {
  if (!badge) return false;
  const pxToMm = 25.4 / 96;
  const wMm = Math.round(wPx * pxToMm);
  const hMm = Math.round(hPx * pxToMm);
  badge.textContent = t('artboard.dimBadge', { wMm, hMm, wPx, hPx });
  return true;
}
