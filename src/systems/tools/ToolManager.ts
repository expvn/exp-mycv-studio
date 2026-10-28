import { ISubsystem } from '../../types/system';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';

export type ToolType = 'select' | 'hand' | 'text' | 'artboard';

export class ToolManager implements ISubsystem {
  readonly id = 'tool-system';
  readonly name = 'Tool & Interaction Engine';

  private static instance: ToolManager;

  private constructor() {}

  public static getInstance(): ToolManager {
    if (!ToolManager.instance) {
      ToolManager.instance = new ToolManager();
    }
    return ToolManager.instance;
  }

  public init(): void {
    window.addEventListener('keydown', this.handleToolShortcuts.bind(this));
    eventBus.on('tool:active-changed', ({ tool }) => {
      this.onToolChanged(tool as ToolType);
    });
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.handleToolShortcuts.bind(this));
  }

  public setActiveTool(tool: ToolType): void {
    stateManager.setActiveTool(tool);
    if (tool === 'artboard') {
      stateManager.setArtboardResizeActive(true);
    } else {
      stateManager.setArtboardResizeActive(false);
    }
  }

  private onToolChanged(tool: ToolType): void {
    const viewport = document.querySelector('.cv-canvas-viewport') as HTMLElement;
    if (viewport) {
      if (tool === 'hand') {
        viewport.style.cursor = 'grab';
      } else {
        viewport.style.cursor = 'default';
      }
    }
  }

  private handleToolShortcuts(e: KeyboardEvent): void {
    const target = e.target as HTMLElement;
    const isEditing =
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.getAttribute('contenteditable') === 'true');

    if (isEditing) return;

    switch (e.key.toLowerCase()) {
      case 'v':
        this.setActiveTool('select');
        break;
      case 'h':
        this.setActiveTool('hand');
        break;
      case 'a':
        this.setActiveTool('artboard');
        break;
      case 'escape':
        stateManager.selectBlock(null);
        this.setActiveTool('select');
        break;
      case 'delete':
      case 'backspace':
        const selectedId = stateManager.getSelectedBlockId();
        if (selectedId && selectedId !== 'block-header') {
          stateManager.removeBlock(selectedId);
        }
        break;
    }
  }
}

export const toolManager = ToolManager.getInstance();
