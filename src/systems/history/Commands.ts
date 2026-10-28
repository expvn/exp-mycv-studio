import { ICommand } from '../../types/system';
import { BlockNode, BlockStyle, FlowPreset, LayoutMode, PageDimensions, CVTheme } from '../../types/canvas';
import { CVContent } from '../../types/cv';
import { stateManager } from '../core/StateManager';

export class UpdateBlockStyleCommand implements ICommand {
  readonly description: string;
  private blockId: string;
  private prevStyle: BlockStyle;
  private nextStyle: BlockStyle;

  constructor(blockId: string, nextStyle: Partial<BlockStyle>, description = 'Thay đổi định dạng khối') {
    this.blockId = blockId;
    this.description = description;
    const block = stateManager.getProject().blocks.find((b) => b.id === blockId);
    this.prevStyle = { ...(block?.style || {}) };
    this.nextStyle = { ...this.prevStyle, ...nextStyle };
  }

  execute(): void {
    stateManager.updateBlockStyle(this.blockId, this.nextStyle);
  }

  undo(): void {
    stateManager.updateBlockStyle(this.blockId, this.prevStyle);
  }
}

export class MoveBlockCommand implements ICommand {
  readonly description = 'Di chuyển vị trí khối';
  constructor(
    private blockId: string,
    private prevX: number,
    private prevY: number,
    private nextX: number,
    private nextY: number
  ) {}

  execute(): void {
    stateManager.moveBlockPosition(this.blockId, this.nextX, this.nextY);
  }

  undo(): void {
    stateManager.moveBlockPosition(this.blockId, this.prevX, this.prevY);
  }
}

export class ResizeBlockCommand implements ICommand {
  readonly description = 'Thay đổi kích thước khối';
  constructor(
    private blockId: string,
    private prevW: number,
    private prevH: number,
    private nextW: number,
    private nextH: number
  ) {}

  execute(): void {
    stateManager.resizeBlock(this.blockId, this.nextW, this.nextH);
  }

  undo(): void {
    stateManager.resizeBlock(this.blockId, this.prevW, this.prevH);
  }
}

export class AddBlockCommand implements ICommand {
  readonly description: string;
  constructor(private block: BlockNode, description = 'Thêm khối mới') {
    this.description = description;
  }

  execute(): void {
    stateManager.addBlock(this.block);
  }

  undo(): void {
    stateManager.removeBlock(this.block.id);
  }
}

export class DeleteBlockCommand implements ICommand {
  readonly description: string;
  constructor(private block: BlockNode, description = 'Xóa khối') {
    this.description = description;
  }

  execute(): void {
    stateManager.removeBlock(this.block.id);
  }

  undo(): void {
    stateManager.addBlock(this.block);
  }
}

export class UpdateContentCommand implements ICommand {
  readonly description: string;
  private prevContent: CVContent;
  private nextContent: CVContent;

  constructor(nextContent: CVContent, description = 'Cập nhật nội dung CV') {
    this.description = description;
    this.prevContent = JSON.parse(JSON.stringify(stateManager.getContent()));
    this.nextContent = JSON.parse(JSON.stringify(nextContent));
  }

  execute(): void {
    stateManager.setContent(this.nextContent);
  }

  undo(): void {
    stateManager.setContent(this.prevContent);
  }
}

export class ChangeThemeCommand implements ICommand {
  readonly description: string;
  private prevTheme: CVTheme;
  private nextTheme: CVTheme;

  constructor(nextTheme: CVTheme, description = 'Đổi màu sắc / font chữ') {
    this.description = description;
    this.prevTheme = JSON.parse(JSON.stringify(stateManager.getProject().theme));
    this.nextTheme = JSON.parse(JSON.stringify(nextTheme));
  }

  execute(): void {
    stateManager.setTheme(this.nextTheme);
  }

  undo(): void {
    stateManager.setTheme(this.prevTheme);
  }
}

export class ResizePageDimensionsCommand implements ICommand {
  readonly description = 'Thay đổi kích thước trang canvas';
  private prevDims: PageDimensions;
  private nextDims: PageDimensions;

  constructor(nextDims: PageDimensions) {
    this.prevDims = JSON.parse(JSON.stringify(stateManager.getProject().pageDimensions));
    this.nextDims = JSON.parse(JSON.stringify(nextDims));
  }

  execute(): void {
    stateManager.setPageDimensions(this.nextDims);
  }

  undo(): void {
    stateManager.setPageDimensions(this.prevDims);
  }
}

export class ChangeFlowPresetCommand implements ICommand {
  readonly description: string;
  private prevPreset: FlowPreset;
  private nextPreset: FlowPreset;

  constructor(nextPreset: FlowPreset, description = 'Đổi bố cục trang') {
    this.description = description;
    this.prevPreset = stateManager.getProject().flowPreset;
    this.nextPreset = nextPreset;
  }

  execute(): void {
    stateManager.setFlowPreset(this.nextPreset);
  }

  undo(): void {
    stateManager.setFlowPreset(this.prevPreset);
  }
}
