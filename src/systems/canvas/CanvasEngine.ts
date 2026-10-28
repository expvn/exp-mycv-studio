import { ISubsystem } from '../../types/system';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';
import { ArtboardResizer } from './ArtboardResizer';

export class CanvasEngine implements ISubsystem {
  readonly id = 'canvas-system';
  readonly name = 'Canvas & Artboard Viewport Engine';

  private static instance: CanvasEngine;
  private canvasViewport: HTMLElement | null = null;
  private canvasContent: HTMLElement | null = null;
  private isPanning = false;
  private panStartX = 0;
  private panStartY = 0;
  private artboardResizer = new ArtboardResizer();

  private constructor() {}

  public static getInstance(): CanvasEngine {
    if (!CanvasEngine.instance) {
      CanvasEngine.instance = new CanvasEngine();
    }
    return CanvasEngine.instance;
  }

  public init(): void {
    this.setupEventListeners();
  }

  public bindElements(viewport: HTMLElement, content: HTMLElement): void {
    this.canvasViewport = viewport;
    this.canvasContent = content;
    this.setupPanAndZoom();
    this.updateTransform();
  }

  private setupEventListeners(): void {
    eventBus.on('canvas:zoom-changed', () => {
      this.updateTransform();
    });

    eventBus.on('canvas:pan-changed', () => {
      this.updateTransform();
    });

    eventBus.on('canvas:artboard-resize-active', ({ active }) => {
      const pageEl = document.querySelector('.cv-artboard-page') as HTMLElement;
      if (pageEl) {
        if (active) {
          this.artboardResizer.init(pageEl);
        } else {
          this.artboardResizer.destroy();
        }
      }
    });

    eventBus.on('canvas:dimensions-changed', () => {
      // Re-mount artboard resizer if active
      if (stateManager.isArtboardResizeActive()) {
        const pageEl = document.querySelector('.cv-artboard-page') as HTMLElement;
        if (pageEl) {
          this.artboardResizer.init(pageEl);
        }
      }
    });
  }

  private setupPanAndZoom(): void {
    if (!this.canvasViewport) return;

    // Pan with Hand tool or Middle click or Space+Drag
    this.canvasViewport.addEventListener('mousedown', (e: MouseEvent) => {
      const isHandTool = stateManager.getActiveTool() === 'hand';
      const isMiddleClick = e.button === 1;
      const isSpacePressed = (window as any).__spacePressed;

      if (isHandTool || isMiddleClick || isSpacePressed) {
        e.preventDefault();
        this.isPanning = true;
        this.panStartX = e.clientX - stateManager.getPan().x;
        this.panStartY = e.clientY - stateManager.getPan().y;
        if (this.canvasViewport) this.canvasViewport.style.cursor = 'grabbing';
      }
    });

    window.addEventListener('mousemove', (e: MouseEvent) => {
      if (!this.isPanning) return;
      const nextX = e.clientX - this.panStartX;
      const nextY = e.clientY - this.panStartY;
      stateManager.setPan(nextX, nextY);
    });

    window.addEventListener('mouseup', () => {
      if (this.isPanning) {
        this.isPanning = false;
        if (this.canvasViewport) {
          this.canvasViewport.style.cursor = stateManager.getActiveTool() === 'hand' ? 'grab' : 'default';
        }
      }
    });

    // Zoom on Ctrl + Wheel
    this.canvasViewport.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
          const currentZoom = stateManager.getZoom();
          stateManager.setZoom(currentZoom * zoomFactor);
        }
      },
      { passive: false }
    );

    // Track Space bar for quick pan
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target as HTMLElement)?.matches('input, textarea, [contenteditable="true"]')) {
        (window as any).__spacePressed = true;
        if (this.canvasViewport) this.canvasViewport.style.cursor = 'grab';
      }
    });

    window.addEventListener('keyup', (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        (window as any).__spacePressed = false;
        if (this.canvasViewport) {
          this.canvasViewport.style.cursor = stateManager.getActiveTool() === 'hand' ? 'grab' : 'default';
        }
      }
    });
  }

  public updateTransform(): void {
    if (!this.canvasContent) return;
    const zoom = stateManager.getZoom();
    const pan = stateManager.getPan();
    this.canvasContent.style.transform = `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`;
    this.canvasContent.style.transformOrigin = 'center top';
  }

  public zoomIn(): void {
    stateManager.setZoom(stateManager.getZoom() + 0.1);
  }

  public zoomOut(): void {
    stateManager.setZoom(stateManager.getZoom() - 0.1);
  }

  public resetZoom(): void {
    stateManager.setZoom(1.0);
    stateManager.setPan(0, 0);
  }

  public fitToScreen(): void {
    if (!this.canvasViewport || !this.canvasContent) return;
    const viewportWidth = this.canvasViewport.clientWidth - 80;
    const pageWidth = stateManager.getProject().pageDimensions.widthPx;
    if (pageWidth > 0) {
      const fitZoom = Math.min(1.2, Math.max(0.4, viewportWidth / pageWidth));
      stateManager.setZoom(fitZoom);
      stateManager.setPan(0, 0);
    }
  }
}

export const canvasEngine = CanvasEngine.getInstance();
