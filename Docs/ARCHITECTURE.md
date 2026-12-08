# Tài liệu Kiến trúc: System of Systems & Design Patterns
**EXP MyCV Studio v1.9.2 - Professional CV Creator**

## 1. Giới thiệu Kiến trúc "System of Systems" (SoS)

Dự án **EXP MyCV Studio v1.9.2** được thiết kế theo mô hình **Hệ thống của các Hệ thống (System of Systems - SoS)**. Thay vì gom toàn bộ logic vào một khối monolithic lớn hoặc các file script dài hàng nghìn dòng gây khó khăn cho việc bảo trì, ứng dụng được chia thành nhiều **Phân hệ độc lập (Autonomous Subsystems)**. Mỗi phân hệ đảm nhận một trách nhiệm riêng biệt, có vòng đời rõ ràng (`init`, `destroy`), giao tiếp với nhau thông qua cơ chế hướng sự kiện (Event-Driven) và tuân thủ các nguyên lý thiết kế **SOLID**.

```mermaid
flowchart TD
    Kernel["Core Kernel (SystemKernel)"] --> EventBus["Event Bus (Observer Pattern)"]
    Kernel --> State["State Manager (Central Store)"]

    Kernel --> SubCanvas["Canvas Engine (Multi-page, Artboard Resizer)"]
    Kernel --> SubLayout["Layout System (Flow & Freeform Strategies)"]
    Kernel --> SubElement["Element System (Factory & Renderer)"]
    Kernel --> SubTool["Tool System (Word / Figma / Illustrator Tools)"]
    Kernel --> SubHistory["History System (Command Pattern - Undo/Redo)"]
    Kernel --> SubTheme["Theme & Typography Engine"]
    Kernel --> SubPersistence["Persistence System (Native Tauri FS & Web ZIP)"]
    Kernel --> SubExport["Export Engine (PDF, Print, Image, JSON)"]
```

---

## 2. Danh sách các Phân hệ (Subsystems)

### 2.1. Phân hệ Lõi & Sự kiện (Core Kernel & EventBus)
- **Vị trí:** `src/systems/core/`
- **Thành phần:**
  - `SystemKernel.ts`: Bộ điều phối trung tâm, đăng ký các phân hệ, quản lý vòng đời khởi động (`bootstrap`) và tắt hệ thống (`shutdown`).
  - `EventBus.ts`: Áp dụng **Observer Pattern (Pub/Sub)** với kiểu dữ liệu an toàn (`SystemEventMap`). Cho phép các phân hệ giao tiếp mà không phụ thuộc trực tiếp vào nhau (Decoupled).
  - `StateManager.ts`: Nơi lưu trữ trạng thái duy nhất (Single Source of Truth) của CV gồm: thông tin dự án, cấu trúc các khối, nội dung cá nhân, chế độ hiển thị, mức độ thu phóng (Zoom), tọa độ cuộn (Pan), và trạng thái khối đang được chọn. Tự động sao lưu vào `localStorage`.

### 2.2. Phân hệ Canvas & Artboard (Canvas Engine)
- **Vị trí:** `src/systems/canvas/`
- **Thành phần:**
  - `CanvasEngine.ts`: Quản lý hiển thị các trang tài liệu (Artboards), xử lý thu phóng mượt mà (Zoom 25% - 300%), tính năng kéo rê không gian làm việc (Hand Tool / Space+Drag), và tự động căn vừa màn hình (Fit to screen).
  - `ArtboardResizer.ts`: Cung cấp công cụ kéo thả kích thước trang theo chuẩn **Adobe Illustrator**. Hiển thị 8 tay cầm (handles) quanh viền trang và nhãn thông số thời gian thực (`mm` và `px`), cho phép người dùng tùy chỉnh khổ giấy theo bất kỳ kích thước nào.

### 2.3. Phân hệ Bố cục & Căn chỉnh (Layout System)
- **Vị trí:** `src/systems/layout/`
- **Thành phần:**
  - `LayoutEngine.ts`: Sử dụng **Strategy Pattern** để chuyển đổi giữa:
    - **FlowLayoutStrategy:** Bố cục dạng cột thông minh với 8 mẫu thiết kế chuẩn mực (*right-sidebar, left-sidebar, split-50, single-column, cards, banner, minimal, frame*). Tích hợp thanh chia cột kéo thả (`cv-col-resizer`) để chỉnh tỷ lệ cột trái/phải trực quan.
    - **FreeformLayoutStrategy:** Bố cục tự do chuẩn Figma/Canva, cho phép đặt các khối ở bất kỳ tọa độ X, Y nào trên canvas.
  - `FlowDragDropManager.ts`: Bộ điều khiển kéo thả chuyên dụng cho chế độ Bố cục Cột. Hỗ trợ di chuyển sắp xếp khối theo thời gian thực (Live Preview) với con trỏ nổi (Floating Ghost), khung định vị thông minh (Drop Placeholder), kéo xuyên giữa Cột trái và Cột phải, tự động tính toán lại chỉ số thứ tự (`order`) và cập nhật hoàn tác Undo/Redo.
  - `AlignmentEngine.ts`: Cung cấp các công cụ căn chỉnh đối tượng của Figma/Illustrator: Căn trái, căn giữa trang, căn phải, căn đỉnh, căn giữa dọc, căn đáy, đưa lên trên cùng (Bring to front), đưa xuống dưới cùng (Send to back).

### 2.4. Phân hệ Phần tử & Nội dung (Element System)
- **Vị trí:** `src/systems/elements/`
- **Thành phần:**
  - `ElementFactory.ts`: Áp dụng **Factory Pattern** để khởi tạo 16 loại khối: *Header, Summary, Kinh nghiệm, Học vấn, Kỹ năng, Liên hệ, Chứng chỉ, Ngoại ngữ, Thành tích, Dự án, Nghiên cứu / Bài báo, Người tham chiếu, Sở thích, Hoạt động xã hội, Văn bản tự do, Đường phân cách*.
  - `ElementRenderer.ts`: Chịu trách nhiệm render cây phần tử ra HTML DOM với hơn 40 kiểu hiển thị chuyên biệt (*detailed-list, timeline, cards, compact-list, two-column, grid-2, grid-3, inline-badges, callout-box, modern-banner...*). Hỗ trợ tính năng **WYSIWYG Inline Editing** (`contenteditable="true"`), cho phép người dùng nhấp trực tiếp vào chữ trên CV để sửa mà không cần mở form phức tạp.

### 2.5. Phân hệ Công cụ & Định dạng (Tool & Formatting System)
- **Vị trí:** `src/systems/tools/`
- **Thành phần:**
  - `ToolManager.ts`: Áp dụng **State Pattern** để quản lý công cụ hiện tại: Con trỏ chọn (`select`), Bàn tay cuộn canvas (`hand`), Soạn thảo văn bản (`text`), Kéo kích thước trang (`artboard`).
  - `FormattingManager.ts`: Bộ công cụ định dạng lấy cảm hứng từ **Microsoft Word** và **Figma**:
    - Thay đổi Font chữ tiếng Việt cho Tiêu đề và Nội dung độc lập.
    - Tăng / giảm cỡ chữ từng pixel.
    - In đậm, in nghiêng, gạch chân, gạch ngang.
    - Bảng chọn màu chữ & màu highlight.
    - Căn lề đoạn văn (Trái, Giữa, Phải, Căn đều).
    - Tạo danh sách chấm tròn và danh sách số.
    - Điều chỉnh giãn dòng (Line-height) bằng thanh trượt.

### 2.6. Phân hệ Lịch sử Hoàn tác (History System)
- **Vị trí:** `src/systems/history/`
- **Thành phần:**
  - `HistoryManager.ts`: Áp dụng **Command Pattern**. Quản lý hai ngăn xếp `undoStack` và `redoStack`.
  - `Commands.ts`: Đóng gói các hành động thành Command object độc lập:
    - `MoveBlockCommand` (Di chuyển khối)
    - `ResizeBlockCommand` (Thay đổi kích thước khối)
    - `UpdateBlockStyleCommand` (Đổi định dạng, màu sắc, font)
    - `AddBlockCommand` / `DeleteBlockCommand` (Thêm / Xóa khối)
    - `UpdateContentCommand` (Cập nhật dữ liệu)
    - `ChangeThemeCommand` (Đổi theme)
    - `ResizePageDimensionsCommand` (Kéo đổi cỡ trang)
  - Hỗ trợ phím tắt toàn cục: `Ctrl+Z` (Undo), `Ctrl+Y` hoặc `Ctrl+Shift+Z` (Redo).

### 2.7. Phân hệ Giao diện & Màu sắc (Theme System)
- **Vị trí:** `src/systems/theme/`
- **Thành phần:**
  - `ThemeManager.ts`: Quản lý 12 bảng màu phối màu tinh tế (*Rose Gold, Sakura, Mint, Navy, Lavender, Emerald, Peach, Pharma Blue, Teal, Charcoal, Sunset, Deep Indigo*) cùng công cụ chọn màu tự do (Custom Hex Color Picker). Tự động tính toán các sắc độ phối phụ (`light`, `secondary`) và áp dụng biến CSS (CSS Variables) ngay lập tức vào DOM.
  - Quản lý 8 font chữ tiếng Việt chuyên nghiệp dành cho CV.

### 2.8. Phân hệ Lưu trữ & Dự án (Persistence System)
- **Vị trí:** `src/systems/persistence/`
- **Thành phần:**
  - `ProjectManager.ts`: Áp dụng **Adapter Pattern**:
    - **Tauri Native Adapter:** Giao tiếp với backend Rust thông qua các Tauri IPC Commands (`save_cv_project`, `load_cv_project`, `list_saved_cv_projects`, `open_project_folder`). Khi người dùng bấm **Save**, ứng dụng tạo thư mục riêng tại `CV_Projects/<Tên_CV>/` nằm ngay cạnh file chạy ứng dụng, bên trong chứa đầy đủ `project.json`, `content.json`, `assets/` (ảnh đại diện).
    - **Web Fallback Adapter:** Khi chạy trên trình duyệt web, tự động đóng gói toàn bộ thư mục thành file `.zip` hoặc cho phép tải file `.json` tiện lợi.

### 2.9. Phân hệ Xuất bản & In ấn (Export Engine)
- **Vị trí:** `src/systems/export/`
- **Thành phần:**
  - `ExportEngine.ts`: Sử dụng **Strategy Pattern** cho các hình thức xuất bản:
    - **PdfExportStrategy:** Tự động kết xuất từng trang artboard với tỷ lệ phân giải 2.5x siêu nét bằng `html2canvas` và đóng gói thành file PDF chuẩn xác từng milimet (`mm`) bằng `jsPDF`.
    - **PrintExportStrategy:** Áp dụng các quy tắc in ấn CSS `@media print` và `@page { size: ...; margin: 0; }` để in trực tiếp qua hộp thoại Windows Print mà không bị vỡ bố cục.
    - **ImageExportStrategy:** Xuất file ảnh PNG độ nét cao.
    - **JsonExportStrategy:** Xuất dữ liệu cấu trúc sạch.

---

## 3. Các Design Pattern được Áp Dụng

| Design Pattern | Phân hệ Áp Dụng | Mục đích và Lợi ích |
| :--- | :--- | :--- |
| **Observer (Pub/Sub)** | `core/EventBus.ts` | Giúp các phân hệ gửi và nhận thông báo mà không cần tham chiếu trực tiếp đến nhau, giảm tối đa độ phụ thuộc (Low Coupling). |
| **Command** | `history/HistoryManager.ts`, `Commands.ts` | Đóng gói mọi thao tác người dùng (di chuyển, đổi màu, sửa chữ, đổi cỡ trang) thành đối tượng có phương thức `execute()` và `undo()`. |
| **Strategy** | `layout/LayoutEngine.ts`, `export/ExportEngine.ts` | Dễ dàng tráo đổi linh hoạt giữa các thuật toán bố cục (Flow vs Freeform) và các định dạng xuất bản (PDF, Print, Image, JSON). |
| **Factory** | `elements/ElementFactory.ts` | Chuẩn hóa việc khởi tạo 16 loại khối nội dung CV mới dựa vào `BlockType` với các giá trị mặc định tối ưu. |
| **Adapter** | `persistence/ProjectManager.ts` | Cung cấp giao diện lưu/mở file thống nhất, tự động thích ứng giữa nền tảng Desktop Native (Tauri Rust FS) và Web Browser (ZIP / LocalStorage). |
| **Composite** | `canvas/CanvasEngine.ts`, `ElementRenderer.ts` | Quản lý cấu trúc phân cấp đồ họa: Viewport > Pages > Columns/Artboard > Blocks > Child Elements. |
| **Singleton** | Tất cả các `*Manager.ts` và `*Engine.ts` | Đảm bảo mỗi phân hệ chỉ có duy nhất 1 thực thể quản lý trạng thái trong suốt vòng đời ứng dụng. |
