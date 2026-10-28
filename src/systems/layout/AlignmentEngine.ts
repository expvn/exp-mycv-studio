import { BlockNode } from '../../types/canvas';
import { stateManager } from '../core/StateManager';
import { historyManager } from '../history/HistoryManager';
import { MoveBlockCommand } from '../history/Commands';

export class AlignmentEngine {
  public static alignLeft(blockId: string): void {
    const block = stateManager.getProject().blocks.find((b) => b.id === blockId);
    if (!block) return;
    const padding = 20;
    const cmd = new MoveBlockCommand(blockId, block.x, block.y, padding, block.y);
    historyManager.execute(cmd, true);
  }

  public static alignCenter(blockId: string): void {
    const block = stateManager.getProject().blocks.find((b) => b.id === blockId);
    if (!block) return;
    const pageWidth = stateManager.getProject().pageDimensions.widthPx;
    const newX = Math.round((pageWidth - block.width) / 2);
    const cmd = new MoveBlockCommand(blockId, block.x, block.y, newX, block.y);
    historyManager.execute(cmd, true);
  }

  public static alignRight(blockId: string): void {
    const block = stateManager.getProject().blocks.find((b) => b.id === blockId);
    if (!block) return;
    const pageWidth = stateManager.getProject().pageDimensions.widthPx;
    const padding = 20;
    const newX = Math.round(pageWidth - block.width - padding);
    const cmd = new MoveBlockCommand(blockId, block.x, block.y, newX, block.y);
    historyManager.execute(cmd, true);
  }

  public static alignTop(blockId: string): void {
    const block = stateManager.getProject().blocks.find((b) => b.id === blockId);
    if (!block) return;
    const padding = 20;
    const cmd = new MoveBlockCommand(blockId, block.x, block.y, block.x, padding);
    historyManager.execute(cmd, true);
  }

  public static alignMiddle(blockId: string): void {
    const block = stateManager.getProject().blocks.find((b) => b.id === blockId);
    if (!block) return;
    const pageHeight = stateManager.getProject().pageDimensions.heightPx;
    const newY = Math.round((pageHeight - block.height) / 2);
    const cmd = new MoveBlockCommand(blockId, block.x, block.y, block.x, newY);
    historyManager.execute(cmd, true);
  }

  public static alignBottom(blockId: string): void {
    const block = stateManager.getProject().blocks.find((b) => b.id === blockId);
    if (!block) return;
    const pageHeight = stateManager.getProject().pageDimensions.heightPx;
    const padding = 20;
    const newY = Math.round(pageHeight - block.height - padding);
    const cmd = new MoveBlockCommand(blockId, block.x, block.y, block.x, newY);
    historyManager.execute(cmd, true);
  }

  public static bringToFront(blockId: string): void {
    const blocks = stateManager.getProject().blocks;
    const maxZ = Math.max(...blocks.map((b) => b.zIndex || 1), 1);
    const block = blocks.find((b) => b.id === blockId);
    if (block) {
      block.zIndex = maxZ + 1;
      stateManager.updateBlock(block);
    }
  }

  public static sendToBack(blockId: string): void {
    const blocks = stateManager.getProject().blocks;
    const minZ = Math.min(...blocks.map((b) => b.zIndex || 1), 1);
    const block = blocks.find((b) => b.id === blockId);
    if (block) {
      block.zIndex = Math.max(0, minZ - 1);
      stateManager.updateBlock(block);
    }
  }
}
