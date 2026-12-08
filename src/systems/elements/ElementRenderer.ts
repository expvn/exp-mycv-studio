import { BlockNode, SectionDisplayMode } from '../../types/canvas';
import {
  CVContent,
  ExperienceItem,
  EducationItem,
  SkillItem,
  ContactItem,
  CertificationItem,
  LanguageItem,
  AwardItem,
  ProjectItem,
  PublicationItem,
  ReferenceItem,
  InterestItem,
  VolunteerItem,
  SimpleListItem,
  ChecklistItem,
  NumberedListItem,
  HierarchyItem,
  TableRowItem,
  QuoteItem,
} from '../../types/cv';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';
import { FlowDragDropManager } from '../layout/FlowDragDropManager';
import { MarkdownParser } from '../../utils/markdownParser';
import { t } from '../i18n/I18nManager';

export class ElementRenderer {
  public static renderBlock(block: BlockNode, content: CVContent, isSelected: boolean): HTMLElement {
    const el = document.createElement('div');
    el.id = `rendered-${block.id}`;
    el.className = `cv-block-node cv-block-${block.type} ${isSelected ? 'is-selected' : ''}`;
    el.setAttribute('data-block-id', block.id);

    // Apply block custom style overrides
    if (block.style) {
      if (block.style.fontFamily) {
        el.style.fontFamily = block.style.fontFamily;
        el.style.setProperty('--font-headings', block.style.fontFamily);
        el.style.setProperty('--font-body', block.style.fontFamily);
      }
      if (block.style.fontSize) {
        el.style.fontSize = `${block.style.fontSize}px`;
        const base = block.style.fontSize;
        el.style.setProperty('--block-font-size', `${base}px`);
        el.style.setProperty('--block-body-size', `${base}px`);
        el.style.setProperty('--block-title-size', `${Math.round(base * 1.15)}px`);
        el.style.setProperty('--block-heading-size', `${Math.round(base * 1.35)}px`);
      }
      if (block.style.color) {
        el.style.color = block.style.color;
        el.style.setProperty('--block-text-color', block.style.color);
      }
      if (block.style.headingColor) {
        el.style.setProperty('--block-heading-color', block.style.headingColor);
        el.style.setProperty('--color-heading', block.style.headingColor);
      }
      if (block.style.backgroundColor) el.style.backgroundColor = block.style.backgroundColor;
      if (block.style.padding) el.style.padding = `${block.style.padding}px`;
      if (block.style.borderRadius) el.style.borderRadius = `${block.style.borderRadius}px`;
      if (block.style.borderColor) el.style.borderColor = block.style.borderColor;
      if (block.style.borderWidth) el.style.borderWidth = `${block.style.borderWidth}px`;
      if (block.style.textAlign) el.style.textAlign = block.style.textAlign;
      if (block.style.lineHeight) el.style.lineHeight = block.style.lineHeight.toString();
    }

    // In Freeform mode, apply absolute coordinates and dimensions
    if (stateManager.getProject().layoutMode === 'freeform') {
      el.style.position = 'absolute';
      el.style.left = `${block.x}px`;
      el.style.top = `${block.y}px`;
      el.style.width = `${block.width}px`;
      el.style.zIndex = `${block.zIndex || 1}`;
    }

    // Block header bar (only in editor mode when selected or hovered)
    const handleBar = document.createElement('div');
    handleBar.className = 'block-drag-handle';
    handleBar.title = t('canvas.dragHandleTitle', { title: block.title });
    handleBar.innerHTML = `
      <div class="drag-indicator"><i class="fa-solid fa-grip-vertical"></i></div>
      <span class="block-title-tag">${block.title}</span>
      <span class="block-drag-hint"><i class="fa-solid fa-arrows-up-down-left-right"></i> ${t('canvas.dragHint')}</span>
      <div class="block-quick-actions">
        <button class="btn-block-action btn-edit-section" title="${t('canvas.editSectionTooltip')}"><i class="fa-solid fa-pen-to-square"></i></button>
        <button class="btn-block-action btn-delete-section" title="${t('canvas.deleteSectionTooltip')}"><i class="fa-solid fa-trash-can"></i></button>
      </div>
    `;

    handleBar.querySelector('.btn-edit-section')?.addEventListener('click', (e) => {
      e.stopPropagation();
      eventBus.emit('ui:modal-open', { modalId: 'edit-section', data: block });
    });

    handleBar.querySelector('.btn-delete-section')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm(t('canvas.deleteBlockConfirm', { title: block.title }))) {
        stateManager.removeBlock(block.id);
      }
    });

    el.appendChild(handleBar);

    // Inner content container
    const inner = document.createElement('div');
    inner.className = 'cv-block-inner';

    switch (block.type) {
      case 'header':
        inner.appendChild(this.renderHeader(block, content.personal));
        break;
      case 'summary':
        inner.appendChild(this.renderSummary(block, content.personal));
        break;
      case 'experience':
        inner.appendChild(this.renderExperience(block, content.experiences || []));
        break;
      case 'education':
        inner.appendChild(this.renderEducation(block, content.educations || []));
        break;
      case 'skills':
        inner.appendChild(this.renderSkills(block, content.skills || []));
        break;
      case 'contact':
        inner.appendChild(this.renderContact(block, content.contacts || []));
        break;
      case 'certifications':
        inner.appendChild(this.renderCertifications(block, content.certifications || []));
        break;
      case 'languages':
        inner.appendChild(this.renderLanguages(block, content.languages || []));
        break;
      case 'awards':
        inner.appendChild(this.renderAwards(block, content.awards || []));
        break;
      case 'projects':
        inner.appendChild(this.renderProjects(block, content.projects || []));
        break;
      case 'publications':
        inner.appendChild(this.renderPublications(block, content.publications || []));
        break;
      case 'references':
        inner.appendChild(this.renderReferences(block, content.references || []));
        break;
      case 'interests':
        inner.appendChild(this.renderInterests(block, content.interests || []));
        break;
      case 'volunteering':
        inner.appendChild(this.renderVolunteering(block, content.volunteering || []));
        break;
      case 'text':
        inner.appendChild(this.renderCustomText(block));
        break;
      case 'shape':
        inner.appendChild(this.renderShape(block));
        break;
      case 'list':
        inner.appendChild(this.renderSimpleList(block, content.listItems || []));
        break;
      case 'checklist':
        inner.appendChild(this.renderChecklist(block, content.checklistItems || []));
        break;
      case 'numbered-list':
        inner.appendChild(this.renderNumberedList(block, content.numberedListItems || []));
        break;
      case 'hierarchy':
        inner.appendChild(this.renderHierarchy(block, content.hierarchyItems || []));
        break;
      case 'table':
        inner.appendChild(this.renderTable(block, content.tableRows || []));
        break;
      case 'quote':
        inner.appendChild(this.renderQuotes(block, content.quotes || []));
        break;
    }

    el.appendChild(inner);

    // Live sync for section title if edited inline
    const editableTitle = el.querySelector('.editable-section-title');
    if (editableTitle) {
      editableTitle.addEventListener('input', () => {
        block.title = editableTitle.textContent?.trim() || block.title;
      });
      editableTitle.addEventListener('blur', () => {
        block.title = editableTitle.textContent?.trim() || block.title;
        stateManager.updateBlock(block);
      });
    }

    // Click to select
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      stateManager.selectBlock(block.id);
    });

    // Attach drag & drop interactions depending on layout mode
    if (stateManager.getProject().layoutMode === 'freeform') {
      this.attachFreeformInteraction(el, block);
    } else {
      FlowDragDropManager.attachBlock(el, block);
    }

    return el;
  }

  // --- Section Title Renderer ---
  private static renderSectionTitle(title: string, icon = 'fa-star'): string {
    return `
      <div class="section-title-wrap">
        <h3 class="section-title">
          <span class="section-title-grip" title="${t('canvas.gripTooltip')}"><i class="fa-solid fa-grip-vertical"></i></span>
          <i class="fa-solid ${icon}"></i>
          <span contenteditable="true" spellcheck="false" class="editable-section-title">${title}</span>
        </h3>
      </div>
    `;
  }

  // --- 1. HEADER COMPONENT ---
  private static renderHeader(block: BlockNode, p: CVContent['personal']): HTMLElement {
    const header = document.createElement('header');
    const mode = block.displayMode || 'classic-left';
    header.className = `cv-header-component display-${mode}`;

    const avatarShapeClass = `shape-${p.avatarShape || 'circle'}`;
    const borderStyle = p.avatarBorder ? 'has-border' : '';
    const shadowStyle = p.avatarShadow ? 'has-shadow' : '';

    const avatarHtml = `
      <div class="header-avatar-container ${avatarShapeClass} ${borderStyle} ${shadowStyle}" style="width: ${p.avatarSize}px; height: ${p.avatarSize}px;">
        <img class="cv-avatar-img" crossorigin="anonymous" src="${p.avatarUrl}" alt="${p.fullName}" style="object-position: ${p.avatarPosX}% ${p.avatarPosY}%;">
        <div class="avatar-hover-overlay" title="${t('canvas.avatarHoverTooltip')}">
          <i class="fa-solid fa-camera"></i>
        </div>
      </div>
    `;

    if (mode === 'centered') {
      header.innerHTML = `
        <div class="header-centered-wrap">
          ${avatarHtml}
          <div class="header-info-centered">
            <h1 class="cv-name-text" contenteditable="true" spellcheck="false" data-field="personal.fullName">${p.fullName}</h1>
            <p class="cv-title-text" contenteditable="true" spellcheck="false" data-field="personal.jobTitle">${p.jobTitle}</p>
            <div class="header-divider-centered"></div>
            <p class="cv-summary-text" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
          </div>
        </div>
      `;
    } else if (mode === 'modern-banner') {
      header.innerHTML = `
        <div class="header-banner-container">
          <div class="header-banner-content">
            <h1 class="cv-name-text" contenteditable="true" spellcheck="false" data-field="personal.fullName">${p.fullName}</h1>
            <p class="cv-title-text" contenteditable="true" spellcheck="false" data-field="personal.jobTitle">${p.jobTitle}</p>
            <p class="cv-summary-text" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
          </div>
          ${avatarHtml}
        </div>
      `;
    } else if (mode === 'no-avatar') {
      header.innerHTML = `
        <div class="header-no-avatar-wrap">
          <h1 class="cv-name-text ats-name" contenteditable="true" spellcheck="false" data-field="personal.fullName">${p.fullName}</h1>
          <p class="cv-title-text ats-title" contenteditable="true" spellcheck="false" data-field="personal.jobTitle">${p.jobTitle}</p>
          <div class="header-divider"></div>
          <p class="cv-summary-text ats-summary" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
        </div>
      `;
    } else if (mode === 'compact-inline') {
      header.innerHTML = `
        <div class="header-compact-inline-wrap">
          <div class="header-compact-avatar">${avatarHtml}</div>
          <div class="header-compact-text">
            <h1 class="cv-name-text" contenteditable="true" spellcheck="false" data-field="personal.fullName">${p.fullName}</h1>
            <p class="cv-title-text" contenteditable="true" spellcheck="false" data-field="personal.jobTitle">${p.jobTitle}</p>
          </div>
        </div>
        <p class="cv-summary-text compact-summary" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
      `;
    } else {
      // classic-left (default)
      header.innerHTML = `
        <div class="header-info">
          <h1 class="cv-name-text" contenteditable="true" spellcheck="false" data-field="personal.fullName">${p.fullName}</h1>
          <p class="cv-title-text" contenteditable="true" spellcheck="false" data-field="personal.jobTitle">${p.jobTitle}</p>
          <div class="header-divider"></div>
          <p class="cv-summary-text" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
        </div>
        ${avatarHtml}
      `;
    }

    this.attachInlineEditListeners(header);

    header.querySelector('.avatar-hover-overlay')?.addEventListener('click', () => {
      eventBus.emit('ui:modal-open', { modalId: 'avatar-upload' });
    });

    return header;
  }

  // --- 2. SUMMARY COMPONENT ---
  private static renderSummary(block: BlockNode, p: CVContent['personal']): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'callout-box';
    wrap.className = `section-summary-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-quote-left');

    const contentDiv = document.createElement('div');
    if (mode === 'callout-box') {
      contentDiv.className = 'summary-callout-box';
      contentDiv.innerHTML = `
        <div class="callout-quote-icon"><i class="fa-solid fa-quote-left"></i></div>
        <p class="cv-summary-paragraph" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
      `;
    } else if (mode === 'minimal') {
      contentDiv.className = 'summary-minimal-box';
      contentDiv.innerHTML = `
        <p class="cv-summary-paragraph minimal-text" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
      `;
    } else {
      // paragraph
      contentDiv.className = 'summary-paragraph-box';
      contentDiv.innerHTML = `
        <p class="cv-summary-paragraph" contenteditable="true" spellcheck="false" data-field="personal.summary">${p.summary}</p>
      `;
    }

    wrap.appendChild(contentDiv);
    this.attachInlineEditListeners(wrap);
    return wrap;
  }

  private static getLocalizedSkillLevel(level: number, customLevel?: string): string {
    if (customLevel) return customLevel;
    if (level >= 90) return t('canvas.skillLevelExcellent');
    if (level >= 75) return t('canvas.skillLevelProficient');
    if (level >= 50) return t('canvas.skillLevelFair');
    return t('canvas.skillLevelBasic');
  }

  // --- 3. EXPERIENCE COMPONENT ---
  private static renderExperience(block: BlockNode, items: ExperienceItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'timeline';
    wrap.className = `section-experience-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-briefcase');

    const container = document.createElement('div');
    container.className = `experience-container exp-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `exp-item exp-item-${mode}`;

      const delBtn = `
        <button class="canvas-item-del-btn" title="${t('canvas.delExpTooltip')}" data-type="experiences" data-index="${idx}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      const achievementsHtml = `
        <ul class="achievement-list">
          ${item.achievements
            .map(
              (ach, achIdx) =>
                `<li contenteditable="true" spellcheck="false" data-field="experiences[${idx}].achievements[${achIdx}]">${ach}</li>`
            )
            .join('')}
        </ul>
      `;

      if (mode === 'cards') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="card-item-header">
            <div>
              <div class="role-title" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].role">${item.role}</div>
              <div class="company-name" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].company">${item.company}</div>
            </div>
            <div class="exp-badge-pill" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
          </div>
          ${achievementsHtml}
        `;
      } else if (mode === 'compact-list') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="compact-header-row">
            <span class="compact-date" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].startDate">${item.startDate} - ${item.endDate}</span>
            <span class="compact-sep">•</span>
            <strong class="role-title" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].role">${item.role}</strong>
            <span class="compact-sep">@</span>
            <span class="company-name" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].company">${item.company}</span>
          </div>
          ${achievementsHtml}
        `;
      } else if (mode === 'two-column') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="twocol-row">
            <div class="twocol-left">
              <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
              <div class="company-name" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].company">${item.company}</div>
            </div>
            <div class="twocol-right">
              <div class="role-title" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].role">${item.role}</div>
              ${achievementsHtml}
            </div>
          </div>
        `;
      } else if (mode === 'minimal') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="minimal-header">
            <span class="role-title" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].role">${item.role}</span>
            <span class="timeline-time" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].startDate">${item.startDate} - ${item.endDate}</span>
          </div>
          <div class="company-name" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].company">${item.company}</div>
          ${achievementsHtml}
        `;
      } else {
        // timeline (default)
        itemEl.className = 'timeline-item';
        itemEl.innerHTML = `
          ${delBtn}
          <div class="timeline-header">
            <div class="role-title" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].role">${item.role}</div>
            <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
          </div>
          <div class="company-name" contenteditable="true" spellcheck="false" data-field="experiences[${idx}].company">${item.company}</div>
          ${achievementsHtml}
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 4. EDUCATION COMPONENT ---
  private static renderEducation(block: BlockNode, items: EducationItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'timeline';
    wrap.className = `section-education-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-graduation-cap');

    const container = document.createElement('div');
    container.className = `education-container edu-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `edu-item edu-item-${mode}`;

      const delBtn = `
        <button class="canvas-item-del-btn" title="${t('canvas.delEduTooltip')}" data-type="educations" data-index="${idx}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      let detailHtml = '';
      if (item.details) {
        const raw = item.details.trim();
        if (raw.includes('\n') || raw.startsWith('-') || raw.startsWith('•') || raw.startsWith('*')) {
          const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          detailHtml = `
            <ul class="achievement-list education-achievement-list">
              ${lines
                .map((line) => {
                  const cleaned = line.replace(/^[-•*]\s*/, '');
                  return `<li contenteditable="true" spellcheck="false" data-field="educations[${idx}].details">${cleaned}</li>`;
                })
                .join('')}
            </ul>
          `;
        } else {
          detailHtml = `<div class="education-detail" contenteditable="true" spellcheck="false" data-field="educations[${idx}].details">${item.details}</div>`;
        }
      }

      if (mode === 'cards') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="card-item-header">
            <div>
              <div class="education-title" contenteditable="true" spellcheck="false" data-field="educations[${idx}].degree">${item.degree}</div>
              <div class="company-name" contenteditable="true" spellcheck="false" data-field="educations[${idx}].school">${item.school}</div>
            </div>
            <div class="exp-badge-pill" contenteditable="true" spellcheck="false" data-field="educations[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
          </div>
          ${detailHtml}
        `;
      } else if (mode === 'compact-list') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="compact-header-row">
            <span class="compact-date" contenteditable="true" spellcheck="false" data-field="educations[${idx}].startDate">${item.startDate} - ${item.endDate}</span>
            <span class="compact-sep">•</span>
            <strong class="education-title" contenteditable="true" spellcheck="false" data-field="educations[${idx}].degree">${item.degree}</strong>
            <span class="compact-sep">-</span>
            <span class="company-name" contenteditable="true" spellcheck="false" data-field="educations[${idx}].school">${item.school}</span>
          </div>
          ${detailHtml}
        `;
      } else if (mode === 'two-column') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="twocol-row">
            <div class="twocol-left">
              <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="educations[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
              <div class="company-name" contenteditable="true" spellcheck="false" data-field="educations[${idx}].school">${item.school}</div>
            </div>
            <div class="twocol-right">
              <div class="education-title" contenteditable="true" spellcheck="false" data-field="educations[${idx}].degree">${item.degree}</div>
              ${detailHtml}
            </div>
          </div>
        `;
      } else if (mode === 'minimal') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="minimal-header">
            <span class="education-title" contenteditable="true" spellcheck="false" data-field="educations[${idx}].degree">${item.degree}</span>
            <span class="timeline-time" contenteditable="true" spellcheck="false" data-field="educations[${idx}].startDate">${item.startDate} - ${item.endDate}</span>
          </div>
          <div class="company-name" contenteditable="true" spellcheck="false" data-field="educations[${idx}].school">${item.school}</div>
          ${detailHtml}
        `;
      } else {
        // timeline (default)
        itemEl.className = 'timeline-item education-item';
        itemEl.innerHTML = `
          ${delBtn}
          <div class="timeline-header">
            <div class="education-title" contenteditable="true" spellcheck="false" data-field="educations[${idx}].degree">${item.degree}</div>
            <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="educations[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
          </div>
          <div class="company-name" contenteditable="true" spellcheck="false" data-field="educations[${idx}].school">${item.school}</div>
          ${detailHtml}
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 5. SKILLS COMPONENT ---
  private static renderSkills(block: BlockNode, items: SkillItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'progress-bars';
    wrap.className = `section-skills-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-microscope');

    const container = document.createElement('div');
    container.className = `skills-container display-${mode}`;

    switch (mode) {
      // User-requested: Detailed list with bold name + colon + description bullet points
      case 'detailed-list': {
        const list = document.createElement('ul');
        list.className = 'skills-detailed-list';
        items.forEach((skill, idx) => {
          const li = document.createElement('li');
          li.className = 'skill-detailed-item';
          const level = skill.level || 85;
          const levelText = this.getLocalizedSkillLevel(level, skill.customLevel);

          li.innerHTML = `
            <div class="skill-detailed-marker"><i class="fa-solid fa-angle-right"></i></div>
            <div class="skill-detailed-body">
              <strong class="skill-detailed-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}:</strong>
              <span class="skill-detailed-desc" contenteditable="true" spellcheck="false" data-field="skills[${idx}].description">${skill.description || t('canvas.skillDescPlaceholder')}</span>
            </div>
            <div class="skill-detailed-right">
              <span class="skill-detailed-badge">${levelText}</span>
              <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          `;
          list.appendChild(li);
        });
        container.appendChild(list);
        break;
      }

      case 'two-column': {
        const grid = document.createElement('div');
        grid.className = 'skills-twocol-grid';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const colItem = document.createElement('div');
          colItem.className = 'skill-twocol-item';
          colItem.innerHTML = `
            <div class="skill-label-row">
              <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
              <div style="display: flex; align-items: center; gap: 4px;">
                <span class="skill-val-pill">${level}%</span>
                <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </div>
            <div class="skill-progress-track">
              <div class="skill-progress-fill" style="width: ${level}%;"></div>
            </div>
          `;
          grid.appendChild(colItem);
        });
        container.appendChild(grid);
        break;
      }

      case 'tags': {
        const tagList = document.createElement('div');
        tagList.className = 'skills-tag-list';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const levelText = this.getLocalizedSkillLevel(level, skill.customLevel);
          const tag = document.createElement('span');
          tag.className = 'skill-tag';
          tag.innerHTML = `
            <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
            <span class="tag-level-badge">${levelText}</span>
            <button class="canvas-item-del-btn-inline" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">&times;</button>
          `;
          tagList.appendChild(tag);
        });
        container.appendChild(tagList);
        break;
      }

      case 'stars': {
        const list = document.createElement('div');
        list.className = 'skills-stars-list';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const starCount = Math.min(5, Math.max(1, Math.round(level / 20)));
          const row = document.createElement('div');
          row.className = 'skill-stars-row';

          let starsHtml = '';
          for (let s = 1; s <= 5; s++) {
            if (s <= starCount) {
              starsHtml += '<i class="fa-solid fa-star star-filled"></i>';
            } else {
              starsHtml += '<i class="fa-regular fa-star star-empty"></i>';
            }
          }

          row.innerHTML = `
            <div class="skill-name-wrap">
              <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
            </div>
            <div class="skill-stars-right">
              <div class="skill-stars-wrap">${starsHtml}</div>
              <span class="skill-star-score">${starCount}/5</span>
              <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          `;
          list.appendChild(row);
        });
        container.appendChild(list);
        break;
      }

      case 'dots': {
        const list = document.createElement('div');
        list.className = 'skills-dots-list';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const dotCount = Math.min(5, Math.max(1, Math.round(level / 20)));
          const row = document.createElement('div');
          row.className = 'skill-dots-row';

          let dotsHtml = '';
          for (let d = 1; d <= 5; d++) {
            if (d <= dotCount) {
              dotsHtml += '<span class="skill-dot dot-filled"></span>';
            } else {
              dotsHtml += '<span class="skill-dot dot-empty"></span>';
            }
          }

          row.innerHTML = `
            <div class="skill-name-wrap">
              <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
            </div>
            <div class="skill-dots-right">
              <div class="skill-dots-wrap">${dotsHtml}</div>
              <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          `;
          list.appendChild(row);
        });
        container.appendChild(list);
        break;
      }

      case 'cards': {
        const grid = document.createElement('div');
        grid.className = 'skills-cards-grid';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const levelText = this.getLocalizedSkillLevel(level, skill.customLevel);
          const card = document.createElement('div');
          card.className = 'skill-card-item';
          card.innerHTML = `
            <div class="skill-card-top">
              <div class="skill-name-wrap">
                <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
              </div>
              <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
            <div class="skill-card-badge">${levelText} • ${level}%</div>
            <div class="skill-card-track">
              <div class="skill-card-fill" style="width: ${level}%;"></div>
            </div>
          `;
          grid.appendChild(card);
        });
        container.appendChild(grid);
        break;
      }

      case 'list': {
        const list = document.createElement('ul');
        list.className = 'skills-bullet-list';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const levelText = this.getLocalizedSkillLevel(level, skill.customLevel);
          const li = document.createElement('li');
          li.className = 'skill-list-item';
          li.innerHTML = `
            <div class="skill-list-content">
              <i class="fa-solid fa-circle-check skill-list-check"></i>
              <div class="skill-name-wrap">
                <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
              </div>
              <span class="skill-list-level">(${levelText} - ${level}%)</span>
            </div>
            <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          `;
          list.appendChild(li);
        });
        container.appendChild(list);
        break;
      }

      case 'key-value': {
        const table = document.createElement('div');
        table.className = 'skills-keyvalue-table';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const levelText = this.getLocalizedSkillLevel(level, skill.customLevel);
          const row = document.createElement('div');
          row.className = 'skill-kv-row';
          row.innerHTML = `
            <div class="skill-name-wrap skill-kv-key-wrap">
              <span class="skill-kv-key" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
            </div>
            <span class="skill-kv-colon">:</span>
            <span class="skill-kv-val">${levelText} (${level}%)</span>
            <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          `;
          table.appendChild(row);
        });
        container.appendChild(table);
        break;
      }

      case 'timeline': {
        const tl = document.createElement('div');
        tl.className = 'skills-timeline-list';
        items.forEach((skill, idx) => {
          const level = skill.level || 80;
          const activeStep = level >= 90 ? 4 : level >= 75 ? 3 : level >= 50 ? 2 : 1;
          const row = document.createElement('div');
          row.className = 'skill-timeline-item';
          row.innerHTML = `
            <div class="skill-tl-header">
              <div class="skill-name-wrap">
                <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
              </div>
              <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
                <span class="skill-tl-badge">${level}%</span>
                <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </div>
            <div class="skill-milestones">
              <div class="milestone-step ${activeStep >= 1 ? 'is-active' : ''}"><span>${t('canvas.milestoneBasic')}</span></div>
              <div class="milestone-step ${activeStep >= 2 ? 'is-active' : ''}"><span>${t('canvas.milestoneFair')}</span></div>
              <div class="milestone-step ${activeStep >= 3 ? 'is-active' : ''}"><span>${t('canvas.milestoneProficient')}</span></div>
              <div class="milestone-step ${activeStep >= 4 ? 'is-active' : ''}"><span>${t('canvas.milestoneExpert')}</span></div>
            </div>
          `;
          tl.appendChild(row);
        });
        container.appendChild(tl);
        break;
      }

      case 'progress-bars':
      default: {
        const list = document.createElement('div');
        list.className = 'skills-progress-list';
        items.forEach((skill, idx) => {
          const row = document.createElement('div');
          row.className = 'skill-bar-row';
          const level = skill.level || 80;
          const unit = skill.unit || '%';

          let formattedVal = `${level}%`;
          if (unit === '/10') formattedVal = `${(level / 10).toFixed(1)}/10`;
          else if (unit === '/100') formattedVal = `${level}/100`;
          else if (unit === 'stars') {
            const count = Math.round(level / 20);
            formattedVal = '★'.repeat(count) + '☆'.repeat(5 - count);
          } else if (unit === 'text') {
            formattedVal = this.getLocalizedSkillLevel(level, skill.customLevel);
          }

          row.innerHTML = `
            <div class="skill-label-row">
              <div class="skill-name-wrap">
                <span class="skill-name" contenteditable="true" spellcheck="false" data-field="skills[${idx}].name">${skill.name}</span>
              </div>
              <div class="skill-value-wrap">
                <span class="skill-val-pill">${formattedVal}</span>
                <button class="canvas-item-del-btn" data-type="skills" data-index="${idx}" title="${t('canvas.delSkillTooltip')}">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </div>
            <div class="skill-progress-track">
              <div class="skill-progress-fill" style="width: ${level}%;"></div>
            </div>
          `;
          list.appendChild(row);
        });
        container.appendChild(list);
        break;
      }
    }

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 6. CONTACT COMPONENT ---
  private static renderContact(block: BlockNode, items: ContactItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'list';
    wrap.className = `section-contact-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-address-book');

    const container = document.createElement('div');
    container.className = `contact-container contact-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'contact-item-node';

      if (mode === 'grid-2' || mode === 'grid-3') {
        itemEl.className = `contact-grid-item contact-grid-${mode === 'grid-2' ? '2' : '3'}`;
        itemEl.innerHTML = `
          <span class="contact-icon"><i class="fa-solid ${item.icon}"></i></span>
          <div class="contact-info-col">
            <span class="contact-label-mini">${item.label}</span>
            <span class="contact-value" contenteditable="true" spellcheck="false" data-field="contacts[${idx}].value">${item.value}</span>
          </div>
          <button class="canvas-item-del-btn" data-type="contacts" data-index="${idx}" title="${t('canvas.delContactTooltip')}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        `;
      } else if (mode === 'inline-badges') {
        itemEl.className = 'contact-badge-item';
        itemEl.innerHTML = `
          <i class="fa-solid ${item.icon}"></i>
          <span class="contact-value" contenteditable="true" spellcheck="false" data-field="contacts[${idx}].value">${item.value}</span>
          <button class="canvas-item-del-btn-inline" data-type="contacts" data-index="${idx}" title="${t('canvas.delContactTooltip')}">&times;</button>
        `;
      } else if (mode === 'minimal') {
        itemEl.className = 'contact-minimal-item';
        itemEl.innerHTML = `
          <span class="contact-minimal-label">${item.label}:</span>
          <span class="contact-value" contenteditable="true" spellcheck="false" data-field="contacts[${idx}].value">${item.value}</span>
          <button class="canvas-item-del-btn" data-type="contacts" data-index="${idx}" title="${t('canvas.delContactTooltip')}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        `;
      } else {
        // list (default)
        itemEl.className = 'contact-list-row';
        itemEl.innerHTML = `
          <span class="contact-icon"><i class="fa-solid ${item.icon}"></i></span>
          <span class="contact-value" contenteditable="true" spellcheck="false" data-field="contacts[${idx}].value">${item.value}</span>
          <button class="canvas-item-del-btn" data-type="contacts" data-index="${idx}" title="${t('canvas.delContactTooltip')}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 7. PROJECTS COMPONENT ---
  private static renderProjects(block: BlockNode, items: ProjectItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'cards';
    wrap.className = `section-projects-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-folder-open');

    const container = document.createElement('div');
    container.className = `projects-container project-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `project-item-node project-item-${mode}`;

      const tagsHtml = item.tags && item.tags.length > 0
        ? `<div class="project-tags-wrap">${item.tags.map(t => `<span class="project-tag-chip">${t}</span>`).join('')}</div>`
        : '';

      const delBtn = `
        <button class="canvas-item-del-btn" data-type="projects" data-index="${idx}" title="${t('canvas.delProjectTooltip')}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      if (mode === 'detailed-list') {
        itemEl.innerHTML = `
          <div class="project-detailed-header">
            <div style="flex: 1;">
              <strong class="project-name" contenteditable="true" spellcheck="false" data-field="projects[${idx}].name">${item.name}</strong>
              <span class="project-role" contenteditable="true" spellcheck="false" data-field="projects[${idx}].role">(${item.role})</span>
            </div>
            <div class="project-date" contenteditable="true" spellcheck="false" data-field="projects[${idx}].date">${item.date}</div>
            ${delBtn}
          </div>
          <p class="project-desc" contenteditable="true" spellcheck="false" data-field="projects[${idx}].description">${item.description}</p>
          ${tagsHtml}
        `;
      } else if (mode === 'timeline') {
        itemEl.className = 'timeline-item project-timeline-item';
        itemEl.innerHTML = `
          ${delBtn}
          <div class="timeline-header">
            <div class="project-name" contenteditable="true" spellcheck="false" data-field="projects[${idx}].name">${item.name}</div>
            <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="projects[${idx}].date">${item.date}</div>
          </div>
          <div class="project-role" contenteditable="true" spellcheck="false" data-field="projects[${idx}].role">${item.role}</div>
          <p class="project-desc" contenteditable="true" spellcheck="false" data-field="projects[${idx}].description">${item.description}</p>
          ${tagsHtml}
        `;
      } else if (mode === 'two-column') {
        itemEl.className = 'project-card-item twocol-card';
        itemEl.innerHTML = `
          <div class="project-card-top">
            <div class="project-header" style="flex: 1;">
              <div class="project-name" contenteditable="true" spellcheck="false" data-field="projects[${idx}].name">${item.name}</div>
              <div class="project-date" contenteditable="true" spellcheck="false" data-field="projects[${idx}].date">${item.date}</div>
            </div>
            ${delBtn}
          </div>
          <div class="project-role" contenteditable="true" spellcheck="false" data-field="projects[${idx}].role">${item.role}</div>
          <p class="project-desc" contenteditable="true" spellcheck="false" data-field="projects[${idx}].description">${item.description}</p>
          ${tagsHtml}
        `;
      } else {
        // cards (default)
        itemEl.className = 'project-card-item';
        itemEl.innerHTML = `
          <div class="project-card-top">
            <div class="project-header" style="flex: 1;">
              <div class="project-name" contenteditable="true" spellcheck="false" data-field="projects[${idx}].name">${item.name}</div>
              <div class="project-date" contenteditable="true" spellcheck="false" data-field="projects[${idx}].date">${item.date}</div>
            </div>
            ${delBtn}
          </div>
          <div class="project-role" contenteditable="true" spellcheck="false" data-field="projects[${idx}].role">${item.role}</div>
          <p class="project-desc" contenteditable="true" spellcheck="false" data-field="projects[${idx}].description">${item.description}</p>
          ${tagsHtml}
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 8. CERTIFICATIONS COMPONENT ---
  private static renderCertifications(block: BlockNode, items: CertificationItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'list';
    wrap.className = `section-cert-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-certificate');

    const container = document.createElement('div');
    container.className = `cert-container cert-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `cert-item-node cert-item-${mode}`;

      const delBtn = `
        <button class="canvas-item-del-btn" data-type="certifications" data-index="${idx}" title="${t('canvas.delCertTooltip')}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      if (mode === 'cards' || mode === 'grid-2') {
        itemEl.className = `cert-card ${mode === 'grid-2' ? 'cert-card-grid2' : ''}`;
        itemEl.innerHTML = `
          <div class="cert-card-header">
            <div class="cert-name" contenteditable="true" spellcheck="false" data-field="certifications[${idx}].name">${item.name}</div>
            ${delBtn}
          </div>
          <div class="cert-issuer">
            <span contenteditable="true" spellcheck="false" data-field="certifications[${idx}].issuer">${item.issuer}</span>
            • <span class="cert-date-badge" contenteditable="true" spellcheck="false" data-field="certifications[${idx}].date">${item.date}</span>
          </div>
        `;
      } else if (mode === 'timeline') {
        itemEl.className = 'timeline-item cert-timeline-item';
        itemEl.innerHTML = `
          ${delBtn}
          <div class="timeline-header">
            <div class="cert-name" contenteditable="true" spellcheck="false" data-field="certifications[${idx}].name">${item.name}</div>
            <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="certifications[${idx}].date">${item.date}</div>
          </div>
          <div class="cert-issuer" contenteditable="true" spellcheck="false" data-field="certifications[${idx}].issuer">${item.issuer}</div>
        `;
      } else {
        // list (default)
        itemEl.className = 'cert-item-row';
        itemEl.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
            <div style="flex: 1;">
              <div class="cert-name" contenteditable="true" spellcheck="false" data-field="certifications[${idx}].name">
                <i class="fa-solid fa-award" style="color: var(--primary-accent); margin-right: 6px;"></i>${item.name}
              </div>
              <div class="cert-issuer">
                <span contenteditable="true" spellcheck="false" data-field="certifications[${idx}].issuer">${item.issuer}</span>
                • <span contenteditable="true" spellcheck="false" data-field="certifications[${idx}].date">${item.date}</span>
              </div>
            </div>
            ${delBtn}
          </div>
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 9. LANGUAGES COMPONENT ---
  private static renderLanguages(block: BlockNode, items: LanguageItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'key-value';
    wrap.className = `section-lang-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-language');

    const container = document.createElement('div');
    container.className = `language-container lang-mode-${mode}`;

    items.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = `language-item-node lang-item-${mode}`;
      const percentage = item.percentage ?? 85;

      const delBtn = `
        <button class="canvas-item-del-btn" data-type="languages" data-index="${idx}" title="${t('canvas.delLangTooltip')}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      if (mode === 'progress-bars') {
        row.innerHTML = `
          <div class="skill-label-row">
            <span class="lang-name" contenteditable="true" spellcheck="false" data-field="languages[${idx}].language">${item.language}</span>
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="lang-badge" contenteditable="true" spellcheck="false" data-field="languages[${idx}].proficiency">${item.proficiency}</span>
              ${delBtn}
            </div>
          </div>
          <div class="skill-progress-track">
            <div class="skill-progress-fill" style="width: ${percentage}%;"></div>
          </div>
        `;
      } else if (mode === 'dots') {
        const dotCount = Math.min(5, Math.max(1, Math.round(percentage / 20)));
        let dotsHtml = '';
        for (let d = 1; d <= 5; d++) {
          dotsHtml += `<span class="skill-dot ${d <= dotCount ? 'dot-filled' : 'dot-empty'}"></span>`;
        }
        row.innerHTML = `
          <span class="lang-name" contenteditable="true" spellcheck="false" data-field="languages[${idx}].language">${item.language}</span>
          <div style="display: flex; align-items: center; gap: 8px;">
            <div class="skill-dots-wrap">${dotsHtml}</div>
            <span class="lang-badge-sm" contenteditable="true" spellcheck="false" data-field="languages[${idx}].proficiency">${item.proficiency}</span>
            ${delBtn}
          </div>
        `;
      } else if (mode === 'tags') {
        row.className = 'lang-tag-pill';
        row.innerHTML = `
          <strong contenteditable="true" spellcheck="false" data-field="languages[${idx}].language">${item.language}</strong>:
          <span contenteditable="true" spellcheck="false" data-field="languages[${idx}].proficiency">${item.proficiency}</span>
          <button class="canvas-item-del-btn-inline" data-type="languages" data-index="${idx}" title="${t('canvas.delLangTooltip')}">&times;</button>
        `;
      } else {
        // key-value (default)
        row.className = 'language-row';
        row.innerHTML = `
          <div class="lang-name" contenteditable="true" spellcheck="false" data-field="languages[${idx}].language">${item.language}</div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <div class="lang-badge" contenteditable="true" spellcheck="false" data-field="languages[${idx}].proficiency">${item.proficiency}</div>
            ${delBtn}
          </div>
        `;
      }

      container.appendChild(row);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 10. AWARDS COMPONENT ---
  private static renderAwards(block: BlockNode, items: AwardItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'list';
    wrap.className = `section-awards-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-award');

    const container = document.createElement('div');
    container.className = `award-container award-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `award-item-node award-item-${mode}`;

      const delBtn = `
        <button class="canvas-item-del-btn" data-type="awards" data-index="${idx}" title="${t('canvas.delAwardTooltip')}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      if (mode === 'cards' || mode === 'grid-2') {
        itemEl.className = `award-card ${mode === 'grid-2' ? 'award-card-grid2' : ''}`;
        itemEl.innerHTML = `
          <div class="award-card-header">
            <div class="award-title" contenteditable="true" spellcheck="false" data-field="awards[${idx}].title">
              <i class="fa-solid fa-trophy" style="color: #F59E0B; margin-right: 6px;"></i>${item.title}
            </div>
            ${delBtn}
          </div>
          <div class="award-org">
            <span contenteditable="true" spellcheck="false" data-field="awards[${idx}].organization">${item.organization}</span>
            • <span contenteditable="true" spellcheck="false" data-field="awards[${idx}].date">${item.date}</span>
          </div>
        `;
      } else if (mode === 'timeline') {
        itemEl.className = 'timeline-item award-timeline-item';
        itemEl.innerHTML = `
          ${delBtn}
          <div class="timeline-header">
            <div class="award-title" contenteditable="true" spellcheck="false" data-field="awards[${idx}].title">${item.title}</div>
            <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="awards[${idx}].date">${item.date}</div>
          </div>
          <div class="award-org" contenteditable="true" spellcheck="false" data-field="awards[${idx}].organization">${item.organization}</div>
        `;
      } else {
        // list (default)
        itemEl.className = 'award-item-row';
        itemEl.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
            <div style="flex: 1;">
              <div class="award-title" contenteditable="true" spellcheck="false" data-field="awards[${idx}].title">
                <i class="fa-solid fa-medal" style="color: #F59E0B; margin-right: 6px;"></i>${item.title}
              </div>
              <div class="award-org">
                <span contenteditable="true" spellcheck="false" data-field="awards[${idx}].organization">${item.organization}</span> (${item.date})
              </div>
            </div>
            ${delBtn}
          </div>
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 11. PUBLICATIONS COMPONENT ---
  private static renderPublications(block: BlockNode, items: PublicationItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'list';
    wrap.className = `section-publications-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-book-bookmark');

    const container = document.createElement('div');
    container.className = `publications-container pub-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `pub-item-node pub-item-${mode}`;

      const delBtn = `
        <button class="canvas-item-del-btn" data-type="publications" data-index="${idx}" title="${t('canvas.delPubTooltip')}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      if (mode === 'cards') {
        itemEl.className = 'pub-card';
        itemEl.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
            <strong class="pub-title" contenteditable="true" spellcheck="false" data-field="publications[${idx}].title">${item.title}</strong>
            ${delBtn}
          </div>
          <div class="pub-meta">
            <span contenteditable="true" spellcheck="false" data-field="publications[${idx}].publisher">${item.publisher}</span>
            • <span contenteditable="true" spellcheck="false" data-field="publications[${idx}].date">${item.date}</span>
          </div>
          ${item.description ? `<p class="pub-desc" contenteditable="true" spellcheck="false" data-field="publications[${idx}].description">${item.description}</p>` : ''}
        `;
      } else if (mode === 'detailed-list') {
        itemEl.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
            <div style="flex: 1;">
              <span class="pub-bullet"><i class="fa-solid fa-book"></i></span>
              <strong class="pub-title" contenteditable="true" spellcheck="false" data-field="publications[${idx}].title">${item.title}</strong>
              <div class="pub-meta">
                <span contenteditable="true" spellcheck="false" data-field="publications[${idx}].publisher">${item.publisher}</span> (${item.date})
              </div>
              <p class="pub-desc" contenteditable="true" spellcheck="false" data-field="publications[${idx}].description">${item.description || ''}</p>
            </div>
            ${delBtn}
          </div>
        `;
      } else {
        // list (default)
        itemEl.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
            <div style="flex: 1;">
              <div class="pub-title" contenteditable="true" spellcheck="false" data-field="publications[${idx}].title">
                <i class="fa-solid fa-file-lines" style="color: var(--primary-accent); margin-right: 6px;"></i>${item.title}
              </div>
              <div class="pub-meta">
                <span contenteditable="true" spellcheck="false" data-field="publications[${idx}].publisher">${item.publisher}</span>
                • <span contenteditable="true" spellcheck="false" data-field="publications[${idx}].date">${item.date}</span>
              </div>
            </div>
            ${delBtn}
          </div>
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 12. REFERENCES COMPONENT ---
  private static renderReferences(block: BlockNode, items: ReferenceItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'cards';
    wrap.className = `section-references-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-user-check');

    const container = document.createElement('div');
    container.className = `references-container ref-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `ref-item-node ref-item-${mode}`;

      const delBtn = `
        <button class="canvas-item-del-btn" data-type="references" data-index="${idx}" title="${t('canvas.delRefTooltip')}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      if (mode === 'grid-2' || mode === 'cards') {
        itemEl.className = `reference-card ${mode === 'grid-2' ? 'ref-grid-2' : ''}`;
        itemEl.innerHTML = `
          <div class="ref-card-header">
            <strong class="ref-name" contenteditable="true" spellcheck="false" data-field="references[${idx}].name">${item.name}</strong>
            ${delBtn}
          </div>
          <div class="ref-role" contenteditable="true" spellcheck="false" data-field="references[${idx}].role">${item.role}</div>
          <div class="ref-org" contenteditable="true" spellcheck="false" data-field="references[${idx}].organization">${item.organization}</div>
          <div class="ref-contact-row">
            ${item.email ? `<span class="ref-contact-chip"><i class="fa-solid fa-envelope"></i> <span contenteditable="true" spellcheck="false" data-field="references[${idx}].email">${item.email}</span></span>` : ''}
            ${item.phone ? `<span class="ref-contact-chip"><i class="fa-solid fa-phone"></i> <span contenteditable="true" spellcheck="false" data-field="references[${idx}].phone">${item.phone}</span></span>` : ''}
          </div>
        `;
      } else {
        // list
        itemEl.className = 'ref-list-row';
        itemEl.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
            <div style="flex: 1;">
              <strong class="ref-name" contenteditable="true" spellcheck="false" data-field="references[${idx}].name">${item.name}</strong>
              <span class="ref-role" contenteditable="true" spellcheck="false" data-field="references[${idx}].role"> - ${item.role} @ ${item.organization}</span>
              <div class="ref-contact-inline">
                ${item.email ? `<span>${t('canvas.emailPrefix')} ${item.email}</span>` : ''}
                ${item.phone ? `<span>${t('canvas.phonePrefix')} ${item.phone}</span>` : ''}
              </div>
            </div>
            ${delBtn}
          </div>
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 13. INTERESTS COMPONENT ---
  private static renderInterests(block: BlockNode, items: InterestItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'tags';
    wrap.className = `section-interests-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-heart');

    const container = document.createElement('div');
    container.className = `interests-container int-mode-${mode}`;

    if (mode === 'cards') {
      items.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'interest-card';
        card.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid ${item.icon || 'fa-star'} interest-icon"></i>
              <strong contenteditable="true" spellcheck="false" data-field="interests[${idx}].name">${item.name}</strong>
            </div>
            <button class="canvas-item-del-btn" data-type="interests" data-index="${idx}" title="${t('canvas.delItemTooltip')}"><i class="fa-solid fa-trash-can"></i></button>
          </div>
          ${item.description ? `<p class="interest-desc" contenteditable="true" spellcheck="false" data-field="interests[${idx}].description">${item.description}</p>` : ''}
        `;
        container.appendChild(card);
      });
    } else if (mode === 'list') {
      const list = document.createElement('ul');
      list.className = 'interests-list';
      items.forEach((item, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `
          <i class="fa-solid ${item.icon || 'fa-circle-check'}"></i>
          <span contenteditable="true" spellcheck="false" data-field="interests[${idx}].name">${item.name}</span>
          ${item.description ? ` - <span contenteditable="true" spellcheck="false" data-field="interests[${idx}].description">${item.description}</span>` : ''}
          <button class="canvas-item-del-btn" data-type="interests" data-index="${idx}" title="${t('canvas.delItemTooltip')}"><i class="fa-solid fa-trash-can"></i></button>
        `;
        list.appendChild(li);
      });
      container.appendChild(list);
    } else {
      // tags (default)
      const tagList = document.createElement('div');
      tagList.className = 'interests-tag-cloud';
      items.forEach((item, idx) => {
        const tag = document.createElement('span');
        tag.className = 'interest-tag';
        tag.innerHTML = `
          <i class="fa-solid ${item.icon || 'fa-heart'}"></i>
          <span contenteditable="true" spellcheck="false" data-field="interests[${idx}].name">${item.name}</span>
          <button class="canvas-item-del-btn-inline" data-type="interests" data-index="${idx}" title="${t('canvas.delItemTooltip')}">&times;</button>
        `;
        tagList.appendChild(tag);
      });
      container.appendChild(tagList);
    }

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 14. VOLUNTEERING COMPONENT ---
  private static renderVolunteering(block: BlockNode, items: VolunteerItem[]): HTMLElement {
    const wrap = document.createElement('div');
    const mode = block.displayMode || 'timeline';
    wrap.className = `section-volunteer-wrap display-${mode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-hand-holding-heart');

    const container = document.createElement('div');
    container.className = `volunteer-container vol-mode-${mode}`;

    items.forEach((item, idx) => {
      const itemEl = document.createElement('div');
      itemEl.className = `volunteer-item-node vol-item-${mode}`;

      const delBtn = `
        <button class="canvas-item-del-btn" data-type="volunteering" data-index="${idx}" title="${t('canvas.delVolTooltip')}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      if (mode === 'cards') {
        itemEl.className = 'volunteer-card';
        itemEl.innerHTML = `
          <div class="card-item-header">
            <div>
              <div class="role-title" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].role">${item.role}</div>
              <div class="company-name" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].organization">${item.organization}</div>
            </div>
            <div class="exp-badge-pill" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
            ${delBtn}
          </div>
          ${item.description ? `<p class="project-desc" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].description">${item.description}</p>` : ''}
        `;
      } else {
        // timeline (default)
        itemEl.className = 'timeline-item volunteer-timeline-item';
        itemEl.innerHTML = `
          ${delBtn}
          <div class="timeline-header">
            <div class="role-title" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].role">${item.role}</div>
            <div class="timeline-time" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].startDate">${item.startDate} - ${item.endDate}</div>
          </div>
          <div class="company-name" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].organization">${item.organization}</div>
          ${item.description ? `<p class="project-desc" contenteditable="true" spellcheck="false" data-field="volunteering[${idx}].description">${item.description}</p>` : ''}
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 15. CUSTOM TEXT (MARKDOWN ENGINE) ---
  private static renderCustomText(block: BlockNode): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'section-custom-text';
    const initialRaw =
      block.customContent !== undefined && block.customContent !== ''
        ? block.customContent
        : t('md.sampleContent');

    const parsedHtml = MarkdownParser.parse(initialRaw);

    wrap.innerHTML = `
      ${this.renderSectionTitle(block.title, block.icon || 'fa-paragraph')}
      <div class="custom-text-content" contenteditable="true" spellcheck="false">${parsedHtml}</div>
    `;

    const textEl = wrap.querySelector('.custom-text-content') as HTMLElement;
    if (textEl) {
      textEl.addEventListener('paste', (e: ClipboardEvent) => {
        e.preventDefault();
        const text = e.clipboardData?.getData('text/plain') || '';
        if (text.includes('#') || text.includes('- ') || text.includes('* ') || text.includes('**')) {
          const parsed = MarkdownParser.parse(text);
          document.execCommand('insertHTML', false, parsed);
        } else {
          document.execCommand('insertText', false, text);
        }
        block.customContent = textEl.innerText;
        stateManager.updateBlock(block);
      });

      textEl.addEventListener('input', () => {
        block.customContent = textEl.innerText;
      });

      textEl.addEventListener('blur', () => {
        block.customContent = textEl.innerText;
        stateManager.updateBlock(block);
      });
    }

    this.attachInlineEditListeners(wrap);
    return wrap;
  }

  // --- 16. SHAPE / DIVIDER ---
  private static renderShape(block: BlockNode): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'section-shape-wrap';
    wrap.innerHTML = `<div class="cv-shape-divider" style="height: 3px; background: var(--primary-accent); border-radius: 2px;"></div>`;
    return wrap;
  }

  // --- 17. SIMPLE LIST COMPONENT ---
  private static renderSimpleList(block: BlockNode, items: SimpleListItem[]): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `cv-list-component display-${block.displayMode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-list-ul');

    const container = document.createElement('div');
    container.className = `cv-list-container mode-${block.displayMode}`;

    items.forEach((item, idx) => {
      const delBtn = `
        <button class="canvas-item-del-btn" title="${t('canvas.delItemTooltip')}" data-type="listItems" data-index="${idx}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      const itemEl = document.createElement('div');
      itemEl.className = 'cv-list-item';

      if (block.displayMode === 'cards') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="list-item-card-header">
            <span class="list-item-icon"><i class="fa-solid ${item.icon || 'fa-check'}"></i></span>
            <strong class="list-item-text" contenteditable="true" spellcheck="false" data-field="listItems[${idx}].text">${item.text}</strong>
          </div>
          ${item.subtext ? `<div class="list-item-subtext" contenteditable="true" spellcheck="false" data-field="listItems[${idx}].subtext">${item.subtext}</div>` : ''}
        `;
      } else {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="list-bullet-point"><i class="fa-solid ${item.icon || 'fa-circle-dot'}"></i></div>
          <div class="list-item-content">
            <span class="list-item-text" contenteditable="true" spellcheck="false" data-field="listItems[${idx}].text">${item.text}</span>
            ${item.subtext ? `<span class="list-item-subtext-inline" contenteditable="true" spellcheck="false" data-field="listItems[${idx}].subtext"> — ${item.subtext}</span>` : ''}
          </div>
        `;
      }
      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 18. CHECKLIST COMPONENT ---
  private static renderChecklist(block: BlockNode, items: ChecklistItem[]): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `cv-checklist-component display-${block.displayMode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-list-check');

    const container = document.createElement('div');
    container.className = `cv-checklist-container mode-${block.displayMode}`;

    items.forEach((item, idx) => {
      const delBtn = `
        <button class="canvas-item-del-btn" title="${t('canvas.delItemTooltip')}" data-type="checklistItems" data-index="${idx}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      const itemEl = document.createElement('div');
      itemEl.className = `cv-checklist-item ${item.completed ? 'is-completed' : ''}`;

      itemEl.innerHTML = `
        ${delBtn}
        <label class="checklist-check-wrap">
          <input type="checkbox" class="checklist-checkbox-input" data-index="${idx}" ${item.completed ? 'checked' : ''} />
          <span class="checklist-custom-box"><i class="fa-solid fa-check"></i></span>
        </label>
        <div class="checklist-content">
          <span class="checklist-text ${item.completed ? 'completed-text' : ''}" contenteditable="true" spellcheck="false" data-field="checklistItems[${idx}].text">${item.text}</span>
          ${item.priority ? `<span class="checklist-priority-badge priority-${item.priority}">${item.priority.toUpperCase()}</span>` : ''}
        </div>
      `;

      const checkInput = itemEl.querySelector('.checklist-checkbox-input') as HTMLInputElement;
      checkInput?.addEventListener('change', () => {
        item.completed = checkInput.checked;
        const textSpan = itemEl.querySelector('.checklist-text');
        if (checkInput.checked) {
          itemEl.classList.add('is-completed');
          textSpan?.classList.add('completed-text');
        } else {
          itemEl.classList.remove('is-completed');
          textSpan?.classList.remove('completed-text');
        }
        const content = stateManager.getContent();
        if (content.checklistItems) {
          content.checklistItems[idx].completed = checkInput.checked;
          stateManager.setContent(content);
        }
      });

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 19. NUMBERED LIST COMPONENT ---
  private static renderNumberedList(block: BlockNode, items: NumberedListItem[]): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `cv-numbered-component display-${block.displayMode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-list-ol');

    const container = document.createElement('div');
    container.className = `cv-numbered-container mode-${block.displayMode}`;

    items.forEach((item, idx) => {
      const delBtn = `
        <button class="canvas-item-del-btn" title="${t('canvas.delStepTooltip')}" data-type="numberedListItems" data-index="${idx}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      const itemEl = document.createElement('div');
      itemEl.className = 'cv-numbered-item';

      if (block.displayMode === 'steps') {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="step-badge-tag">${t('canvas.stepBadge', { step: item.step || idx + 1 })}</div>
          <div class="step-body">
            <strong class="step-title" contenteditable="true" spellcheck="false" data-field="numberedListItems[${idx}].title">${item.title}</strong>
            <p class="step-desc" contenteditable="true" spellcheck="false" data-field="numberedListItems[${idx}].description">${item.description || ''}</p>
          </div>
        `;
      } else {
        itemEl.innerHTML = `
          ${delBtn}
          <div class="numbered-circle-badge">${item.step || idx + 1}</div>
          <div class="numbered-body">
            <strong class="numbered-title" contenteditable="true" spellcheck="false" data-field="numberedListItems[${idx}].title">${item.title}</strong>
            <p class="numbered-desc" contenteditable="true" spellcheck="false" data-field="numberedListItems[${idx}].description">${item.description || ''}</p>
          </div>
        `;
      }

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 20. HIERARCHY COMPONENT ---
  private static renderHierarchy(block: BlockNode, items: HierarchyItem[]): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `cv-hierarchy-component display-${block.displayMode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-sitemap');

    const container = document.createElement('div');
    container.className = `cv-hierarchy-container mode-${block.displayMode}`;

    items.forEach((item, idx) => {
      const delBtn = `
        <button class="canvas-item-del-btn" title="${t('canvas.delLevelTooltip')}" data-type="hierarchyItems" data-index="${idx}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      const itemEl = document.createElement('div');
      const level = item.level || 1;
      itemEl.className = `cv-hierarchy-item level-${level}`;

      itemEl.innerHTML = `
        ${delBtn}
        <div class="hierarchy-connector-dot"></div>
        <div class="hierarchy-card-inner">
          <div class="hierarchy-level-tag">${t('canvas.hierarchyLevelBadge', { level })}</div>
          <strong class="hierarchy-title" contenteditable="true" spellcheck="false" data-field="hierarchyItems[${idx}].title">${item.title}</strong>
          <span class="hierarchy-role" contenteditable="true" spellcheck="false" data-field="hierarchyItems[${idx}].role">${item.role}</span>
          ${item.description ? `<p class="hierarchy-desc" contenteditable="true" spellcheck="false" data-field="hierarchyItems[${idx}].description">${item.description}</p>` : ''}
        </div>
      `;

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 21. TABLE COMPONENT ---
  private static renderTable(block: BlockNode, rows: TableRowItem[]): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `cv-table-component display-${block.displayMode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-table-cells');

    const tableWrap = document.createElement('div');
    tableWrap.className = 'cv-table-wrapper';

    const table = document.createElement('table');
    table.className = `cv-data-table mode-${block.displayMode}`;
    table.innerHTML = `
      <thead>
        <tr>
          <th>${t('canvas.tableCol1')}</th>
          <th>${t('canvas.tableCol2')}</th>
          <th>${t('canvas.tableCol3')}</th>
          <th>${t('canvas.tableCol4')}</th>
          <th style="width: 24px;"></th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r, idx) => `
          <tr data-index="${idx}">
            <td contenteditable="true" spellcheck="false" data-field="tableRows[${idx}].col1">${r.col1}</td>
            <td contenteditable="true" spellcheck="false" data-field="tableRows[${idx}].col2">${r.col2}</td>
            <td contenteditable="true" spellcheck="false" data-field="tableRows[${idx}].col3">${r.col3 || ''}</td>
            <td contenteditable="true" spellcheck="false" data-field="tableRows[${idx}].col4">${r.col4 || ''}</td>
            <td style="text-align: center;">
              <button class="canvas-item-del-btn-inline" title="${t('canvas.delRowTooltip')}" data-type="tableRows" data-index="${idx}">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    `;

    tableWrap.appendChild(table);
    wrap.appendChild(tableWrap);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- 22. QUOTE COMPONENT ---
  private static renderQuotes(block: BlockNode, quotes: QuoteItem[]): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `cv-quote-component display-${block.displayMode}`;
    wrap.innerHTML = this.renderSectionTitle(block.title, block.icon || 'fa-quote-right');

    const container = document.createElement('div');
    container.className = `cv-quote-container mode-${block.displayMode}`;

    quotes.forEach((q, idx) => {
      const delBtn = `
        <button class="canvas-item-del-btn" title="${t('canvas.delQuoteTooltip')}" data-type="quotes" data-index="${idx}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;

      const itemEl = document.createElement('div');
      itemEl.className = 'cv-quote-item';

      itemEl.innerHTML = `
        ${delBtn}
        <div class="quote-mark"><i class="fa-solid fa-quote-left"></i></div>
        <p class="quote-text" contenteditable="true" spellcheck="false" data-field="quotes[${idx}].quote">${q.quote}</p>
        <div class="quote-author-row">
          <strong class="quote-author" contenteditable="true" spellcheck="false" data-field="quotes[${idx}].author">${q.author}</strong>
          ${q.role ? `<span class="quote-role" contenteditable="true" spellcheck="false" data-field="quotes[${idx}].role"> — ${q.role}</span>` : ''}
          ${q.organization ? `<span class="quote-org" contenteditable="true" spellcheck="false" data-field="quotes[${idx}].organization"> (${q.organization})</span>` : ''}
        </div>
      `;

      container.appendChild(itemEl);
    });

    wrap.appendChild(container);
    this.attachInlineEditListeners(wrap);
    this.attachCanvasDeleteListeners(wrap);
    return wrap;
  }

  // --- INLINE EDIT & CANVAS DELETE LISTENERS ---
  private static attachCanvasDeleteListeners(container: HTMLElement): void {
    container.querySelectorAll('.canvas-item-del-btn, .canvas-item-del-btn-inline').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const type = btn.getAttribute('data-type') as string;
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        if (confirm(t('canvas.deleteItemConfirm'))) {
          const content = stateManager.getContent() as any;
          if (Array.isArray(content[type])) {
            content[type].splice(idx, 1);
            stateManager.setContent(content);
            eventBus.emit('ui:notification', { message: t('canvas.itemDeletedToast'), type: 'info' });
          }
        }
      });
    });
  }

  private static attachInlineEditListeners(container: HTMLElement): void {
    const editables = container.querySelectorAll('[contenteditable="true"]');
    editables.forEach((el) => {
      // Immediate input sync so data is never lost before blur
      el.addEventListener('input', () => {
        const field = el.getAttribute('data-field');
        if (field) {
          const text = el.textContent || '';
          this.updateContentField(field, text);
        }
      });

      el.addEventListener('blur', () => {
        const field = el.getAttribute('data-field');
        if (!field) return;
        const text = el.textContent || '';
        this.updateContentField(field, text);
      });

      el.addEventListener('keydown', (e: Event) => {
        const keyEvent = e as KeyboardEvent;
        if (keyEvent.key === 'Enter' && !el.classList.contains('cv-summary-text') && !el.classList.contains('cv-summary-paragraph') && !el.classList.contains('custom-text-content') && !el.matches('li')) {
          keyEvent.preventDefault();
          (el as HTMLElement).blur();
        }
      });
    });
  }

  private static updateContentField(path: string, value: string): void {
    const content = stateManager.getContent();
    try {
      const parts = path.replace(/\]/g, '').split(/\.|\[/);
      let curr: any = content;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!curr[parts[i]]) {
          curr[parts[i]] = isNaN(Number(parts[i + 1])) ? {} : [];
        }
        curr = curr[parts[i]];
      }
      curr[parts[parts.length - 1]] = value;
      stateManager.setContent(content, false);
    } catch (e) {
      console.warn('Failed to update content field path:', path, e);
    }
  }

  // --- FREEFORM DRAG & RESIZE ---
  private static attachFreeformInteraction(el: HTMLElement, block: BlockNode): void {
    const handleBar = el.querySelector('.block-drag-handle') as HTMLElement;
    if (!handleBar) return;

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let blockStartX = block.x;
    let blockStartY = block.y;

    handleBar.addEventListener('mousedown', (e: MouseEvent) => {
      e.stopPropagation();
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      blockStartX = block.x;
      blockStartY = block.y;

      const onMouseMove = (moveEvent: MouseEvent) => {
        if (!isDragging) return;
        const zoom = stateManager.getZoom();
        const dx = (moveEvent.clientX - startX) / zoom;
        const dy = (moveEvent.clientY - startY) / zoom;

        const nextX = Math.round(blockStartX + dx);
        const nextY = Math.round(blockStartY + dy);

        el.style.left = `${nextX}px`;
        el.style.top = `${nextY}px`;
        block.x = nextX;
        block.y = nextY;
      };

      const onMouseUp = () => {
        isDragging = false;
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
        stateManager.updateBlock(block);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }
}
