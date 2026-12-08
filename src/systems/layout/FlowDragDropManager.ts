import { BlockNode } from '../../types/canvas';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';
import { t } from '../i18n/I18nManager';

export class FlowDragDropManager {
  private static isDragging = false;
  private static activeBlock: BlockNode | null = null;
  private static activeElement: HTMLElement | null = null;
  private static ghostElement: HTMLElement | null = null;
  private static placeholderElement: HTMLElement | null = null;

  /**
   * Attaches flow drag-and-drop interaction to a rendered block node.
   */
  public static attachBlock(el: HTMLElement, block: BlockNode): void {
    // Look for dedicated drag handles or grips
    const handles = el.querySelectorAll<HTMLElement>('.block-drag-handle, .section-title-grip');

    handles.forEach((handle) => {
      handle.style.cursor = 'grab';

      handle.addEventListener('mousedown', (e: MouseEvent) => {
        // Only accept primary mouse button
        if (e.button !== 0) return;

        // Don't drag if clicking buttons or inputs inside handle
        const target = e.target as HTMLElement;
        if (target.closest('.btn-block-action, input, button, [contenteditable="true"]')) {
          return;
        }

        e.stopPropagation();
        this.initiateDragTracking(e, block, el);
      });
    });
  }

  private static initiateDragTracking(e: MouseEvent, block: BlockNode, el: HTMLElement): void {
    const startX = e.clientX;
    const startY = e.clientY;
    let hasStarted = false;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      // Distance threshold: 5px movement before initiating drag
      if (!hasStarted) {
        if (Math.sqrt(dx * dx + dy * dy) > 5) {
          hasStarted = true;
          this.startDrag(moveEvent, block, el);
        }
        return;
      }

      this.updateDrag(moveEvent);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      if (hasStarted) {
        this.finishDrag();
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  private static startDrag(e: MouseEvent, block: BlockNode, el: HTMLElement): void {
    this.isDragging = true;
    this.activeBlock = block;
    this.activeElement = el;

    document.body.classList.add('is-flow-dragging-active');

    // 1. Mark dragged element
    el.classList.add('is-flow-dragging');

    // 2. Create Floating Drag Ghost
    const ghost = document.createElement('div');
    ghost.className = 'cv-flow-drag-ghost';
    ghost.innerHTML = `
      <div class="ghost-icon"><i class="fa-solid ${block.icon || 'fa-cube'}"></i></div>
      <div class="ghost-info">
        <span class="ghost-title">${block.title}</span>
        <span class="ghost-hint">${t('dragDrop.ghostHint')}</span>
      </div>
    `;
    document.body.appendChild(ghost);
    this.ghostElement = ghost;
    this.positionGhost(e.clientX, e.clientY);

    // 3. Create Drop Placeholder
    const placeholder = document.createElement('div');
    placeholder.className = 'cv-flow-drop-placeholder';
    placeholder.innerHTML = `
      <div class="drop-placeholder-box">
        <i class="fa-solid fa-arrow-down-long"></i>
        <span>${t('dragDrop.placeholderNewPos', { title: block.title })}</span>
      </div>
    `;
    this.placeholderElement = placeholder;

    // Insert placeholder right next to the current element
    if (el.parentElement) {
      el.parentElement.insertBefore(placeholder, el.nextSibling);
    }
  }

  private static positionGhost(clientX: number, clientY: number): void {
    if (!this.ghostElement) return;
    this.ghostElement.style.left = `${clientX + 16}px`;
    this.ghostElement.style.top = `${clientY + 16}px`;
  }

  private static updateDrag(e: MouseEvent): void {
    if (!this.isDragging || !this.placeholderElement || !this.activeElement) return;

    this.positionGhost(e.clientX, e.clientY);

    // Find candidate columns across all pages
    const columns = Array.from(document.querySelectorAll<HTMLElement>('.cv-column-left, .cv-column-right'));
    if (columns.length === 0) return;

    // Determine target column by cursor position
    let bestColumn: HTMLElement | null = null;
    let minDistance = Infinity;

    for (const col of columns) {
      const rect = col.getBoundingClientRect();
      // Check if cursor is horizontally within column bounds (with some margin)
      if (e.clientX >= rect.left - 20 && e.clientX <= rect.right + 20) {
        bestColumn = col;
        break;
      }

      // Fallback: calculate horizontal distance to center of column
      const colCenterX = (rect.left + rect.right) / 2;
      const dist = Math.abs(e.clientX - colCenterX);
      if (dist < minDistance) {
        minDistance = dist;
        bestColumn = col;
      }
    }

    if (!bestColumn) return;

    // Find siblings inside bestColumn (excluding activeElement and placeholderElement)
    const siblings = Array.from(
      bestColumn.querySelectorAll<HTMLElement>(':scope > .cv-block-node')
    ).filter((child) => child !== this.activeElement && child !== this.placeholderElement);

    if (siblings.length === 0) {
      // Empty column
      bestColumn.appendChild(this.placeholderElement);
      return;
    }

    // Determine insertion position based on cursor Y
    let inserted = false;
    for (const sibling of siblings) {
      const sRect = sibling.getBoundingClientRect();
      const midY = sRect.top + sRect.height / 2;

      if (e.clientY < midY) {
        bestColumn.insertBefore(this.placeholderElement, sibling);
        inserted = true;
        break;
      }
    }

    if (!inserted) {
      // Place at the bottom of the column
      bestColumn.appendChild(this.placeholderElement);
    }
  }

  private static finishDrag(): void {
    if (!this.isDragging) return;

    document.body.classList.remove('is-flow-dragging-active');

    if (this.ghostElement) {
      this.ghostElement.remove();
      this.ghostElement = null;
    }

    if (!this.placeholderElement || !this.activeElement || !this.activeBlock) {
      this.resetState();
      return;
    }

    const finalColumnEl = this.placeholderElement.parentElement;
    if (!finalColumnEl || !finalColumnEl.hasAttribute('data-col')) {
      // Dropped outside a valid column: cancel move
      this.placeholderElement.remove();
      this.resetState();
      return;
    }

    const targetColumn = finalColumnEl.getAttribute('data-col') as 'left' | 'right';
    const pageEl = finalColumnEl.closest('.cv-artboard-page');
    const targetPageIndex = pageEl ? parseInt(pageEl.getAttribute('data-page-index') || '0', 10) : this.activeBlock.pageIndex;

    // Swap placeholder with real element in DOM
    finalColumnEl.insertBefore(this.activeElement, this.placeholderElement);
    this.placeholderElement.remove();

    // Recalculate sequence and column for all blocks in project
    const project = stateManager.getProject();
    const updatedBlocks = [...project.blocks];

    // Update active block
    const blockInState = updatedBlocks.find((b) => b.id === this.activeBlock!.id);
    if (blockInState) {
      blockInState.column = targetColumn;
      blockInState.pageIndex = targetPageIndex;
    }

    // Assign sequential order (0, 1, 2, ...) to all blocks in DOM order
    document.querySelectorAll<HTMLElement>('.cv-artboard-page').forEach((pEl) => {
      const pIdx = parseInt(pEl.getAttribute('data-page-index') || '0', 10);
      ['left', 'right'].forEach((cName) => {
        const colContainer = pEl.querySelector(`[data-col="${cName}"]`);
        if (colContainer) {
          const blockNodes = Array.from(colContainer.querySelectorAll(':scope > .cv-block-node'));
          blockNodes.forEach((node, orderIndex) => {
            const bId = node.getAttribute('data-block-id');
            const targetB = updatedBlocks.find((x) => x.id === bId);
            if (targetB) {
              targetB.order = orderIndex;
              targetB.column = cName as 'left' | 'right';
              targetB.pageIndex = pIdx;
            }
          });
        }
      });
    });

    const blockTitle = this.activeBlock.title;
    const colLabel = targetColumn === 'left' ? t('dragDrop.colMain') : t('dragDrop.colSidebar');

    this.resetState();

    // Commit new block order to state (also records history & triggers reactive render)
    stateManager.reorderBlocks(updatedBlocks);
    stateManager.selectBlock(blockInState ? blockInState.id : null);

    eventBus.emit('ui:notification', {
      message: t('dragDrop.movedToast', { title: blockTitle, col: colLabel }),
      type: 'success',
    });
  }

  private static resetState(): void {
    if (this.activeElement) {
      this.activeElement.classList.remove('is-flow-dragging');
    }
    this.isDragging = false;
    this.activeBlock = null;
    this.activeElement = null;
    this.ghostElement = null;
    this.placeholderElement = null;
  }
}
