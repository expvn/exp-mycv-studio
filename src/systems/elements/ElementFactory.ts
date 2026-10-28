import { BlockNode, BlockType, SectionDisplayMode } from '../../types/canvas';

export class ElementFactory {
  public static createBlock(
    type: BlockType,
    customTitle?: string,
    column: 'left' | 'right' | 'full' = 'left',
    pageIndex = 0
  ): BlockNode {
    const id = `block-${type}-${Date.now()}`;
    const title = customTitle || this.getDefaultTitle(type);
    const icon = this.getDefaultIcon(type);
    const displayMode = this.getDefaultDisplayMode(type);

    return {
      id,
      type,
      title,
      icon,
      pageIndex,
      visible: true,
      column,
      order: 99,
      displayMode,
      customContent:
        type === 'text'
          ? '# Mục tiêu & Định hướng nghề nghiệp\n\nÁp dụng **5+ năm kinh nghiệm** phát triển phần mềm để xây dựng các giải pháp kỹ thuật hiệu quả và tối ưu cho doanh nghiệp.\n\n### Điểm mạnh nổi bật\n- **Khả năng giải quyết vấn đề:** Tiếp cận logic, phân tích nguyên nhân gốc rễ và đưa ra giải pháp bền vững.\n- **Làm việc nhóm & Giao tiếp:** Phối hợp ăn ý với Product Owner, QA và Designer theo mô hình Agile/Scrum.\n- **Học hỏi công nghệ mới:** Nhanh chóng nắm bắt framework và công cụ hiện đại.\n\n### Cam kết phát triển\n1. Hoàn thành chứng chỉ kiến trúc sư giải pháp trong quý tới\n2. Đóng góp vào các dự án mã nguồn mở và chia sẻ tri thức nội bộ'
          : undefined,
      x: 40,
      y: 100,
      width: column === 'full' ? 714 : 340,
      height: 200,
      zIndex: 2,
      style: {},
    };
  }

  public static getDefaultTitle(type: BlockType): string {
    switch (type) {
      case 'header':
        return 'Thông tin cá nhân';
      case 'summary':
        return 'Tóm tắt & Mục tiêu nghề nghiệp';
      case 'experience':
        return 'Kinh nghiệm làm việc';
      case 'education':
        return 'Học vấn & Đào tạo';
      case 'skills':
        return 'Kỹ năng chuyên môn';
      case 'contact':
        return 'Thông tin liên hệ';
      case 'certifications':
        return 'Chứng chỉ chuyên môn';
      case 'languages':
        return 'Ngoại ngữ';
      case 'awards':
        return 'Thành tích & Khen thưởng';
      case 'projects':
        return 'Dự án tiêu biểu';
      case 'publications':
        return 'Công trình nghiên cứu & Xuất bản';
      case 'references':
        return 'Người tham chiếu';
      case 'interests':
        return 'Sở thích & Hoạt động ngoại khóa';
      case 'volunteering':
        return 'Hoạt động tình nguyện & Xã hội';
      case 'list':
        return 'Danh sách điểm mạnh & Phẩm chất';
      case 'checklist':
        return 'Danh sách công việc & Tiêu chuẩn hoàn thành';
      case 'numbered-list':
        return 'Quy trình & Các bước thực hiện';
      case 'hierarchy':
        return 'Sơ đồ phân cấp & Cấu trúc đội ngũ';
      case 'table':
        return 'Bảng thống kê năng lực & Kinh nghiệm';
      case 'quote':
        return 'Nhận xét & Châm ngôn nghề nghiệp';
      case 'text':
        return 'Ghi chú / Giới thiệu thêm (Markdown)';
      case 'shape':
        return 'Đường kẻ phân cách';
      default:
        return 'Mục mới';
    }
  }

  public static getDefaultIcon(type: BlockType): string {
    switch (type) {
      case 'header':
        return 'fa-user';
      case 'summary':
        return 'fa-quote-left';
      case 'experience':
        return 'fa-briefcase';
      case 'education':
        return 'fa-graduation-cap';
      case 'skills':
        return 'fa-microscope';
      case 'contact':
        return 'fa-address-book';
      case 'certifications':
        return 'fa-certificate';
      case 'languages':
        return 'fa-language';
      case 'awards':
        return 'fa-award';
      case 'projects':
        return 'fa-folder-open';
      case 'publications':
        return 'fa-book-bookmark';
      case 'references':
        return 'fa-user-check';
      case 'interests':
        return 'fa-heart';
      case 'volunteering':
        return 'fa-hand-holding-heart';
      case 'list':
        return 'fa-list-ul';
      case 'checklist':
        return 'fa-list-check';
      case 'numbered-list':
        return 'fa-list-ol';
      case 'hierarchy':
        return 'fa-sitemap';
      case 'table':
        return 'fa-table-cells';
      case 'quote':
        return 'fa-quote-right';
      case 'text':
        return 'fa-paragraph';
      case 'shape':
        return 'fa-minus';
      default:
        return 'fa-star';
    }
  }

  public static getDefaultDisplayMode(type: BlockType): SectionDisplayMode {
    switch (type) {
      case 'header':
        return 'classic-left';
      case 'summary':
        return 'callout-box';
      case 'experience':
      case 'education':
      case 'volunteering':
        return 'timeline';
      case 'skills':
        return 'detailed-list';
      case 'languages':
        return 'key-value';
      case 'projects':
      case 'references':
        return 'cards';
      case 'interests':
        return 'tags';
      case 'checklist':
        return 'checklist';
      case 'numbered-list':
        return 'numbered';
      case 'hierarchy':
        return 'tree';
      case 'table':
        return 'grid';
      case 'quote':
        return 'callout-box';
      case 'contact':
      case 'certifications':
      case 'awards':
      case 'publications':
      case 'list':
      default:
        return 'list';
    }
  }
}
