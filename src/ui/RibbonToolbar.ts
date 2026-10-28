import { FONT_OPTIONS } from '../systems/theme/ThemeManager';
import { FormattingManager, FormattingScope } from '../systems/tools/FormattingManager';
import { AlignmentEngine } from '../systems/layout/AlignmentEngine';
import { stateManager } from '../systems/core/StateManager';
import { eventBus } from '../systems/core/EventBus';

export class RibbonToolbar {
  private element: HTMLElement;
  private scopeSelect!: HTMLSelectElement;
  private fontHeadingsSelect!: HTMLSelectElement;
  private fontBodySelect!: HTMLSelectElement;
  private fontSizeInput!: HTMLInputElement;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'app-ribbon';
    this.render();
    this.setupListeners();
  }

  public getElement(): HTMLElement {
    return this.element;
  }

  private render(): void {
    const currentTheme = stateManager.getProject().theme;

    this.element.innerHTML = `
      <div class="ribbon-inner">
        <!-- 1. Formatting Scope -->
        <div class="ribbon-group" title="Phạm vi áp dụng định dạng: Tự động, Khối chọn, hoặc Toàn tài liệu">
          <i class="fa-solid fa-bullseye ribbon-group-icon" style="color: #2563EB;"></i>
          <select id="ribbon-scope-select" class="ribbon-select ribbon-scope-select">
            <option value="auto">🎯 Tự động (Văn bản / Khối)</option>
            <option value="block">📦 Khối đang chọn</option>
            <option value="global">🌐 Toàn bộ tài liệu</option>
          </select>
        </div>

        <div class="ribbon-divider"></div>

        <!-- 2. Heading Font Family -->
        <div class="ribbon-group" title="Font chữ Tiêu đề (Headings)">
          <i class="fa-solid fa-heading ribbon-group-icon"></i>
          <span class="ribbon-label-prefix">T.Đề:</span>
          <select id="ribbon-font-headings" class="ribbon-select">
            ${FONT_OPTIONS.map(
              (f) =>
                `<option value="${f.id}" ${currentTheme.fontHeadings.includes(f.name.split(' ')[0]) ? 'selected' : ''}>${f.name.split(' ')[0]}</option>`
            ).join('')}
          </select>
        </div>

        <!-- 3. Body Font Family -->
        <div class="ribbon-group" title="Font chữ Nội dung (Body Text)">
          <i class="fa-solid fa-paragraph ribbon-group-icon"></i>
          <span class="ribbon-label-prefix">N.Dung:</span>
          <select id="ribbon-font-body" class="ribbon-select">
            ${FONT_OPTIONS.map(
              (f) =>
                `<option value="${f.id}" ${currentTheme.fontBody.includes(f.name.split(' ')[0]) ? 'selected' : ''}>${f.name.split(' ')[0]}</option>`
            ).join('')}
          </select>
        </div>

        <div class="ribbon-divider"></div>

        <!-- 4. Font Size -->
        <div class="ribbon-group" title="Cỡ chữ">
          <button id="btn-font-dec" class="btn-ribbon-sm" title="Giảm cỡ chữ"><i class="fa-solid fa-minus"></i></button>
          <input type="number" id="ribbon-font-size" class="ribbon-number-input" value="12" min="8" max="72" />
          <span class="ribbon-unit">px</span>
          <button id="btn-font-inc" class="btn-ribbon-sm" title="Tăng cỡ chữ"><i class="fa-solid fa-plus"></i></button>
        </div>

        <div class="ribbon-divider"></div>

        <!-- 5. Text Styles: Bold, Italic, Underline, Strikethrough -->
        <div class="ribbon-group">
          <button id="btn-format-bold" class="btn-ribbon" title="In đậm (Ctrl+B)"><i class="fa-solid fa-bold"></i></button>
          <button id="btn-format-italic" class="btn-ribbon" title="In nghiêng (Ctrl+I)"><i class="fa-solid fa-italic"></i></button>
          <button id="btn-format-underline" class="btn-ribbon" title="Gạch chân (Ctrl+U)"><i class="fa-solid fa-underline"></i></button>
          <button id="btn-format-strike" class="btn-ribbon" title="Gạch ngang"><i class="fa-solid fa-strikethrough"></i></button>
        </div>

        <div class="ribbon-divider"></div>

        <!-- 6. Colors: Text & Background/Highlight -->
        <div class="ribbon-group">
          <div class="color-picker-wrap" title="Màu chữ">
            <i class="fa-solid fa-font"></i>
            <span class="color-label">Màu:</span>
            <input type="color" id="ribbon-text-color" value="#2D2725" class="ribbon-color-input" />
          </div>
          <div class="color-picker-wrap" title="Màu nền / Highlight">
            <i class="fa-solid fa-fill-drip"></i>
            <span class="color-label">Nền:</span>
            <input type="color" id="ribbon-highlight-color" value="#FFE082" class="ribbon-color-input" />
          </div>
        </div>

        <div class="ribbon-divider"></div>

        <!-- 7. Text Align -->
        <div class="ribbon-group" title="Căn lề">
          <button id="btn-align-left" class="btn-ribbon" title="Căn trái"><i class="fa-solid fa-align-left"></i></button>
          <button id="btn-align-center" class="btn-ribbon" title="Căn giữa"><i class="fa-solid fa-align-center"></i></button>
          <button id="btn-align-right" class="btn-ribbon" title="Căn phải"><i class="fa-solid fa-align-right"></i></button>
          <button id="btn-align-justify" class="btn-ribbon" title="Căn đều 2 bên"><i class="fa-solid fa-align-justify"></i></button>
        </div>

        <div class="ribbon-divider"></div>

        <!-- 8. Lists & Spacing -->
        <div class="ribbon-group" title="Danh sách & Giãn dòng">
          <button id="btn-list-bullet" class="btn-ribbon" title="Danh sách dấu chấm"><i class="fa-solid fa-list-ul"></i></button>
          <button id="btn-list-number" class="btn-ribbon" title="Danh sách số thứ tự"><i class="fa-solid fa-list-ol"></i></button>
          <div class="ribbon-slider-wrap" title="Giãn dòng (Line height)">
            <i class="fa-solid fa-arrows-up-down"></i>
            <input type="range" id="ribbon-line-height" min="1.1" max="2.5" step="0.05" value="1.45" class="ribbon-range" />
            <span id="val-line-height" class="ribbon-val">1.45</span>
          </div>
        </div>

        <div class="ribbon-divider"></div>

        <!-- 9. Figma / Illustrator Alignment & Layer Order -->
        <div class="ribbon-group" title="Căn chỉnh vị trí & Lớp (Figma / Illustrator)">
          <button id="btn-obj-align-left" class="btn-ribbon" title="Căn sang lề trái"><i class="fa-solid fa-align-left"></i></button>
          <button id="btn-obj-align-center" class="btn-ribbon" title="Căn giữa trang theo chiều ngang"><i class="fa-solid fa-arrows-left-right"></i></button>
          <button id="btn-obj-align-right" class="btn-ribbon" title="Căn sang lề phải"><i class="fa-solid fa-align-right"></i></button>
          <button id="btn-obj-bring-front" class="btn-ribbon" title="Đưa lên trên cùng"><i class="fa-solid fa-layer-group"></i></button>
          <button id="btn-obj-send-back" class="btn-ribbon" title="Đưa xuống dưới cùng"><i class="fa-regular fa-clone"></i></button>
        </div>
      </div>
    `;

    this.scopeSelect = this.element.querySelector('#ribbon-scope-select') as HTMLSelectElement;
    this.fontHeadingsSelect = this.element.querySelector('#ribbon-font-headings') as HTMLSelectElement;
    this.fontBodySelect = this.element.querySelector('#ribbon-font-body') as HTMLSelectElement;
    this.fontSizeInput = this.element.querySelector('#ribbon-font-size') as HTMLInputElement;
  }

  private setupListeners(): void {
    // CRITICAL: Prevent buttons from stealing focus from text selection on mousedown
    this.element.querySelectorAll<HTMLElement>('.btn-ribbon, .btn-ribbon-sm').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
    });

    // Scope change
    this.scopeSelect.addEventListener('change', () => {
      FormattingManager.setScope(this.scopeSelect.value as FormattingScope);
    });

    // Heading font change
    this.fontHeadingsSelect.addEventListener('change', () => {
      FormattingManager.setFontHeadings(this.fontHeadingsSelect.value);
    });

    // Body font change
    this.fontBodySelect.addEventListener('change', () => {
      FormattingManager.setFontBody(this.fontBodySelect.value);
    });

    // Font size controls
    this.fontSizeInput.addEventListener('change', () => {
      const size = parseInt(this.fontSizeInput.value, 10);
      if (!isNaN(size)) FormattingManager.setFontSize(size);
    });

    this.element.querySelector('#btn-font-dec')?.addEventListener('click', () => {
      let size = parseInt(this.fontSizeInput.value, 10) || 12;
      size = Math.max(8, size - 1);
      this.fontSizeInput.value = size.toString();
      FormattingManager.setFontSize(size);
    });

    this.element.querySelector('#btn-font-inc')?.addEventListener('click', () => {
      let size = parseInt(this.fontSizeInput.value, 10) || 12;
      size = Math.min(72, size + 1);
      this.fontSizeInput.value = size.toString();
      FormattingManager.setFontSize(size);
    });

    // Text formatting
    this.element.querySelector('#btn-format-bold')?.addEventListener('click', () => FormattingManager.toggleBold());
    this.element.querySelector('#btn-format-italic')?.addEventListener('click', () => FormattingManager.toggleItalic());
    this.element.querySelector('#btn-format-underline')?.addEventListener('click', () => FormattingManager.toggleUnderline());
    this.element.querySelector('#btn-format-strike')?.addEventListener('click', () => FormattingManager.toggleStrikethrough());

    // Color pickers
    const textColorInput = this.element.querySelector('#ribbon-text-color') as HTMLInputElement;
    textColorInput?.addEventListener('input', () => FormattingManager.setTextColor(textColorInput.value));

    const highlightColorInput = this.element.querySelector('#ribbon-highlight-color') as HTMLInputElement;
    highlightColorInput?.addEventListener('input', () => FormattingManager.setBackgroundColor(highlightColorInput.value));

    // Alignments
    this.element.querySelector('#btn-align-left')?.addEventListener('click', () => FormattingManager.setTextAlign('left'));
    this.element.querySelector('#btn-align-center')?.addEventListener('click', () => FormattingManager.setTextAlign('center'));
    this.element.querySelector('#btn-align-right')?.addEventListener('click', () => FormattingManager.setTextAlign('right'));
    this.element.querySelector('#btn-align-justify')?.addEventListener('click', () => FormattingManager.setTextAlign('justify'));

    // Lists
    this.element.querySelector('#btn-list-bullet')?.addEventListener('click', () => FormattingManager.insertBulletList());
    this.element.querySelector('#btn-list-number')?.addEventListener('click', () => FormattingManager.insertNumberedList());

    // Line height slider
    const lhSlider = this.element.querySelector('#ribbon-line-height') as HTMLInputElement;
    const lhVal = this.element.querySelector('#val-line-height') as HTMLElement;
    lhSlider?.addEventListener('input', () => {
      const val = parseFloat(lhSlider.value);
      lhVal.textContent = val.toString();
      FormattingManager.setLineHeight(val);
    });

    // Object alignments (Figma style)
    this.element.querySelector('#btn-obj-align-left')?.addEventListener('click', () => {
      const id = stateManager.getSelectedBlockId();
      if (id) AlignmentEngine.alignLeft(id);
    });
    this.element.querySelector('#btn-obj-align-center')?.addEventListener('click', () => {
      const id = stateManager.getSelectedBlockId();
      if (id) AlignmentEngine.alignCenter(id);
    });
    this.element.querySelector('#btn-obj-align-right')?.addEventListener('click', () => {
      const id = stateManager.getSelectedBlockId();
      if (id) AlignmentEngine.alignRight(id);
    });
    this.element.querySelector('#btn-obj-bring-front')?.addEventListener('click', () => {
      const id = stateManager.getSelectedBlockId();
      if (id) AlignmentEngine.bringToFront(id);
    });
    this.element.querySelector('#btn-obj-send-back')?.addEventListener('click', () => {
      const id = stateManager.getSelectedBlockId();
      if (id) AlignmentEngine.sendToBack(id);
    });

    // Update ribbon inputs when a block is selected
    eventBus.on('selection:changed', ({ blockId }) => {
      if (blockId) {
        const block = stateManager.getSelectedBlock();
        if (block?.style?.fontSize) {
          this.fontSizeInput.value = block.style.fontSize.toString();
        }
        if (block?.style?.fontFamily) {
          this.syncSelectValue(this.fontBodySelect, block.style.fontFamily);
        }
        if (block?.style?.color) {
          textColorInput.value = block.style.color;
        }
        if (block?.style?.backgroundColor && block.style.backgroundColor !== 'transparent') {
          highlightColorInput.value = block.style.backgroundColor;
        }
      }
    });

    eventBus.on('theme:changed', ({ theme }) => {
      this.syncSelectValue(this.fontHeadingsSelect, theme.fontHeadings);
      this.syncSelectValue(this.fontBodySelect, theme.fontBody);
    });
  }

  private syncSelectValue(select: HTMLSelectElement, value: string): void {
    if (!select) return;
    for (let i = 0; i < select.options.length; i++) {
      if (value.includes(select.options[i].text) || select.options[i].value === value) {
        select.selectedIndex = i;
        break;
      }
    }
  }
}
