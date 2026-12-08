import { stateManager } from '../systems/core/StateManager';
import { canvasEngine } from '../systems/canvas/CanvasEngine';
import { layoutEngine } from '../systems/layout/LayoutEngine';
import { ElementRenderer } from '../systems/elements/ElementRenderer';
import { eventBus } from '../systems/core/EventBus';
import { t } from '../systems/i18n/I18nManager';

export class CanvasView {
  private element: HTMLElement;
  private canvasContent!: HTMLElement;

  constructor() {
    this.element = document.createElement('main');
    this.element.className = 'cv-canvas-viewport';
    this.render();
    this.setupListeners();
  }

  public getElement(): HTMLElement {
    return this.element;
  }

  private render(): void {
    this.element.innerHTML = `
      <div class="cv-canvas-content">
        <!-- Pages will be rendered dynamically here -->
      </div>
    `;

    this.canvasContent = this.element.querySelector('.cv-canvas-content') as HTMLElement;
    canvasEngine.bindElements(this.element, this.canvasContent);
    this.renderPages();
  }

  public renderPages(): void {
    this.canvasContent.innerHTML = '';
    const project = stateManager.getProject();
    const content = stateManager.getContent();
    const dims = project.pageDimensions;

    for (let pageIdx = 0; pageIdx < project.pageCount; pageIdx++) {
      const pageWrapper = document.createElement('div');
      pageWrapper.className = 'page-container-wrap';

      // Page header info badge
      const pageHeader = document.createElement('div');
      pageHeader.className = 'page-header-badge';
      pageHeader.innerHTML = `
        <span><i class="fa-solid fa-file"></i> ${t('canvas.pageBadge', {
          current: pageIdx + 1,
          total: project.pageCount,
          preset: dims.preset,
          width: dims.widthMm,
          height: dims.heightMm,
        })}</span>
      `;
      pageWrapper.appendChild(pageHeader);

      // The Artboard Page itself
      const pageEl = document.createElement('div');
      pageEl.id = `cv-artboard-page-${pageIdx}`;
      pageEl.className = `cv-artboard-page preset-${project.flowPreset} mode-${project.layoutMode}`;
      pageEl.setAttribute('data-page-index', pageIdx.toString());

      // Apply dimensions & Fonts
      pageEl.style.width = `${dims.widthPx}px`;
      pageEl.style.minHeight = `${dims.heightPx}px`;
      pageEl.style.height = `${dims.heightPx}px`;
      pageEl.style.setProperty('--font-headings', project.theme.fontHeadings);
      pageEl.style.setProperty('--font-body', project.theme.fontBody);
      pageEl.style.fontFamily = project.theme.fontBody;

      // Filter blocks for this page
      const pageBlocks = project.blocks.filter((b) => b.pageIndex === pageIdx && b.visible);

      if (project.layoutMode === 'freeform') {
        // Freeform canvas mode: absolute positioning
        pageBlocks.forEach((block) => {
          const isSelected = stateManager.getSelectedBlockId() === block.id;
          const renderedBlock = ElementRenderer.renderBlock(block, content, isSelected);
          pageEl.appendChild(renderedBlock);
        });
      } else {
        // Flow layout mode: Full-width blocks top + Dynamic Columns grid
        const fullBlocks = pageBlocks.filter((b) => b.type === 'header' || b.column === 'full');
        fullBlocks.sort((a, b) => a.order - b.order);
        fullBlocks.forEach((fb) => {
          const isSelected = stateManager.getSelectedBlockId() === fb.id;
          const renderedFull = ElementRenderer.renderBlock(fb, content, isSelected);
          pageEl.appendChild(renderedFull);
        });

        // Columns Grid
        const grid = document.createElement('div');
        grid.className = 'cv-content-grid';
        grid.style.setProperty('--grid-left-width', `${project.theme.leftColumnWidthPercent}%`);
        grid.style.gridTemplateColumns = `${project.theme.leftColumnWidthPercent}% calc(${100 - project.theme.leftColumnWidthPercent}%)`;

        // Left Column
        const leftCol = document.createElement('section');
        leftCol.className = 'cv-column-left';
        leftCol.setAttribute('data-col', 'left');

        // Column Resizer divider bar
        const resizerBar = document.createElement('div');
        resizerBar.className = 'cv-col-resizer';
        resizerBar.style.left = `${project.theme.leftColumnWidthPercent}%`;
        resizerBar.title = t('canvas.colResizerTitle');
        resizerBar.innerHTML = `
          <div class="col-resizer-line"></div>
          <div class="col-resizer-handle" title="${t('canvas.colResizerTitle')}">
            <i class="fa-solid fa-ellipsis-vertical"></i>
          </div>
          <div class="col-resizer-tooltip">${project.theme.leftColumnWidthPercent}% | ${100 - project.theme.leftColumnWidthPercent}%</div>
        `;
        layoutEngine.initColumnResizer(resizerBar, grid);

        // Right Column
        const rightCol = document.createElement('aside');
        rightCol.className = 'cv-column-right';
        rightCol.setAttribute('data-col', 'right');

        // Add blocks into respective columns
        const columnBlocks = pageBlocks.filter((b) => !fullBlocks.includes(b));
        columnBlocks.sort((a, b) => a.order - b.order);

        columnBlocks.forEach((block) => {
          const isSelected = stateManager.getSelectedBlockId() === block.id;
          const renderedBlock = ElementRenderer.renderBlock(block, content, isSelected);

          if (block.column === 'right') {
            rightCol.appendChild(renderedBlock);
          } else {
            leftCol.appendChild(renderedBlock);
          }
        });

        grid.appendChild(leftCol);
        grid.appendChild(resizerBar);
        grid.appendChild(rightCol);
        pageEl.appendChild(grid);
      }

      pageWrapper.appendChild(pageEl);
      this.canvasContent.appendChild(pageWrapper);
    }

    // Deselect click on empty canvas
    this.element.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (
        target.classList.contains('cv-canvas-viewport') ||
        target.classList.contains('cv-canvas-content') ||
        target.classList.contains('page-container-wrap')
      ) {
        stateManager.selectBlock(null);
      }
    });

    // Re-bind artboard resizer if active
    if (stateManager.isArtboardResizeActive()) {
      eventBus.emit('canvas:artboard-resize-active', { active: true });
    }
  }

  private setupListeners(): void {
    eventBus.on('state:project-updated', () => {
      this.renderPages();
    });

    eventBus.on('state:content-updated', () => {
      this.renderPages();
    });

    eventBus.on('theme:changed', () => {
      this.renderPages();
    });

    eventBus.on('i18n:language-changed', () => {
      this.renderPages();
    });

    eventBus.on('state:project-loaded', () => {
      this.renderPages();
      canvasEngine.fitToScreen();
    });

    eventBus.on('selection:changed', ({ blockId }) => {
      // Toggle selection styling without full re-render
      document.querySelectorAll('.cv-block-node').forEach((node) => {
        if (node.getAttribute('data-block-id') === blockId) {
          node.classList.add('is-selected');
        } else {
          node.classList.remove('is-selected');
        }
      });
    });

    eventBus.on('layout:column-split-changed', ({ leftWidthPercent }) => {
      document.querySelectorAll<HTMLElement>('.cv-content-grid').forEach((grid) => {
        grid.style.setProperty('--grid-left-width', `${leftWidthPercent}%`);
        grid.style.gridTemplateColumns = `${leftWidthPercent}% calc(${100 - leftWidthPercent}%)`;
      });
      document.querySelectorAll<HTMLElement>('.cv-col-resizer').forEach((resizer) => {
        resizer.style.left = `${leftWidthPercent}%`;
      });
      document.querySelectorAll<HTMLElement>('.col-resizer-tooltip').forEach((tt) => {
        tt.textContent = `${leftWidthPercent}% | ${100 - leftWidthPercent}%`;
      });
    });

    eventBus.on('canvas:dimensions-changed', ({ dimensions }) => {
      document.querySelectorAll<HTMLElement>('.cv-artboard-page').forEach((page) => {
        page.style.width = `${dimensions.widthPx}px`;
        page.style.minHeight = `${dimensions.heightPx}px`;
        page.style.height = `${dimensions.heightPx}px`;
      });
    });
  }
}
