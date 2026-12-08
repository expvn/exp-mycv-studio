# Sơ Đồ Cấu Trúc Dự Án (Project Structure)
**EXP MyCV Studio v1.9.2 - Professional CV Creator**

Dưới đây là cây thư mục và mô tả chi tiết của từng tệp trong dự án **EXP MyCV Studio v1.9.2**:

```
MYCV/
├── Docs/                              # Toàn bộ tài liệu dự án
│   ├── README.md                      # Giới thiệu tổng quan & các tính năng chính v1.9.2
│   ├── ARCHITECTURE.md                # Kiến trúc System of Systems & Design Patterns
│   ├── USER_GUIDE.md                  # Hướng dẫn sử dụng chi tiết từng chức năng & kiểu hiển thị
│   ├── DEVELOPER_GUIDE.md             # Hướng dẫn kỹ thuật cho lập trình viên & mở rộng
│   └── PROJECT_STRUCTURE.md           # Sơ đồ cấu trúc file và thư mục
│
├── release/                           # Bản phát hành phân phối người dùng
│   ├── EXP_MyCV_Studio_v1.9.2.exe     # File chạy Portable chạy ngay không cần cài đặt
│   ├── EXP_MyCV_Studio_v1.9.2.msi     # Bộ cài đặt Windows Installer (.msi)
│   ├── EXP_MyCV_Studio_v1.9.2.msix    # Gói cài đặt Windows App Package (.msix)
│   └── EXP_MyCV_Studio_v1.9.2_Setup.exe # File cài đặt Windows Setup (NSIS)
│
├── scripts/                           # Script tự động đóng gói
│   └── build-msix.ps1                 # Script đóng gói MSIX bằng Windows SDK MakeAppx.exe
│
├── src/                               # Mã nguồn Frontend TypeScript & Giao diện
│   ├── data/                          # Dữ liệu khởi tạo & Mẫu nội dung
│   │   ├── sampleCV.ts                # Dữ liệu CV tiếng Anh mặc định & thiết lập chuẩn
│   │   └── templates.ts               # Thư viện 16 mẫu CV chuyên nghiệp theo ngành nghề
│   │
│   ├── styles/                        # Hệ thống Style & CSS
│   │   └── main.css                   # Định nghĩa biến màu, Ribbon, Sidebar, Canvas, Multi-Display Modes, Granular Color System, Markdown & Components
│   │
│   ├── utils/                         # Tiện ích bổ trợ
│   │   └── markdownParser.ts          # Bộ phân tích Markdown chuẩn tích hợp màu sắc CV & căn lề bullet
│   │
│   │
│   ├── systems/                       # Các phân hệ độc lập (System of Systems)
│   │   ├── i18n/                      # Phân hệ Đa Ngôn Ngữ (8 ngôn ngữ, mặc định Tiếng Anh)
│   │   │   ├── I18nManager.ts         # Quản lý ngôn ngữ & hàm t() + sự kiện chuyển ngữ
│   │   │   ├── types.ts               # Danh sách SupportedLanguage (en, vi, zh, ja, ko, fr, de, es)
│   │   │   └── locales/               # Từ điển bản dịch cho từng ngôn ngữ
│   │   │
│   │   ├── core/                      # Phân hệ Lõi & Quản lý vòng đời
│   │   │   ├── EventBus.ts            # Observer Pattern (Pub/Sub) kết nối các phân hệ
│   │   │   ├── StateManager.ts        # Central Store quản lý trạng thái, tự động lưu
│   │   │   └── SystemKernel.ts        # Bộ điều phối vòng đời của các phân hệ
│   │   │
│   │   ├── canvas/                    # Phân hệ Không gian làm việc & Trang
│   │   │   ├── CanvasEngine.ts        # Quản lý viewport, Zoom, Pan, Fit to screen
│   │   │   └── ArtboardResizer.ts     # Công cụ kéo thả kích thước trang (Illustrator Artboard)
│   │   │
│   │   ├── layout/                    # Phân hệ Bố cục & Căn chỉnh
│   │   │   ├── LayoutEngine.ts        # Strategy Pattern: Bố cục Cột (Flow) & Tự do (Freeform)
│   │   │   ├── FlowDragDropManager.ts # Bộ kéo thả sắp xếp khối trong Bố cục Cột (Cross-column)
│   │   │   └── AlignmentEngine.ts     # Căn chỉnh đối tượng chuẩn Figma (Left, Center, Front...)
│   │   │
│   │   ├── elements/                  # Phân hệ Khối nội dung
│   │   │   ├── ElementFactory.ts      # Factory Pattern khởi tạo 16 loại khối
│   │   │   └── ElementRenderer.ts     # Render cây DOM HTML với 40+ kiểu hiển thị, WYSIWYG Contenteditable
│   │   │
│   │   ├── tools/                     # Phân hệ Công cụ & Định dạng
│   │   │   ├── ToolManager.ts         # State Pattern quản lý công cụ (Select, Hand, Artboard)
│   │   │   └── FormattingManager.ts   # Thanh định dạng chuẩn Word (Font, Cỡ, B/I/U, Giãn dòng)
│   │   │
│   │   ├── history/                   # Phân hệ Lịch sử Hoàn tác
│   │   │   ├── HistoryManager.ts      # Command Pattern quản lý Undo/Redo stack, phím tắt
│   │   │   └── Commands.ts            # Các Command độc lập (Di chuyển, Đổi style, Cỡ trang...)
│   │   │
│   │   ├── theme/                     # Phân hệ Giao diện & Màu sắc
│   │   │   ├── FontSystem.ts          # Quản lý 16 font đa ngôn ngữ + đọc toàn bộ font hệ thống từ OS
│   │   │   └── ThemeManager.ts        # 24 bảng màu Preset, 7 màu chi tiết, tự động đổi font theo ngôn ngữ
│   │   │
│   │   ├── persistence/               # Phân hệ Lưu trữ & Mở dự án
│   │   │   └── ProjectManager.ts      # Adapter Pattern: Tauri Rust Local Folder & Web ZIP fallback
│   │   │
│   │   └── export/                    # Phân hệ Xuất bản & In ấn
│   │       └── ExportEngine.ts        # Strategy Pattern: Xuất PDF vector 2.5x, In ấn Windows, Image, JSON
│   │
│   ├── types/                         # Định nghĩa kiểu dữ liệu (TypeScript Interfaces)
│   │   ├── canvas.ts                  # Kiểu trang, BlockNode, BlockType (16 types), SectionDisplayMode, CVTheme
│   │   ├── cv.ts                      # Kiểu dữ liệu nội dung CV (SkillItem, ExperienceItem, PubItem...)
│   │   └── system.ts                  # Kiểu ISubsystem và SystemEventMap
│   │
│   ├── ui/                            # Các thành phần Giao diện Người dùng (View Layer)
│   │   ├── TopNavbar.ts               # Thanh tiêu đề trên cùng (EXP MyCV v1.9.2, Ngôn ngữ, Tạo CV, Mở, Lưu, Xuất PDF)
│   │   ├── RibbonToolbar.ts           # Thanh Ribbon chuẩn Word (Font, Cỡ, Căn lề, Scope Selector)
│   │   ├── LeftSidebar.ts             # Sidebar trái (Thêm 16 khối, Chọn 8 bố cục, Bảng màu & Font)
│   │   ├── RightInspector.ts          # Panel phải (Kiểu hiển thị theo từng khối, 7 màu chi tiết, 24 Presets, Quản lý items)
│   │   ├── CanvasView.ts              # Viewport hiển thị các trang artboard CV đa trang
│   │   └── ModalDialogs.ts            # Hộp thoại popup (Tạo CV mới từ Mẫu / Trống, Upload Avatar...)
│   │
│   ├── main.ts                        # Điểm khởi chạy ứng dụng (Bootstrap & Maximize)
│   └── vite-env.d.ts                  # Khai báo môi trường Vite
│
├── src-tauri/                         # Mã nguồn Backend Rust & Cấu hình Desktop Tauri
│   ├── src/
│   │   ├── main.rs                    # Điểm khởi chạy nhị phân Windows
│   │   └── lib.rs                     # Định nghĩa Tauri IPC Commands (Lưu dự án, liệt kê font hệ thống)
│   ├── Cargo.toml                     # Cấu hình gói Rust & Dependencies (v1.9.2)
│   ├── tauri.conf.json                # Cấu hình Tauri (EXP MyCV Studio v1.9.2, maximized: true, title)
│   └── icons/                         # Biểu tượng ứng dụng đa kích thước (.ico, .png)
│
├── index.html                         # Điểm vào HTML chính, nạp Google Fonts & Font Awesome
├── package.json                       # Khai báo thư viện Node.js, Scripts (v1.9.2)
├── tsconfig.json                      # Cấu hình TypeScript compiler
└── vite.config.ts                     # Cấu hình trình đóng gói Vite
```
