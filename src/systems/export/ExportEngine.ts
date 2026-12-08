import { ISubsystem } from '../../types/system';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';
import { t } from '../i18n/I18nManager';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export class ExportEngine implements ISubsystem {
  readonly id = 'export-system';
  readonly name = 'Export & Print Engine';

  private static instance: ExportEngine;

  private constructor() {}

  public static getInstance(): ExportEngine {
    if (!ExportEngine.instance) {
      ExportEngine.instance = new ExportEngine();
    }
    return ExportEngine.instance;
  }

  public init(): void {
    eventBus.on('export:trigger', ({ format }) => {
      switch (format) {
        case 'pdf':
          this.exportToPdf();
          break;
        case 'print':
          this.printCV();
          break;
        case 'png':
          this.exportToImage('png');
          break;
        case 'json':
          this.exportToJson();
          break;
      }
    });
  }

  /**
   * High-fidelity multi-page PDF Export matching exact page count, order, and dimensions.
   */
  public async exportToPdf(): Promise<void> {
    eventBus.emit('ui:notification', { message: t('export.renderingPdf'), type: 'info' });

    const pages = document.querySelectorAll<HTMLElement>('.cv-artboard-page');
    if (pages.length === 0) {
      eventBus.emit('ui:notification', { message: t('export.noPages'), type: 'error' });
      return;
    }

    const project = stateManager.getProject();
    const dims = project.pageDimensions;
    const format = dims.preset === 'Custom' ? [dims.widthMm, dims.heightMm] : dims.preset.toLowerCase();

    // Create jsPDF instance (portrait, mm)
    const pdf = new jsPDF({
      orientation: dims.widthMm > dims.heightMm ? 'landscape' : 'portrait',
      unit: 'mm',
      format: format as any,
      compress: true,
    });

    // Temporarily deselect block and hide editor handles
    const prevSelected = stateManager.getSelectedBlockId();
    stateManager.selectBlock(null);

    // Disable transform scaling on canvas-content temporarily to avoid blur
    const canvasContent = document.querySelector('.cv-canvas-content') as HTMLElement;
    const originalTransform = canvasContent ? canvasContent.style.transform : '';
    if (canvasContent) canvasContent.style.transform = 'none';

    try {
      // Pre-render avatar into 1:1 square canvas to prevent html2canvas aspect-ratio squishing
      const avatarDataUrl = await this.generateUndistortedAvatarDataUrl();

      for (let i = 0; i < pages.length; i++) {
        const pageEl = pages[i];
        if (i > 0) {
          pdf.addPage(format as any, dims.widthMm > dims.heightMm ? 'landscape' : 'portrait');
        }

        // Render page with html2canvas at 2.5x scale for sharp print quality
        const canvas = await html2canvas(pageEl, {
          scale: 2.5,
          useCORS: true,
          logging: false,
          backgroundColor: '#FFFFFF',
          onclone: (clonedDoc) => {
            this.prepareClonedDocForExport(clonedDoc, avatarDataUrl);
          },
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(imgData, 'JPEG', 0, 0, dims.widthMm, dims.heightMm, undefined, 'FAST');
      }

      const fileName = `${project.name || 'CV'}.pdf`;
      pdf.save(fileName);

      eventBus.emit('export:completed', { format: 'pdf', message: t('export.pdfSuccess', { fileName }) });
      eventBus.emit('ui:notification', { message: t('export.pdfSuccess', { fileName }), type: 'success' });
    } catch (err: any) {
      console.error('PDF generation error:', err);
      eventBus.emit('ui:notification', { message: t('export.pdfError', { error: err.message }), type: 'error' });
    } finally {
      if (canvasContent) canvasContent.style.transform = originalTransform;
      if (prevSelected) stateManager.selectBlock(prevSelected);
    }
  }

  /**
   * Native Browser Print Dialog with exact page breaks and clean A4 output (no headers/page badges).
   */
  public printCV(): void {
    // Deselect active block so blue outline is hidden
    stateManager.selectBlock(null);

    // Prepare print style with exact page dimensions
    const project = stateManager.getProject();
    const dims = project.pageDimensions;
    const leftColPercent = project.theme.leftColumnWidthPercent || 62;
    const styleId = 'print-page-size-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    styleEl.innerHTML = `
      @media print {
        @page {
          size: ${dims.widthMm}mm ${dims.heightMm}mm;
          margin: 0;
        }
        *, *::before, *::after {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
        }
        .app-topbar,
        .app-ribbon,
        .app-left-sidebar,
        .app-right-inspector,
        .block-drag-handle,
        .artboard-resize-overlay,
        .artboard-dim-badge,
        .page-header-badge,
        .page-header-badge *,
        .canvas-item-del-btn,
        .canvas-item-del-btn-inline,
        .cv-col-resizer,
        .col-resizer-handle,
        .col-resizer-tooltip,
        .avatar-hover-overlay,
        .modal-backdrop {
          display: none !important;
          visibility: hidden !important;
        }
        .cv-content-grid {
          display: grid !important;
          grid-template-columns: ${leftColPercent}% calc(100% - ${leftColPercent}%) !important;
          width: 100% !important;
          box-sizing: border-box !important;
        }
        .cv-column-left {
          grid-column: 1 / 2 !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
          padding-right: 14px !important;
        }
        .cv-column-right {
          grid-column: 2 / 3 !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
          padding-left: 14px !important;
        }
        .cv-canvas-viewport {
          overflow: visible !important;
          padding: 0 !important;
          margin: 0 !important;
          background: transparent !important;
        }
        .cv-canvas-content {
          transform: none !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .page-container-wrap {
          margin: 0 !important;
          padding: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          border: none !important;
          page-break-after: always !important;
          break-after: page !important;
        }
        .page-container-wrap:last-child {
          page-break-after: auto !important;
          break-after: auto !important;
        }
        .cv-artboard-page,
        .cv-page-artboard {
          box-shadow: none !important;
          border: none !important;
          margin: 0 !important;
          width: ${dims.widthMm}mm !important;
          height: ${dims.heightMm}mm !important;
          page-break-after: always !important;
          break-after: page !important;
        }
        .cv-artboard-page:last-child,
        .cv-page-artboard:last-child {
          page-break-after: auto !important;
          break-after: auto !important;
        }
      }
    `;

    setTimeout(() => {
      window.print();
    }, 150);
  }

  /**
   * Export high-res PNG image.
   */
  public async exportToImage(format: 'png' | 'jpeg' = 'png'): Promise<void> {
    const pageEl = document.querySelector<HTMLElement>('.cv-artboard-page');
    if (!pageEl) return;

    eventBus.emit('ui:notification', { message: t('export.renderingImg'), type: 'info' });

    stateManager.selectBlock(null);
    const canvasContent = document.querySelector('.cv-canvas-content') as HTMLElement;
    const originalTransform = canvasContent ? canvasContent.style.transform : '';
    if (canvasContent) canvasContent.style.transform = 'none';

    try {
      const avatarDataUrl = await this.generateUndistortedAvatarDataUrl();

      const canvas = await html2canvas(pageEl, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF',
        onclone: (clonedDoc) => {
          this.prepareClonedDocForExport(clonedDoc, avatarDataUrl);
        },
      });

      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mime, 0.95);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${stateManager.getProject().name || 'CV'}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      eventBus.emit('ui:notification', { message: t('export.imgSuccess'), type: 'success' });
    } catch (e: any) {
      eventBus.emit('ui:notification', { message: t('export.imgError', { error: e.message }), type: 'error' });
    } finally {
      if (canvasContent) canvasContent.style.transform = originalTransform;
    }
  }

  /**
   * Pre-renders avatar into an exact 1:1 square canvas matching user's object-position crop,
   * shape clipping, and border. This completely bypasses html2canvas's aspect-ratio squashing bugs.
   */
  private async generateUndistortedAvatarDataUrl(): Promise<string | null> {
    const personal = stateManager.getContent().personal;
    if (!personal || !personal.avatarUrl) return null;

    try {
      const imgObj = await this.loadImageAsync(personal.avatarUrl);
      if (!imgObj || imgObj.naturalWidth === 0 || imgObj.naturalHeight === 0) return null;

      const size = personal.avatarSize || 95;
      const shape = personal.avatarShape || 'circle';
      const posX = personal.avatarPosX !== undefined ? personal.avatarPosX : 50;
      const posY = personal.avatarPosY !== undefined ? personal.avatarPosY : 50;
      const hasBorder = !!personal.avatarBorder;

      // 3x high-resolution canvas for crystal clear print quality
      const dpr = 3;
      const canvasSize = size * dpr;
      const canvas = document.createElement('canvas');
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Exact object-fit: cover math with object-position
      const srcW = imgObj.naturalWidth;
      const srcH = imgObj.naturalHeight;
      const scale = Math.max(canvasSize / srcW, canvasSize / srcH);
      const drawnW = srcW * scale;
      const drawnH = srcH * scale;
      const drawnX = (canvasSize - drawnW) * (posX / 100);
      const drawnY = (canvasSize - drawnH) * (posY / 100);

      ctx.save();
      ctx.beginPath();
      if (shape === 'circle') {
        ctx.arc(canvasSize / 2, canvasSize / 2, canvasSize / 2, 0, Math.PI * 2);
      } else if (shape === 'rounded') {
        const r = 16 * dpr;
        if (typeof (ctx as any).roundRect === 'function') {
          (ctx as any).roundRect(0, 0, canvasSize, canvasSize, r);
        } else {
          ctx.arc(canvasSize / 2, canvasSize / 2, canvasSize / 2, 0, Math.PI * 2);
        }
      } else if (shape === 'square') {
        const r = 4 * dpr;
        if (typeof (ctx as any).roundRect === 'function') {
          (ctx as any).roundRect(0, 0, canvasSize, canvasSize, r);
        } else {
          ctx.rect(0, 0, canvasSize, canvasSize);
        }
      } else if (shape === 'diamond') {
        ctx.moveTo(canvasSize / 2, 0);
        ctx.lineTo(canvasSize, canvasSize / 2);
        ctx.lineTo(canvasSize / 2, canvasSize);
        ctx.lineTo(0, canvasSize / 2);
      } else if (shape === 'hexagon') {
        ctx.moveTo(canvasSize * 0.5, 0);
        ctx.lineTo(canvasSize, canvasSize * 0.25);
        ctx.lineTo(canvasSize, canvasSize * 0.75);
        ctx.lineTo(canvasSize * 0.5, canvasSize);
        ctx.lineTo(0, canvasSize * 0.75);
        ctx.lineTo(0, canvasSize * 0.25);
      } else {
        ctx.arc(canvasSize / 2, canvasSize / 2, canvasSize / 2, 0, Math.PI * 2);
      }
      ctx.closePath();
      ctx.clip();

      // Draw undistorted image with perfect aspect ratio
      ctx.drawImage(imgObj, drawnX, drawnY, drawnW, drawnH);

      // If border enabled, draw outer border stroke
      if (hasBorder) {
        const theme = stateManager.getProject().theme;
        ctx.strokeStyle = theme.primaryLight || '#F0F9FF';
        ctx.lineWidth = 3 * dpr;
        ctx.stroke();
      }
      ctx.restore();

      return canvas.toDataURL('image/png');
    } catch (e) {
      console.warn('[ExportEngine] Unable to generate canvas avatar (CORS/tainted):', e);
      return null;
    }
  }

  private prepareClonedDocForExport(clonedDoc: Document, avatarDataUrl: string | null): void {
    const project = stateManager.getProject();
    const leftColPercent = project.theme.leftColumnWidthPercent || 62;

    // Enforce exact 2-column grid geometry on all content grids in cloned doc
    clonedDoc.querySelectorAll<HTMLElement>('.cv-content-grid').forEach((grid) => {
      grid.style.display = 'grid';
      grid.style.width = '100%';
      grid.style.boxSizing = 'border-box';
      grid.style.setProperty('--grid-left-width', `${leftColPercent}%`);
      grid.style.gridTemplateColumns = `${leftColPercent}% calc(100% - ${leftColPercent}%)`;
    });

    clonedDoc.querySelectorAll<HTMLElement>('.cv-column-left').forEach((col) => {
      col.style.gridColumn = '1 / 2';
      col.style.minWidth = '0';
      col.style.boxSizing = 'border-box';
      col.style.paddingRight = '14px';
    });

    clonedDoc.querySelectorAll<HTMLElement>('.cv-column-right').forEach((col) => {
      col.style.gridColumn = '2 / 3';
      col.style.minWidth = '0';
      col.style.boxSizing = 'border-box';
      col.style.paddingLeft = '14px';
      col.style.width = 'auto';
    });

    // Also hide any editor handles, page badges, delete buttons in clonedDoc
    clonedDoc.querySelectorAll<HTMLElement>(
      '.page-header-badge, .cv-col-resizer, .col-resizer-handle, .col-resizer-tooltip, .canvas-item-del-btn, .canvas-item-del-btn-inline, .block-drag-handle, .artboard-resize-overlay, .artboard-dim-badge'
    ).forEach((el) => {
      el.style.display = 'none';
      el.style.visibility = 'hidden';
    });

    // Apply high-res un-distorted avatar if available
    if (avatarDataUrl) {
      const avatarContainers = clonedDoc.querySelectorAll<HTMLElement>('.header-avatar-container');
      avatarContainers.forEach((container) => {
        container.style.border = 'none';
        container.style.boxShadow = 'none';
        container.style.background = 'transparent';
        container.style.clipPath = 'none';
        container.style.transform = 'none';
        container.style.overflow = 'visible';

        const imgEl = container.querySelector<HTMLImageElement>('.cv-avatar-img');
        if (imgEl) {
          imgEl.src = avatarDataUrl;
          imgEl.style.objectFit = 'contain';
          imgEl.style.objectPosition = 'center';
          imgEl.style.transform = 'none';
          imgEl.style.borderRadius = '0';
          imgEl.style.width = '100%';
          imgEl.style.height = '100%';
        }

        const overlay = container.querySelector<HTMLElement>('.avatar-hover-overlay');
        if (overlay) overlay.style.display = 'none';
      });
    }
  }

  private loadImageAsync(url: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const existingImg = document.querySelector<HTMLImageElement>('.cv-avatar-img');
      if (existingImg && existingImg.complete && existingImg.naturalWidth > 0) {
        resolve(existingImg);
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  /**
   * Export clean portable JSON.
   */
  public exportToJson(): void {
    const content = stateManager.getContent();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(content, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `${stateManager.getProject().name || 'CV'}_data.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    eventBus.emit('ui:notification', { message: t('export.jsonSuccess'), type: 'success' });
  }
}

export const exportEngine = ExportEngine.getInstance();
