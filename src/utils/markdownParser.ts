/**
 * Custom Markdown Parser for EXP MyCV Studio
 * Tailored for CV Typography and Semantic Color Mapping:
 * - # and ## map to CV Headings (--color-heading, font-headings)
 * - ### and #### map to CV Subheadings (--color-subheading, font-headings)
 * - **bold** maps to CV Bold Text (--color-bold)
 * - Bullets (- or *) map to CV Achievement Bullets with 100% pixel-perfect alignment
 * - Checkboxes (- [ ] or - [x]) map to interactive/styled task items
 * - 1. maps to numbered list
 * - > maps to highlight quote box
 */
export class MarkdownParser {
  public static parse(markdown: string): string {
    if (!markdown) return '';

    const lines = markdown.split(/\r?\n/);
    const htmlLines: string[] = [];
    let inUl = false;
    let inOl = false;
    let inTaskList = false;
    let inQuote = false;
    let quoteLines: string[] = [];

    const closeLists = () => {
      if (inUl) {
        htmlLines.push('</ul>');
        inUl = false;
      }
      if (inOl) {
        htmlLines.push('</ol>');
        inOl = false;
      }
      if (inTaskList) {
        htmlLines.push('</ul>');
        inTaskList = false;
      }
    };

    const closeQuote = () => {
      if (inQuote) {
        const quoteContent = quoteLines.map((l) => MarkdownParser.parseInline(l)).join('<br/>');
        htmlLines.push(`<blockquote class="cv-md-quote">${quoteContent}</blockquote>`);
        quoteLines = [];
        inQuote = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Empty line closes lists and blockquotes
      if (!trimmed) {
        closeLists();
        closeQuote();
        continue;
      }

      // 1. Blockquote
      if (trimmed.startsWith('>')) {
        closeLists();
        inQuote = true;
        quoteLines.push(trimmed.replace(/^>\s?/, ''));
        continue;
      } else {
        closeQuote();
      }

      // 2. Horizontal Rule
      if (/^(---|\*\*\*|___)$/.test(trimmed)) {
        closeLists();
        htmlLines.push('<hr class="cv-md-hr" />');
        continue;
      }

      // 3. Headings (H1 to H6)
      if (/^######\s+(.+)$/.test(trimmed)) {
        closeLists();
        const headingText = trimmed.replace(/^######\s+/, '');
        htmlLines.push(`<h6 class="cv-md-heading cv-md-h6">${MarkdownParser.parseInline(headingText)}</h6>`);
        continue;
      }
      if (/^#####\s+(.+)$/.test(trimmed)) {
        closeLists();
        const headingText = trimmed.replace(/^#####\s+/, '');
        htmlLines.push(`<h5 class="cv-md-heading cv-md-h5">${MarkdownParser.parseInline(headingText)}</h5>`);
        continue;
      }
      if (/^####\s+(.+)$/.test(trimmed)) {
        closeLists();
        const headingText = trimmed.replace(/^####\s+/, '');
        htmlLines.push(`<h4 class="cv-md-heading cv-md-h4">${MarkdownParser.parseInline(headingText)}</h4>`);
        continue;
      }
      if (/^###\s+(.+)$/.test(trimmed)) {
        closeLists();
        const headingText = trimmed.replace(/^###\s+/, '');
        htmlLines.push(`<h3 class="cv-md-heading cv-md-h3">${MarkdownParser.parseInline(headingText)}</h3>`);
        continue;
      }
      if (/^##\s+(.+)$/.test(trimmed)) {
        closeLists();
        const headingText = trimmed.replace(/^##\s+/, '');
        htmlLines.push(`<h2 class="cv-md-heading cv-md-h2">${MarkdownParser.parseInline(headingText)}</h2>`);
        continue;
      }
      if (/^#\s+(.+)$/.test(trimmed)) {
        closeLists();
        const headingText = trimmed.replace(/^#\s+/, '');
        htmlLines.push(`<h1 class="cv-md-heading cv-md-h1">${MarkdownParser.parseInline(headingText)}</h1>`);
        continue;
      }

      // 4. Task Lists (- [ ] or - [x])
      if (/^[-*+]\s+\[([ xX])\]\s+(.+)$/.test(trimmed)) {
        if (!inTaskList) {
          closeLists();
          htmlLines.push('<ul class="cv-md-list cv-md-task-list">');
          inTaskList = true;
        }
        const match = trimmed.match(/^[-*+]\s+\[([ xX])\]\s+(.+)$/);
        if (match) {
          const isDone = match[1].toLowerCase() === 'x';
          const taskContent = MarkdownParser.parseInline(match[2]);
          htmlLines.push(
            `<li class="cv-md-task ${isDone ? 'is-completed' : ''}">` +
              `<input type="checkbox" ${isDone ? 'checked' : ''} class="cv-md-checkbox" disabled />` +
              `<span>${taskContent}</span>` +
              `</li>`
          );
        }
        continue;
      }

      // 5. Unordered List (- , * , + )
      if (/^[-*+]\s+(.+)$/.test(trimmed)) {
        if (!inUl) {
          closeLists();
          htmlLines.push('<ul class="cv-md-list cv-md-ul">');
          inUl = true;
        }
        const itemContent = trimmed.replace(/^[-*+]\s+/, '');
        htmlLines.push(`<li class="cv-md-bullet">${MarkdownParser.parseInline(itemContent)}</li>`);
        continue;
      }

      // 6. Numbered List (1. , 2. )
      if (/^\d+\.\s+(.+)$/.test(trimmed)) {
        if (!inOl) {
          closeLists();
          htmlLines.push('<ol class="cv-md-list cv-md-ol">');
          inOl = true;
        }
        const itemContent = trimmed.replace(/^\d+\.\s+/, '');
        htmlLines.push(`<li class="cv-md-numbered">${MarkdownParser.parseInline(itemContent)}</li>`);
        continue;
      }

      // 7. Regular paragraph
      closeLists();
      htmlLines.push(`<p class="cv-md-p">${MarkdownParser.parseInline(trimmed)}</p>`);
    }

    closeLists();
    closeQuote();

    return htmlLines.join('\n');
  }

  /**
   * Parse inline formatting: **bold**, *italic*, `code`, ~~strikethrough~~, [link](url)
   */
  public static parseInline(text: string): string {
    if (!text) return '';

    let res = text;

    // Sanitize basic HTML tags while preserving markdown
    res = res
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Bold: **text** or __text__ -> <strong class="cv-md-bold">text</strong>
    res = res.replace(/(\*\*|__)(.*?)\1/g, '<strong class="cv-md-bold">$2</strong>');

    // Italic: *text* or _text_ -> <em>text</em>
    res = res.replace(/(\*|_)(.*?)\1/g, '<em>$2</em>');

    // Strikethrough: ~~text~~ -> <del>text</del>
    res = res.replace(/~~(.*?)~~/g, '<del>$1</del>');

    // Inline code: `code` -> <code class="cv-md-code">code</code>
    res = res.replace(/`([^`]+)`/g, '<code class="cv-md-code">$1</code>');

    // Markdown Links: [text](url) -> <a href="url" class="cv-md-link">text</a>
    res = res.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a class="cv-md-link" href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    return res;
  }
}
