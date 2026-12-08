# Hướng Dẫn Kỹ Thuật Dành Cho Lập Trình Viên (Developer Guide)
**EXP MyCV Studio v1.9.2 - Professional CV Creator**

Tài liệu này cung cấp toàn bộ thông tin kỹ thuật cần thiết để các lập trình viên sau có thể hiểu rõ, bảo trì, mở rộng và phát triển thêm các tính năng mới cho dự án **EXP MyCV Studio v1.9.2**.

---

## 1. Công nghệ Sử dụng (Tech Stack)

| Lớp | Công nghệ | Phiên bản | Mục đích |
| :--- | :--- | :--- | :--- |
| **Desktop Framework** | [Tauri](https://tauri.app/) | 2.12.x | Đóng gói ứng dụng Desktop chạy native trên Windows (.exe), tự động phóng to tối đa màn hình khi mở (`maximized: true`). |
| **Backend Language** | Rust | 1.92.x (2021 Edition) | Xử lý IPC Commands, quản lý hệ thống file trực tiếp trên ổ đĩa (`std::fs`), tối ưu hiệu năng. |
| **Frontend Framework** | TypeScript + Vanilla ES2022 | 5.8.x | Đảm bảo tính an toàn kiểu dữ liệu (Type-safety), triển khai chuẩn các Design Pattern OOP mà không bị ràng buộc bởi framework cồng kềnh. |
| **Build Tool** | Vite | 6.x | Trình đóng gói siêu tốc cho môi trường phát triển (Hot Module Replacement) và production build. |
| **Graphics & Export** | `jspdf` & `html2canvas` | Mới nhất | Kết xuất trang canvas chất lượng cao và đóng gói thành file PDF vector chuẩn mm. |
| **File Archiving** | `jszip` | 3.10.x | Đóng gói / giải nén thư mục dự án khi người dùng tải về hoặc mở file trên nền tảng Web. |
| **Icons & Typography** | Font Awesome 6 & Google Fonts | 6.5.x | Biểu tượng phong phú và 8 bộ font tiếng Việt được nhúng tối ưu. |

---

## 2. Hướng dẫn Thiết lập & Chạy Môi Trường Dev

### 2.1. Yêu cầu hệ thống
- **Node.js:** v18.0.0 trở lên (khuyến nghị v20+ hoặc v25).
- **Rust Toolchain:** `rustc` và `cargo` (phiên bản 1.70+).
- **C++ Build Tools:** Microsoft Visual C++ Build Tools (trên Windows).

### 2.2. Cài đặt Dependencies
```bash
npm install
```

### 2.3. Khởi chạy Chế độ Phát triển Web (Vite Dev Server)
```bash
npm run dev
```
Mở trình duyệt tại `http://localhost:5173`.

### 2.4. Khởi chạy Chế độ Desktop với Tauri
```bash
npx tauri dev
```

### 2.5. Biên dịch Bản phát hành Desktop Production (Release EXE)
```bash
npx tauri build
```
File thực thi nằm tại: `src-tauri/target/release/EXP MyCV Studio.exe` và bản cài đặt Setup trong thư mục `src-tauri/target/release/bundle/nsis/`.

---

## 3. Kiến Trúc Mở Rộng: Thêm Khối & Kiểu Hiển Thị Mới

### 3.1. Thêm một Khối nội dung mới (Block Type)
Để thêm một loại khối mới vào hệ thống (ví dụ: `certifications` hoặc `publications`):
1. **Khai báo Type:**
   - Trong `src/types/canvas.ts`, bổ sung vào union `BlockType`.
   - Trong `src/types/cv.ts`, định nghĩa cấu trúc dữ liệu item tương ứng và thêm mảng dữ liệu vào interface `CVContent`.
2. **Định nghĩa Factory mặc định:**
   - Mở `src/systems/elements/ElementFactory.ts`, bổ sung `case` trong `getDefaultTitle()`, `getDefaultIcon()`, và `getDefaultDisplayMode()`.
3. **Thêm nút chèn vào Sidebar trái:**
   - Mở `src/ui/LeftSidebar.ts`, thêm thẻ `<button class="btn-insert-block" data-type="...">` vào grid chèn khối.
4. **Viết hàm render trên Canvas:**
   - Trong `src/systems/elements/ElementRenderer.ts`:
     - Thêm `case` trong `renderBlock()` chuyển tiếp đến hàm render chuyên biệt (ví dụ: `renderPublications()`).
     - Hỗ trợ các thuộc tính `contenteditable="true"` cùng `data-field="..."` để người dùng sửa chữ trực tiếp.
     - Đính kèm nút xóa item với `data-type` và `data-index`.
5. **Cung cấp giao diện quản lý trên Inspector phải:**
   - Trong `src/ui/RightInspector.ts`:
     - Định nghĩa các kiểu hiển thị trong `getDisplayModesForBlockType()`.
     - Thêm hàm `renderPublicationsManager()` hiển thị danh sách item, nút thêm mới, ô nhập liệu.
     - Đăng ký listeners trong `setupBlockListeners()`.

### 3.2. Thêm một Kiểu hiển thị mới cho Khối (Section Display Mode)
Ví dụ: Thêm kiểu hiển thị `two-column` cho khối kỹ năng hoặc kinh nghiệm:
1. Thêm mode name vào union `SectionDisplayMode` trong `src/types/canvas.ts`.
2. Khai báo option trong `getDisplayModesForBlockType()` trong `src/ui/RightInspector.ts`.
3. Trong `ElementRenderer.ts`, tại hàm render của khối đó (ví dụ: `renderSkills` hoặc `renderExperience`), thêm nhánh `switch (mode)` để sinh mã HTML tương ứng.
4. Thêm quy tắc CSS tương ứng vào `src/styles/main.css`.

---

## 4. Luồng Dữ Liệu & Event-Driven Architecture

Hệ thống hoạt động dựa trên cơ chế phản ứng sự kiện qua `EventBus`:

```mermaid
flowchart LR
    UI[Thao tác UI / Gõ chữ / Đổi kiểu] --> State[StateManager]
    State --> EventBus[EventBus Pub/Sub]
    EventBus --> Canvas[CanvasView.renderPages]
    EventBus --> Inspector[RightInspector.render]
    EventBus --> History[HistoryManager Command Pattern]
    State --> Storage[Local Storage & Project File System]
```

### Các sự kiện quan trọng:
- `state:project-updated`: Phát ra khi cấu trúc khối, thứ tự, kích thước hoặc kiểu hiển thị thay đổi.
- `state:content-updated`: Phát ra khi nội dung chữ, học vấn, kinh nghiệm thay đổi.
- `selection:changed`: Phát ra khi người dùng nhấp chọn hoặc bỏ chọn một khối.
- `theme:changed`: Phát ra khi bảng màu hoặc font chữ được cập nhật.
- `layout:mode-changed`: Chuyển đổi giữa chế độ Cột (Flow) và Tự do (Freeform).
