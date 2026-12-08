import { ISubsystem, ICommand } from '../../types/system';
import { eventBus } from '../core/EventBus';
import { t } from '../i18n/I18nManager';

export class HistoryManager implements ISubsystem {
  readonly id = 'history-system';
  readonly name = 'History & Undo/Redo Engine';

  private static instance: HistoryManager;
  private undoStack: ICommand[] = [];
  private redoStack: ICommand[] = [];
  private maxHistory: number = 50;
  private isExecuting: boolean = false;

  private constructor() {}

  public static getInstance(): HistoryManager {
    if (!HistoryManager.instance) {
      HistoryManager.instance = new HistoryManager();
    }
    return HistoryManager.instance;
  }

  public init(): void {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    this.emitHistoryState();
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
    this.undoStack = [];
    this.redoStack = [];
  }

  public execute(command: ICommand, shouldRun = true): void {
    if (this.isExecuting) return;

    this.isExecuting = true;
    try {
      if (shouldRun) {
        command.execute();
      }
      this.undoStack.push(command);
      if (this.undoStack.length > this.maxHistory) {
        this.undoStack.shift();
      }
      this.redoStack = [];
      this.emitHistoryState();
    } finally {
      this.isExecuting = false;
    }
  }

  public undo(): void {
    if (this.undoStack.length === 0 || this.isExecuting) return;

    this.isExecuting = true;
    try {
      const command = this.undoStack.pop()!;
      command.undo();
      this.redoStack.push(command);
      this.emitHistoryState();
      eventBus.emit('ui:notification', { message: t('history.undoneToast', { desc: command.description }), type: 'info' });
    } finally {
      this.isExecuting = false;
    }
  }

  public redo(): void {
    if (this.redoStack.length === 0 || this.isExecuting) return;

    this.isExecuting = true;
    try {
      const command = this.redoStack.pop()!;
      command.execute();
      this.undoStack.push(command);
      this.emitHistoryState();
      eventBus.emit('ui:notification', { message: t('history.redoneToast', { desc: command.description }), type: 'info' });
    } finally {
      this.isExecuting = false;
    }
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public clear(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.emitHistoryState();
  }

  private emitHistoryState(): void {
    eventBus.emit('history:can-undo-changed', { canUndo: this.canUndo() });
    eventBus.emit('history:can-redo-changed', { canRedo: this.canRedo() });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // If user is typing in input or textarea, don't hijack undo unless desired
    const target = e.target as HTMLElement;
    const isEditingText =
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.getAttribute('contenteditable') === 'true');

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      if (!e.shiftKey) {
        if (!isEditingText) {
          e.preventDefault();
          this.undo();
        }
      } else {
        if (!isEditingText) {
          e.preventDefault();
          this.redo();
        }
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      if (!isEditingText) {
        e.preventDefault();
        this.redo();
      }
    }
  }
}

export const historyManager = HistoryManager.getInstance();
