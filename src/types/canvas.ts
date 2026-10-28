export type PageSizePreset = 'A4' | 'Letter' | 'A5' | 'A3' | 'Custom';

export interface PageDimensions {
  preset: PageSizePreset;
  widthMm: number;
  heightMm: number;
  widthPx: number; // Computed at 96 DPI or base canvas scale
  heightPx: number;
  marginsMm: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export type LayoutMode = 'flow' | 'freeform';

export type FlowPreset =
  | 'right-sidebar'  // Default template layout
  | 'left-sidebar'
  | 'split-50'
  | 'single-column'
  | 'cards'
  | 'banner'
  | 'minimal'
  | 'frame';

export type BlockType =
  | 'header'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'contact'
  | 'certifications'
  | 'awards'
  | 'projects'
  | 'languages'
  | 'publications'
  | 'references'
  | 'interests'
  | 'volunteering'
  | 'text'
  | 'shape'
  | 'list'
  | 'checklist'
  | 'numbered-list'
  | 'hierarchy'
  | 'table'
  | 'quote';

export type SectionDisplayMode =
  | 'timeline'
  | 'cards'
  | 'tags'
  | 'progress-bars'
  | 'stars'
  | 'dots'
  | 'list'
  | 'grid'
  | 'key-value'
  | 'detailed-list'
  | 'compact-list'
  | 'minimal'
  | 'two-column'
  | 'grid-2'
  | 'grid-3'
  | 'inline-badges'
  | 'classic-left'
  | 'centered'
  | 'modern-banner'
  | 'no-avatar'
  | 'compact-inline'
  | 'callout-box'
  | 'paragraph'
  | 'checklist'
  | 'numbered'
  | 'steps'
  | 'tree'
  | 'levels'
  | 'striped';

export interface BlockStyle {
  fontFamily?: string;
  fontSize?: number; // in px
  color?: string;
  headingColor?: string;
  backgroundColor?: string;
  padding?: number;
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
  boxShadow?: string;
  opacity?: number;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number;
  letterSpacing?: number;
}

export interface BlockNode {
  id: string;
  type: BlockType;
  title: string;
  icon?: string;
  pageIndex: number;
  visible: boolean;
  
  // Flow layout properties
  column: 'left' | 'right' | 'full';
  order: number;
  displayMode: SectionDisplayMode;
  customContent?: string;
  
  // Freeform canvas coordinates (in px)
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  locked?: boolean;
  
  style: BlockStyle;
}

export interface CVTheme {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  primaryLight: string;
  headingColor?: string;
  subheadingColor?: string;
  boldTextColor?: string;
  textColor: string;
  textLight: string;
  bgColor: string;
  borderColor: string;
  fontHeadings: string;
  fontBody: string;
  baseFontSize?: number;
  spacingLineHeight: number;
  spacingItemMargin: number;
  spacingSectionMargin: number;
  leftColumnWidthPercent: number; // e.g. 62%
}

export interface CVProject {
  id: string;
  name: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  pageDimensions: PageDimensions;
  pageCount: number;
  layoutMode: LayoutMode;
  flowPreset: FlowPreset;
  theme: CVTheme;
  blocks: BlockNode[];
}
