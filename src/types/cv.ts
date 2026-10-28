export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  summary: string;
  avatarUrl: string;
  avatarShape: 'circle' | 'square' | 'rounded' | 'diamond' | 'hexagon';
  avatarSize: number; // in px
  avatarPosX: number; // percentage
  avatarPosY: number; // percentage
  avatarBorder: boolean;
  avatarShadow: boolean;
}

export interface ContactItem {
  id: string;
  icon: string;
  label: string;
  value: string;
  link?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  achievements: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location?: string;
  startDate: string;
  endDate: string;
  grade?: string;
  details?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  level?: number; // 0-100% or 1-5 stars
  category?: string; // e.g. "Chuyên môn" or "Kỹ năng mềm"
  unit?: '%' | '/10' | '/100' | 'stars' | 'text';
  customLevel?: string; // e.g. "Xuất sắc", "Thành thạo", "Khá"
  description?: string; // Detailed description / bullet detail for detailed-list
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  description?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  date: string;
  description: string;
  tags?: string[];
  link?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string; // e.g. "Bản ngữ", "IELTS 7.5", "Giao tiếp thành thạo"
  percentage?: number;
}

export interface PublicationItem {
  id: string;
  title: string;
  publisher: string;
  date: string;
  link?: string;
  description?: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  email?: string;
  phone?: string;
}

export interface InterestItem {
  id: string;
  name: string;
  icon?: string;
  description?: string;
}

export interface VolunteerItem {
  id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate: string;
  description?: string;
}

export interface SimpleListItem {
  id: string;
  text: string;
  subtext?: string;
  icon?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
}

export interface NumberedListItem {
  id: string;
  step: number;
  title: string;
  description?: string;
}

export interface HierarchyItem {
  id: string;
  title: string;
  role: string;
  level: number; // 1 = Cấp lãnh đạo/Lead, 2 = Quản lý/Senior, 3 = Thành viên/Member
  description?: string;
}

export interface TableRowItem {
  id: string;
  col1: string;
  col2: string;
  col3?: string;
  col4?: string;
}

export interface QuoteItem {
  id: string;
  quote: string;
  author: string;
  role?: string;
  organization?: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  content: string;
}

export interface CVContent {
  personal: PersonalInfo;
  contacts: ContactItem[];
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  awards: AwardItem[];
  projects: ProjectItem[];
  languages: LanguageItem[];
  publications?: PublicationItem[];
  references?: ReferenceItem[];
  interests?: InterestItem[];
  volunteering?: VolunteerItem[];
  listItems?: SimpleListItem[];
  checklistItems?: ChecklistItem[];
  numberedListItems?: NumberedListItem[];
  hierarchyItems?: HierarchyItem[];
  tableRows?: TableRowItem[];
  quotes?: QuoteItem[];
  customSections: { [key: string]: CustomSectionItem[] };
}
