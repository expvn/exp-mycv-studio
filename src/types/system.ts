import { CVContent } from './cv';
import { CVProject, BlockNode, PageDimensions, FlowPreset, LayoutMode, CVTheme } from './canvas';
import { SupportedLanguage } from '../systems/i18n/types';

export interface ISubsystem {
  readonly id: string;
  readonly name: string;
  init(): Promise<void> | void;
  destroy?(): Promise<void> | void;
}

export interface ICommand {
  readonly description: string;
  execute(): void;
  undo(): void;
}

export type SystemEventMap = {
  // State events
  'state:project-loaded': { project: CVProject; content: CVContent };
  'state:project-saved': { name: string; folderPath: string };
  'state:content-updated': { content: CVContent; updatedPath?: string };
  'state:project-updated': { project: CVProject };
  
  // Selection events
  'selection:changed': { blockId: string | null; elementIds?: string[] };
  
  // Canvas events
  'canvas:page-added': { pageIndex: number };
  'canvas:page-deleted': { pageIndex: number };
  'canvas:page-reordered': { fromIndex: number; toIndex: number };
  'canvas:dimensions-changed': { dimensions: PageDimensions };
  'canvas:zoom-changed': { zoom: number };
  'canvas:pan-changed': { x: number; y: number };
  'canvas:artboard-resize-active': { active: boolean };
  
  // Layout events
  'layout:mode-changed': { mode: LayoutMode };
  'layout:flow-preset-changed': { preset: FlowPreset };
  'layout:column-split-changed': { leftWidthPercent: number };
  'layout:blocks-reordered': { blocks: BlockNode[] };
  
  // Block events
  'block:added': { block: BlockNode };
  'block:updated': { block: BlockNode };
  'block:removed': { blockId: string };
  'block:moved': { blockId: string; x: number; y: number };
  'block:resized': { blockId: string; width: number; height: number };
  
  // Theme & Style events
  'theme:changed': { theme: CVTheme };
  'theme:custom-color': { color: string };
  'theme:font-headings': { font: string };
  'theme:font-body': { font: string };
  'theme:fonts-updated': { systemFontsCount: number };
  
  // Tool events
  'tool:active-changed': { tool: string };
  'tool:format-action': { action: string; value?: unknown };
  
  // History events
  'history:can-undo-changed': { canUndo: boolean };
  'history:can-redo-changed': { canRedo: boolean };
  
  // Export events
  'export:trigger': { format: 'pdf' | 'print' | 'png' | 'json' };
  'export:completed': { format: string; message: string };
  
  // UI Dialog & Panel events
  'ui:modal-open': { modalId: string; data?: unknown };
  'ui:modal-close': { modalId: string };
  'ui:notification': { message: string; type?: 'info' | 'success' | 'warning' | 'error' };
  'ui:toggle-left-sidebar': { force?: boolean };
  'ui:toggle-right-inspector': { force?: boolean };
  'ui:left-panel-toggled': { collapsed: boolean };
  'ui:right-panel-toggled': { collapsed: boolean };

  // I18n events
  'i18n:language-changed': { language: SupportedLanguage };
};
