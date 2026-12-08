# 🌟 EXP MyCV Studio v1.9.2 - Professional CV Creator

<div align="center">

[![Release](https://img.shields.io/badge/Release-v1.9.2-blue.svg?style=for-the-badge&logo=github)](https://github.com/expvn/exp-mycv-studio/releases)
[![Tauri 2](https://img.shields.io/badge/Tauri-v2.0-FFC131?style=for-the-badge&logo=tauri&logoColor=white)](https://tauri.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Web-lightgrey.svg?style=for-the-badge)](https://github.com/expvn/exp-mycv-studio)

<p align="center">
  <b>Phần mềm thiết kế và tạo CV chuyên nghiệp đa nền tảng (Desktop App & Web)</b><br>
  <i>Tích hợp kiến trúc Hệ thống của các Hệ thống (System of Systems), bộ công cụ layout A4 chuẩn xác tuyệt đối, hỗ trợ 16 ngành nghề và xuất bản PDF sắc nét không tì vết.</i>
</p>

[Tải Bộ Cài Đặt (Releases)](#-tải-về--cài-đặt-bản-phát-hành) • [Tính Năng Nổi Bật](#-tính-năng-đột-phá) • [Mẫu CV & Giao Diện](#-mẫu-cv--giao-diện-thực-tế) • [Hướng Dẫn Phát Triển](#-hướng-dẫn-cài-đặt--phát-triển) • [Tài Liệu Chi Tiết](#-tài-liệu-kỹ-thuật)

</div>

---

## 📸 Mẫu CV & Giao Diện Thực Tế

### 1. Bản Mẫu CV Chuẩn A4 Được Tạo Từ EXP MyCV Studio
Dưới đây là mẫu CV thực tế chuẩn in ấn A4 (Senior Software Architect & Tech Lead) được biên soạn và kết xuất trực tiếp bằng công cụ:

<div align="center">
  <img src="Docs/images/sample-cv-a4.png" alt="Mẫu CV Chuẩn A4 - EXP MyCV Studio" width="720" style="border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.12);" />
</div>

<br>

### 2. Giao Diện Studio Soạn Thảo & Tùy Biến Trực Quan (WYSIWYG)
Bộ công cụ soạn thảo hiện đại lấy cảm hứng từ Figma, Microsoft Word và Adobe InDesign:

<div align="center">
  <img src="Docs/images/editor-preview.png" alt="EXP MyCV Studio Workspace" width="950" style="border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.15);" />
</div>

---

## 🚀 Điểm Mới Trong Phiên Bản 1.9.2

- Đồng bộ đầy đủ định danh gói **MSIX** (`Identity Name`, `Publisher`, `PublisherDisplayName`) trong `scripts/build-msix.ps1` theo chuẩn Microsoft Store Partner Center (`EXPVN.EXPMyCVStudio`, Family Name `EXPVN.EXPMyCVStudio_xah96ckyhqsep`).

---

## 🚀 Điểm Mới Trong Phiên Bản 1.9.1

- Cập nhật `PublisherDisplayName` trong `AppxManifest.xml` khớp với Partner Center (`EXPVN`) cho gói **MSIX**.
- Giữ nguyên toàn bộ tính năng đa ngôn ngữ, tự động đổi font theo ngôn ngữ và chọn font hệ thống của bản 1.9.

---

## 🚀 Điểm Mới Trong Phiên Bản 1.9

1. **Hệ Thống Font Đa Ngôn Ngữ & Tự Động Chuyển Font Theo Ngôn Ngữ:**
   - Bổ sung bộ font đa ngôn ngữ chuẩn quốc tế: **Plus Jakarta Sans, Roboto, Noto Sans/Serif SC (Tiếng Trung Giản thể), Noto Sans/Serif JP (Tiếng Nhật), Noto Sans/Serif KR (Tiếng Hàn)** cùng chuỗi fallback font hệ điều hành (`Microsoft YaHei`, `Yu Gothic`, `Malgun Gothic`...) giúp hiển thị đẹp cả khi ngoại tuyến.
   - Khi chuyển đổi ngôn ngữ sang **Tiếng Trung (`zh`), Tiếng Nhật (`ja`), Tiếng Hàn (`ko`)** hoặc quay lại các ngôn ngữ Latin (`en`, `vi`, `fr`, `de`, `es`), ứng dụng tự động chuyển cả font giao diện (`--font-ui`) lẫn font chữ của CV đang thiết kế sang font tương ứng (giữ nguyên phong cách serif / sans-serif).
2. **Trình Đọc & Chọn Font Hệ Thống Trên Máy Tính (`get_system_fonts`):**
   - Bổ sung lệnh Rust native quét toàn bộ font chữ đã cài đặt trên Windows thông qua Win32 GDI (`EnumFontFamiliesExW`, kèm fallback Web Local Font Access).
   - Toàn bộ danh sách chọn font trên **RibbonToolbar**, **Sidebar Trái** và **Inspector Phải** (toàn tài liệu & từng khối) đều hiển thị nhóm font đa ngôn ngữ và toàn bộ font hệ thống trên máy, đi kèm ô gõ tìm nhanh + nút tải lại danh sách font.
3. **Đóng Gói Định Dạng Microsoft Store MSIX (`build:msix`):**
   - Bổ sung script [scripts/build-msix.ps1](scripts/build-msix.ps1) đóng gói gói cài đặt `.msix` chuẩn Windows Desktop Bridge (`runFullTrust`) kèm cơ chế lưu dự án an toàn vào `%LOCALAPPDATA%\EXP MyCV Studio` khi chạy trong thư mục chỉ đọc (`WindowsApps`).

---

## 🚀 Điểm Mới Trong Phiên Bản 1.8

1. **Hệ Thống Đa Ngôn Ngữ Toàn Diện (8 Ngôn Ngữ - Mặc Định Tiếng Anh):**
   - Bổ sung thanh chọn ngôn ngữ (`I18nManager` với 8 ngôn ngữ phổ biến: **English (Mặc định), Tiếng Việt, 中文简体, 日本語, 한국어, Français, Deutsch, Español**).
   - Khi chuyển đổi ngôn ngữ trên thanh công cụ trên cùng, toàn bộ giao diện (Topbar, Ribbon, Sidebar trái, Bảng thuộc tính Inspector phải, Thư viện 16 mẫu CV, Các hộp thoại Modal, Markdown Editor & Toast thông báo) tự động cập nhật **ngay lập tức theo thời gian thực** mà không làm mất dữ liệu đang chỉnh sửa.
   - Bổ sung CV mẫu mặc định bằng tiếng Anh chuyên nghiệp (`ALEXANDER MORGAN`) và nâng cấp sạch kho cài đặt phát hành.

---

## 🚀 Điểm Mới Trong Phiên Bản 1.7.1

1. **Chuẩn Hóa Hình Học Bố Cục Khi In & Xuất PDF:**
   - Khắc phục dứt điểm lỗi cột phải bị co nhỏ khi in ấn hoặc xuất PDF.
   - Tách biệt hoàn toàn thanh phân cách cột (`.cv-col-resizer`) ra ngoài luồng Grid bằng vị trí tuyệt đối (`absolute`), đảm bảo khi ẩn công cụ chỉnh sửa, tỷ lệ 2 cột (`62% / 38%`, `50% / 50%`...) luôn duy trì chuẩn xác 100%.
2. **Động Cơ Tiền Xử Lý Kết Xuất Tài Liệu (Export Normalization Engine):**
   - Tự động chuẩn hóa CSS Grid bản sao khi render qua `html2canvas`.
   - Kết hợp thuật toán bảo toàn ảnh chân dung siêu nét (**3x Retina Canvas Pre-renderer**) chống bẹp, méo ảnh đại diện khi xuất PDF.
3. **Thanh Chia Cột Kéo Thả Trực Quan (Interactive Column Splitter):**
   - Kéo thả mượt mà 60 FPS để thay đổi tỷ lệ bề rộng giữa 2 cột ngay trên trang CV hoặc qua thanh trượt trong Bảng thuộc tính (Inspector).
4. **Căn Lề Thẳng Tắp Bullet & Timeline (Pixel-Perfect Alignment):**
   - Thụt lề và trục thời gian gióng hàng dọc chính xác tuyệt đối từ trên xuống dưới trên toàn bộ trang A4.

---

## 🎯 Tính Năng Đột Phá

### 📐 Bố Cục Trang In A4 Chuẩn Mực Tuyệt Đối
- **Đo lường hình học chính xác:** Khổ giấy A4 quốc tế (210mm x 297mm) tại 96 DPI tiêu chuẩn (`794px x 1123px`), đệm lề viền chuẩn công sở.
- **Bố cục 2 cột linh hoạt:** Hỗ trợ thanh kéo chia cột trực tiếp, cột chính bên trái/phải, chia đôi cân bằng 50/50, hoặc bố cục thẻ hiện đại.
- **Chế độ In CV Sạch Sẽ (Clean Print):** Tự động ẩn toàn bộ thanh công cụ, tay cầm kéo thả, thước kẻ và số trang thừa khi bấm In (`Ctrl + P`) hoặc xuất PDF.

### 🎨 Hệ Thống Màu Sắc & Typography Chuyên Nghiệp
- **12 Bảng Phối Màu Sang Trọng:** *Rose Gold, Sakura Pink, Mint & Sage, Classic Navy, Lavender Dream, Emerald & Gold, Peach Apricot, Lilac Blossom, Pharma Blue, Teal Ocean, Charcoal Minimal, Sunset Coral*.
- **Bộ Chọn Màu Tự Do (Custom HEX Picker):** Hỗ trợ nhập và sao chép mã màu HEX tức thì với nút copy 1-click.
- **8 Phông Chữ Tiếng Việt Cao Cấp:** Tích hợp sẵn các font tối ưu hiển thị dấu tiếng Việt như *Be Vietnam Pro, Montserrat, Inter, Outfit, Playfair Display, Cormorant Garamond, Lora, Merriweather*.
- **Quản lý màu theo từng khối:** Tự do ghi đè màu tiêu đề, màu chữ và màu nền cho từng khối nội dung riêng biệt.

### 🧩 Kho Khối Nội Dung (Components) Đa Dạng
- **Thông tin liên hệ & Mạng xã hội:** Email, điện thoại, địa chỉ, ngày sinh, LinkedIn, GitHub, Portfolio với hệ thống icon FontAwesome đồng bộ.
- **Kinh nghiệm làm việc & Học vấn:** Hỗ trợ chế độ Timeline (trục thời gian), Dạng thẻ (Cards), và Dạng danh sách tối giản.
- **Kỹ năng chuyên môn:** Thanh tiến độ (Progress Bars), Thẻ huy hiệu (Badges), Đánh giá sao (Stars), Điểm phần trăm hoặc Nhóm theo danh mục.
- **Khối chuyên sâu:** Chứng chỉ quốc tế, Giải thưởng & Danh hiệu, Dự án tiêu biểu, Ngôn ngữ / Ngoại ngữ, Hoạt động tình nguyện, Người tham chiếu, Sở thích cá nhân.
- **Khối cấu trúc chuyên nghiệp:** Danh sách kiểm tra (Checklist tương tác), Danh sách quy trình đánh số (Numbered List), Sơ đồ phân cấp tổ chức (Hierarchy Level 1-3), Bảng dữ liệu ma trận (Grid Table).
- **Khối Văn Bản Tự Do Markdown:** Soạn thảo hỗ trợ H1-H6, in đậm, in nghiêng, bullet, trích dẫn, khối code, kèm thanh công cụ chèn nhanh 1-click.

### 📚 Thư Viện 16 Mẫu CV Khởi Tạo Theo Ngành Nghề
1. Kỹ sư Phần mềm & Kiến trúc Cloud (Senior Cloud Architect)
2. Lập trình viên & Phát triển Game (Unity 2D/3D & C#)
3. Kỹ sư Trí tuệ Nhân tạo & Khoa học Dữ liệu (AI / ML Engineer)
4. Thiết kế Sản phẩm Số & Trải nghiệm Người dùng (Product & UI/UX Designer)
5. Chuyên viên Marketing Kỹ thuật số & Tăng trưởng (Growth Marketing)
6. Tài chính Doanh nghiệp & Ngân hàng Đầu tư (Corporate Finance / CFA)
7. Kỹ sư Cơ điện tử & Tự động hóa Robot (Mechatronics & Robotics)
8. Quản trị Nhân sự & Thu hút Nhân tài (HR Business Partner)
9. Quản trị Chuỗi cung ứng & Logistics Quốc tế (Supply Chain & Logistics)
10. Quản lý Dự án & Tư vấn Chiến lược (Senior Project Manager / PMP)
11. Dược phẩm Lâm sàng & Đảm bảo Chất lượng QA/QC (Clinical Pharmacy)
12. Biên tập viên & Sáng tạo Truyền thông Đa phương tiện (Content Producer)
13. Kiến trúc sư & Thiết kế Nội thất Bền vững (Architecture & BIM)
14. Luật sư Doanh nghiệp & Tư vấn Pháp chế (Corporate Legal Counsel)
15. Sinh viên Mới Tốt nghiệp & Quản trị viên Tập sự (Fresher / MT)
16. Trang Trắng Tự Do (Blank Canvas)

### 🔒 Bảo Mật Tuyệt Đối & Lưu Trữ Cục Bộ (Local-First)
- **100% Offline & Bảo mật:** Toàn bộ thông tin cá nhân và dự án CV được xử lý trực tiếp trên máy tính của bạn, không gửi bất kỳ dữ liệu nào lên máy chủ bên ngoài.
- **Lưu trữ Native trên Desktop:** Tự động tổ chức dữ liệu dự án (`project.json`, `content.json`, ảnh đại diện trong thư mục `CV_Projects/`).
- **Xuất / Nhập gói ZIP:** Dễ dàng sao lưu toàn bộ dự án dưới dạng file `.zip` và mở lại trên bất kỳ thiết bị nào.

---

## 📥 Tải Về & Cài Đặt Bản Phát Hành

Bạn có thể tải ngay phiên bản hoàn chỉnh mới nhất tại mục [Releases](https://github.com/expvn/exp-mycv-studio/releases):

| Phiên bản | Định dạng | Tương thích | Link tải trực tiếp |
| :--- | :--- | :--- | :--- |
| **v1.9.2** | `.msix` (Microsoft Store / MSIX) | Windows 10, 11 (64-bit) | [Tải bản MSIX](https://github.com/expvn/exp-mycv-studio/releases/download/v1.9.2/EXP_MyCV_Studio_v1.9.2.msix) |
| **v1.9.2** | `Setup.exe` (NSIS Installer) | Windows 10, 11 (64-bit) | [Tải bản Cài đặt (Setup.exe)](https://github.com/expvn/exp-mycv-studio/releases/download/v1.9.2/EXP_MyCV_Studio_v1.9.2_Setup.exe) |
| **v1.9.2** | `.msi` (Windows Installer) | Windows 10, 11 (64-bit) | [Tải bản MSI](https://github.com/expvn/exp-mycv-studio/releases/download/v1.9.2/EXP_MyCV_Studio_v1.9.2.msi) |
| **v1.9.2** | `.exe` (Portable) | Windows 10, 11 (64-bit) | [Tải bản Portable](https://github.com/expvn/exp-mycv-studio/releases/download/v1.9.2/EXP_MyCV_Studio_v1.9.2.exe) |

---

## 💻 Hướng Dẫn Cài Đặt & Phát Triển

### Yêu Cầu Môi Trường
- **Node.js**: >= 18.0.0
- **Rust & Cargo**: (Nếu muốn biên dịch phiên bản Desktop Tauri)
- Trình quản lý gói: `npm` / `pnpm` / `yarn`

### Các Bước Triển Khai

1. **Sao chép mã nguồn:**
   ```bash
   git clone https://github.com/expvn/exp-mycv-studio.git
   cd exp-mycv-studio
   ```

2. **Cài đặt các gói phụ thuộc:**
   ```bash
   npm install
   ```

3. **Chạy phiên bản Web (Dev Mode):**
   ```bash
   npm run dev
   ```
   Truy cập trình duyệt tại: `http://localhost:5173`

4. **Chạy phiên bản Desktop (Tauri Dev Mode):**
   ```bash
   npm run tauri dev
   ```

5. **Đóng gói phiên bản Desktop hoàn chỉnh:**
   ```bash
   npm run build:app
   npm run build:msix
   ```
   Bộ cài đặt `.exe` / `.msi` sẽ được tạo tại `src-tauri/target/release/bundle/`, và gói `.msix` sẽ được đóng gói vào thư mục `release/`.

---

## 🏛️ Kiến Trúc Hệ Thống (System of Systems)

Dự án được thiết kế theo mô hình **System of Systems (SoS)** với các phân hệ độc lập giao tiếp qua **EventBus**:

```mermaid
graph TD
    App[EXP MyCV Studio Core] --> SystemKernel[System Kernel]
    SystemKernel --> StateManager[State Manager]
    SystemKernel --> EventBus[Event Bus]
    
    StateManager --> CanvasEngine[Canvas Engine & Artboard]
    StateManager --> LayoutEngine[Layout & Alignment Engine]
    StateManager --> ThemeManager[Theme & Color Engine]
    StateManager --> ExportEngine[Export & Clean Print Engine]
    StateManager --> HistoryManager[History & Undo/Redo Engine]
    StateManager --> ProjectManager[Project Persistence Engine]
    
    CanvasEngine --> UI[WYSIWYG UI Components]
    UI --> TopNavbar[Top Navigation Bar]
    UI --> RibbonToolbar[Ribbon Toolbar]
    UI --> LeftSidebar[Left Components & Templates Sidebar]
    UI --> RightInspector[Right Properties Inspector]
```

- **`StateManager`**: Trung tâm quản lý trạng thái phản ứng (Reactive State), lưu trữ toàn bộ dữ liệu khối, chủ đề, kích thước trang và nội dung CV.
- **`EventBus`**: Kênh truyền thông tin phân tán định kiểu chặt (Strictly-Typed Event Bus) giúp loại trừ hoàn toàn phụ thuộc vòng giữa các phân hệ.
- **`CanvasEngine`**: Điều khiển khung vẽ WYSIWYG, tọa độ A4, quản lý phân trang và kéo thả phân cách cột.
- **`ExportEngine`**: Xử lý xuất file PDF chuẩn xác, in ấn ẩn thanh công cụ, xuất ảnh PNG độ phân giải 3x Retina.
- **`ProjectManager`**: Quản lý lưu trữ tệp cục bộ (Native file system với Rust/Tauri, fallback tải gói ZIP với Web).

---

## 📖 Tài Liệu Kỹ Thuật

Để tìm hiểu chi tiết hơn về cấu trúc bên trong và cách mở rộng ứng dụng, vui lòng tham khảo các tài liệu trong thư mục `Docs/`:

- [Tài Liệu Kiến Trúc Chi Tiết (ARCHITECTURE.md)](Docs/ARCHITECTURE.md)
- [Hướng Dẫn Dành Cho Lập Trình Viên (DEVELOPER_GUIDE.md)](Docs/DEVELOPER_GUIDE.md)
- [Cấu Trúc Cây Thư Mục Dự Án (PROJECT_STRUCTURE.md)](Docs/PROJECT_STRUCTURE.md)
- [Hướng Dẫn Sử Dụng Chi Tiết (USER_GUIDE.md)](Docs/USER_GUIDE.md)

---

## 📄 Bản Quyền & Giấy Phép

Dự án được phát hành theo giấy phép mã nguồn mở **MIT License**. Bạn được tự do sử dụng, chỉnh sửa và phân phối cho mục đích cá nhân cũng như thương mại.
