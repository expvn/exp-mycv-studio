# EXP MyCV Studio v1.9.2 - Professional CV Creator (Desktop & Web)

**EXP MyCV Studio** (Tagline: *Professional CV Creator*) là một ứng dụng máy tính (Desktop App) chuyên nghiệp được xây dựng dựa trên **Tauri 2** và kiến trúc **Hệ thống của các Hệ thống (System of Systems)**. Ứng dụng cung cấp bộ công cụ toàn diện lấy cảm hứng từ các phần mềm thiết kế và soạn thảo hàng đầu như **Microsoft Word, Figma, Adobe Photoshop và Adobe Illustrator**, giúp người dùng dễ dàng tạo, tùy biến, xuất bản và lưu trữ các mẫu CV đẹp mắt, chuẩn mực và sắc nét.

---

## 🌟 Điểm mới trong Phiên bản 1.9.2

- Đồng bộ đầy đủ `Identity Name` (`EXPVN.EXPMyCVStudio`) và `Publisher` (`CN=768FB28F-99C4-4780-B577-DAE2E4DBADD7`) cho gói MSIX Microsoft Store.

---

## 🌟 Điểm mới trong Phiên bản 1.9.1

- Cập nhật `PublisherDisplayName` (`EXPVN`) trong `AppxManifest.xml` để tương thích xác thực Microsoft Partner Center cho bản MSIX.

---

## 🌟 Điểm mới trong Phiên bản 1.9 (Font Đa Ngôn Ngữ, Font Hệ Thống & Đóng Gói MSIX)

1. **Bộ Font Đa Ngôn Ngữ & Tự Động Chuyển Font Theo Ngôn Ngữ (`FontSystem`):**
   - Bổ sung nhóm font **Noto Sans/Serif SC, JP, KR**, **Plus Jakarta Sans**, **Roboto** kèm fallback font Windows bản địa (`Microsoft YaHei`, `Yu Gothic`, `Malgun Gothic`).
   - Tự động chuyển font giao diện và font CV hiện hành tương ứng khi đổi sang Tiếng Trung / Nhật / Hàn hoặc quay về nhóm Latin.
2. **Chọn Font Hệ Thống Trên Máy Tính (`get_system_fonts`):**
   - Backend Rust quét toàn bộ font cài đặt trên Windows qua Win32 GDI `EnumFontFamiliesExW`, tích hợp bộ chọn tìm kiếm nhanh trong mọi menu chọn font.
3. **Hỗ Trợ Đóng Gói MSIX (`scripts/build-msix.ps1`):**
   - Xuất bản gói `.msix` chuẩn Windows Desktop Bridge kèm cơ chế chuyển vùng lưu `CV_Projects/` sang `%LOCALAPPDATA%\EXP MyCV Studio` khi thư mục cài đặt chỉ đọc.

---

## 🌟 Điểm mới trong Phiên bản 1.8 (Hệ thống Đa Ngôn Ngữ - 8 Ngôn Ngữ, Mặc Định Tiếng Anh)

1. **Phân hệ Đa Ngôn Ngữ Kiến Trúc SoS (`I18nManager`):**
   - Khởi chạy mặc định bằng **Tiếng Anh (English)** chuẩn quốc tế, đi kèm bộ từ điển dịch đầy đủ cho **8 ngôn ngữ phổ biến**: English, Tiếng Việt, 中文 (简体), 日本語, 한국어, Français, Deutsch và Español.
   - Cho phép chuyển đổi tức thì ngay trên thanh Topbar với cập nhật Reactive qua `EventBus` (`i18n:language-changed`), tự động làm mới toàn bộ nhãn nút, tooltip, preset, 16 mẫu CV và tiêu đề khối mặc định chưa chỉnh sửa.

---

## 🌟 Điểm mới trong Phiên bản 1.7.1 (Chuẩn hóa Hình học Kích thước Cột Khi In & Xuất PDF)

1. **Khắc phục Triệt để Lỗi Cột Phải Bị Co Nhỏ Khi In CV & Xuất PDF:**
   - **Nguyên nhân gốc rễ được giải quyết dứt điểm:** Trước đây, thanh điều chỉnh tỷ lệ 2 cột (`.cv-col-resizer`) được đặt như một track tĩnh 12px trong CSS Grid (`grid-template-columns: 62% 12px 38%`). Khi thực hiện In ấn hoặc Xuất file PDF, quy tắc ẩn các công cụ chỉnh sửa (`display: none !important`) đã loại bỏ thanh resizer khỏi luồng bố cục Grid, khiến cột bên phải tự động dịch chuyển vào vị trí của track 12px. Hậu quả là toàn bộ nội dung cột phải bị co rúm thành một hàng dọc chữ đơn hẹp 12px.
   - **Tái cấu trúc CSS Grid 2-Track Tối ưu:** Chuyển đổi `.cv-content-grid` thành hệ thống Grid 2 cột thuần túy:
     `grid-template-columns: var(--grid-left-width, 62%) calc(100% - var(--grid-left-width, 62%))`.
   - **Tách biệt Thanh Chia Cột (Absolute Out-of-Flow Positioning):** Chuyển `.cv-col-resizer` thành phần tử định vị tuyệt đối (`position: absolute; left: var(--grid-left-width, 62%); transform: translateX(-50%)`). Thanh điều chỉnh hoàn toàn không can thiệp hay làm xáo trộn các ô lưới của Grid.
   - **Bất khả xâm phạm khi In & Xuất:** Khi In CV hoặc Xuất PDF, thanh resizer bị ẩn đi mà không làm thay đổi bất kỳ tỷ lệ nào của 2 cột. Cột trái và Cột phải luôn duy trì chính xác 100% tỷ lệ phần trăm người dùng đã thiết lập trên màn hình.

2. **Cơ chế Tiền chuẩn hóa Bản sao Tài liệu (Export Document Normalization Engine):**
   - Bổ sung hàm tiền xử lý `prepareClonedDocForExport` trong `ExportEngine`:
     - Tự động cưỡng chế hình học 2 cột chuẩn xác (`gridColumn: 1/2` và `gridColumn: 2/3`, `minWidth: 0`) cho toàn bộ các trang CV trong bản sao rendering.
     - Ẩn hoàn toàn các thành phần hỗ trợ chỉnh sửa (thanh kéo, nút xóa, huy hiệu số trang, vạch thước kẻ).
     - Kết hợp thuật toán bảo toàn ảnh chân dung siêu nét (Retina 3x Canvas Pre-renderer) chống méo ảnh avatar.

---

## 🌟 Điểm mới trong Phiên bản 1.7 (Interactive Column Resizer, Clean A4 Print & Undistorted Avatar Export)

1. **Kéo thả Tùy chỉnh Vị trí Đường chia Bố cục 2 Cột (Interactive Column Splitter):**
   - **Thanh phân cách kéo thả trực quan:** Bổ sung thanh chia cột tương tác nằm giữa Cột Trái và Cột Phải trên Canvas với đường kẻ viền thanh lịch, tay cầm cầm nắm kéo thả (`col-resizer-handle`) và nhãn hiển thị tỷ lệ phần trăm trực tiếp (ví dụ: `62% | 38%`).
   - **Kéo mượt mà 60 FPS:** Khắc phục triệt để lỗi giật lag và mất tương tác khi kéo; thanh phân cách cập nhật độ rộng cột trực tiếp trên DOM mà không phá hủy hay dựng lại trang, chỉ lưu lại trạng thái khi người dùng nhả chuột.
   - **Thanh trượt điều khiển trong Inspector:** Tích hợp thanh trượt điều chỉnh tỷ lệ 2 cột trong mục Thuộc tính CV ở Bảng điều khiển bên phải, đồng bộ hai chiều thời gian thực với thao tác kéo trên trang CV.

2. **In CV Chuẩn Mực Tuyệt Đối (Clean Print Engine - Loại bỏ Hoàn toàn Chú thích & Số trang):**
   - **Ẩn sạch sẽ thông tin thừa khi in:** Triệt tiêu hoàn toàn dòng chữ `"Trang 1/1 (A4...)"`, huy hiệu trang, nút xóa mục, thanh phân cách cột, tay cầm kéo thả khối và toàn bộ thanh công cụ giao diện khi người dùng bấm **In CV**.
   - **Chuẩn hóa khổ in A4:** Bản in ra máy in hoặc lưu dưới dạng PDF qua trình duyệt chỉ chứa duy nhất nội dung trang CV thuần túy với viền trang sắc nét, ngắt trang chuẩn xác tuyệt đối.

3. **Khắc phục Triệt để Lỗi Bóp méo Ảnh Avatar khi Xuất PDF (Undistorted High-Fidelity Avatar Export):**
   - **Giải quyết triệt để lỗi méo ảnh:** Khắc phục lỗi ảnh chân dung bị kéo dãn, bẹp ngang hoặc méo mó khi xuất file PDF do thư viện render không hỗ trợ thuộc tính CSS `object-fit: cover`.
   - **Công nghệ tiền xử lý Canvas 3x Retina:** Tự động tính toán tỷ lệ cắt ảnh gốc theo đúng tọa độ tâm ảnh (`avatarPosX`, `avatarPosY`), cắt hình dạng chính xác (hình tròn, bo góc 16px, hình lục giác, hình thoi) và vẽ viền nổi bật trực tiếp lên canvas siêu nét trước khi xuất file. Đảm bảo ảnh đại diện trong file PDF xuất ra giống hệt 100% so với thiết kế trên màn hình.
   - **Hỗ trợ đầy đủ kiểu dáng Bo góc tròn (`shape-rounded`):** Bổ sung định dạng bo góc thanh lịch 16px cho avatar.

---

## 🌟 Điểm mới trong Phiên bản 1.6 (Bullet Standardization, H1-H6 Scaling & 16 Industry Templates)

1. **Chuẩn hóa Toàn diện Căn lề Bullet & Timeline (Pixel-Perfect Bullet & Dot Alignment):**
   - **Khắc phục triệt để lỗi bullet bị lệch ra ngoài:** Sửa lỗi đường line trục thời gian và chấm tròn (`.timeline-item::before`) trong các chế độ Timeline của Kinh nghiệm làm việc, Học vấn, Dự án, Hoạt động tình nguyện bị tràn ra ngoài lề trang hoặc đè lên viền phân cách. Thiết lập đệm lề và căn giữa chính xác 100% trên trục đường kẻ 2px.
   - **Đồng bộ hóa tuyệt đối tất cả các danh sách gạch đầu dòng:** Toàn bộ bullet trong CV (Kinh nghiệm, Học vấn, Văn bản tự do Markdown, Dự án, Danh sách kỹ năng) đều được chuẩn hóa thụt lề chính xác 14px (`padding-left: 14px`), bullet point tọa độ `left: 0`, đảm bảo văn bản gióng hàng dọc thẳng tắp từ trên xuống dưới trên toàn bộ trang in.

2. **Nâng cấp Toàn diện Khối Văn bản Tự do (Custom Text Header, Icon Selector & H1-H6 Scaling):**
   - **Bổ sung thanh tiêu đề và biểu tượng khối chuẩn mực:** Khối Văn bản tự do nay có đầy đủ thanh tiêu đề khối (Section Title) và icon đại diện có thể chỉnh sửa trực tiếp trên Canvas hoặc qua Inspector bên phải.
   - **Bộ chọn biểu tượng khối (Block Icon Selector):** Tích hợp danh mục biểu tượng FontAwesome đa dạng trên bảng thuộc tính bên phải, kèm khung xem trước trực quan.
   - **Hệ thống phân cấp tiêu đề H1 đến H6 chuẩn mực:** Thu nhỏ kích thước tiêu đề chính và tiêu đề phụ để cân đối hài hòa trên khổ A4; hỗ trợ đầy đủ 6 cấp độ từ `# H1` đến `###### H6` với nút bấm thao tác nhanh 1-click và bảng hướng dẫn cú pháp Markdown.

3. **Thanh lọc Tuyệt đối Dữ liệu Cá nhân & Dữ liệu Mẫu Mới:**
   - Xóa bỏ toàn bộ nội dung mẫu cá nhân cũ trong mã nguồn.
   - Thay thế bằng các hồ sơ mẫu chuyên nghiệp chuẩn quốc tế (Senior Software Architect, AI Scientist, Game Developer, v.v.) do hệ thống tự sinh ra.

4. **Bộ sưu tập 16 Mẫu CV Khởi tạo Chuyên biệt theo Ngành nghề:**
   - Mở rộng thư viện lên **16 mẫu CV hoàn chỉnh** bao phủ các ngành nghề hot nhất:
     1. Kỹ sư Phần mềm & Kiến trúc Cloud (Senior Fullstack / Cloud Architect)
     2. Lập trình viên & Phát triển Game (Unity 2D/3D & C# Scripting)
     3. Kỹ sư Trí tuệ Nhân tạo & Khoa học Dữ liệu (AI Research & ML Engineer)
     4. Thiết kế Sản phẩm Số & Trải nghiệm Người dùng (Product & UI/UX Designer)
     5. Chuyên viên Marketing Kỹ thuật số & Tăng trưởng (Growth Marketing Lead)
     6. Tài chính Doanh nghiệp & Ngân hàng Đầu tư (Corporate Finance / CFA)
     7. Kỹ sư Cơ điện tử & Tự động hóa Robot (Mechatronics & Robotics)
     8. Quản trị Nhân sự & Thu hút Nhân tài (HR Business Partner / SHRM)
     9. Quản trị Chuỗi cung ứng & Logistics Quốc tế (Supply Chain & Logistics)
     10. Quản lý Dự án & Tư vấn Chiến lược (Senior Project Manager / PMP)
     11. Dược phẩm Lâm sàng & Đảm bảo Chất lượng QA/QC (Clinical Pharmacy)
     12. Biên tập viên & Sáng tạo Truyền thông Đa phương tiện (Content Producer)
     13. Kiến trúc sư & Thiết kế Nội thất Bền vững (Architecture & BIM)
     14. Luật sư Doanh nghiệp & Tư vấn Pháp chế (Corporate Legal Counsel)
     15. Sinh viên Mới Tốt nghiệp & Quản trị viên Tập sự (Fresher / MT)
     16. Tạo CV Trống Tự do (Blank Canvas)
   - Bộ lọc ngành nghề động đa danh mục trên hộp thoại Tạo CV Mới.

---

## 🌟 Điểm mới trong Phiên bản 1.5 (Markdown Engine & Multi-Component Expansion)

1. **Nâng cấp Toàn diện Khối Văn bản Tự do (Markdown Engine & Typography Alignment):**
   - **Căn lề Bullet chuẩn xác 100% (Pixel-Perfect Bullet Alignment):** Khi người dùng gõ hoặc dán nội dung từ Word, Google Docs hay Markdown vào khối văn bản tự do, các dấu bullet (`•`) được triệt tiêu hoàn toàn độ thụt lề 40px mặc định của trình duyệt (`padding-inline-start`), tự động căn lề thẳng tắp chuẩn xác tuyệt đối với bullet của các khối Kinh nghiệm, Học vấn và Thành tựu trong CV.
   - **Tích hợp Bộ phân tích cú pháp Markdown chuẩn (Zero-Dependency Markdown Parser):**
     - `# Tiêu đề chính`: Tự động áp dụng Font tiêu đề & Màu tiêu đề chính (`--color-heading`, `--primary-accent`).
     - `### Tiêu đề phụ`: Tự động áp dụng Font tiêu đề & Màu tiêu đề phụ (`--color-subheading`).
     - `**Chữ in đậm**`: Tự động áp dụng Màu chữ in đậm (`--color-bold`, `--text-dark`).
     - `*Chữ in nghiêng*`: Hiển thị kiểu chữ nghiêng thanh lịch.
     - `- Gạch đầu dòng`: Tự động tạo danh sách bullet thẳng hàng chuẩn mực.
     - `1. Danh sách số`: Đánh số thứ tự tuần tự chuẩn xác.
     - `- [ ] / - [x] Hộp kiểm`: Tạo danh sách việc cần làm có thể bấm tương tác trực tiếp.
     - `> Trích dẫn`: Khung trích dẫn thanh lịch có dải viền màu điểm nhấn chủ đạo.
   - **Thanh công cụ Soạn thảo Nhanh Markdown (Markdown Action Toolbar):** Cung cấp các nút bấm 1-click trực quan trên panel phải (`# H1`, `### H2`, `Bold`, `Italic`, `Bullet`, `Số`, `Check`, `Quote`, `Mẫu CV`) giúp chèn nhanh cú pháp và render xem trước tức thì trên trang CV.
   - **Bảng Tra cứu & Hướng dẫn Màu sắc CV (Markdown & CV Color Cheatsheet):** Hiển thị rõ ràng bảng quy tắc liên kết giữa các cú pháp Markdown và hệ thống màu sắc CV, giúp người dùng nắm bắt và sử dụng dễ dàng.

2. **Bổ sung 6 Khối Nội dung Chuyên sâu Đa dạng Mới:**
   - **Danh sách (Simple List - `list`):** Liệt kê các mục tiêu, kỹ năng mềm, phẩm chất cá nhân với 4 chế độ hiển thị: Gạch đầu dòng tiêu chuẩn, Danh sách tinh gọn, Lưới 2 cột, và Thẻ huy hiệu (Badges).
   - **Danh sách Checkbox việc cần làm (Checklist - `checklist`):** Danh sách nhiệm vụ hoàn thành hoặc checklist kỹ năng với hộp kiểm tương tác trực tiếp trên canvas và thẻ mức độ ưu tiên (`High`, `Medium`, `Low`).
   - **Danh sách Số thứ tự / Quy trình (Numbered List - `numbered-list`):** Liệt kê các bước triển khai dự án hoặc giai đoạn công việc theo thứ tự tuần tự (1, 2, 3...) với huy hiệu số tròn đẹp mắt.
   - **Sơ đồ Cấu trúc Tổ chức / Phân cấp (Hierarchy - `hierarchy`):** Thể hiện vị trí lãnh đạo, quản lý và nhân viên theo cấp bậc (Level 1, 2, 3) với sơ đồ hình cây, khối xếp tầng hoặc thẻ phòng ban.
   - **Bảng Dữ liệu (Grid Table - `table`):** Hiển thị bảng số liệu, ma trận kỹ năng, danh mục công nghệ hoặc so sánh dữ liệu với các chế độ: Bảng sọc dòng xen kẽ (Zebra), Lưới viền đầy đủ, và Tối giản.
   - **Trích dẫn & Lời chứng thực (Quotes / Testimonials - `quote`):** Trích dẫn phương châm làm việc hoặc lời đánh giá từ cấp trên, khách hàng, giảng viên kèm tên, chức danh và tổ chức.

3. **Nâng cấp Hệ thống Palette & Bộ quản lý Khối:**
   - Palette bên trái bổ sung đầy đủ các nút bấm chèn cho toàn bộ 6 khối mới.
   - Inspector bên phải hỗ trợ form thêm/sửa/xóa tương tác linh hoạt cho từng dòng dữ liệu của từng khối mới.
   - Hỗ trợ xóa nhanh trực tiếp trên Canvas khi di chuột qua từng mục (`.canvas-item-del-btn`).

---

## 🌟 Điểm mới trong Phiên bản 1.4 (Color Management & Content Persistence)

1. **Khắc phục triệt để lỗi màu sắc & sao chép (Color Picker & Copy Color):**
   - **Nút Sao chép mã màu (Copy Color):** Tất cả các ô thiết lập màu đều được tích hợp nút bấm 1-click để sao chép mã màu HEX trực tiếp vào bộ nhớ tạm (`clipboard`), kèm hiệu ứng biểu tượng tích xanh và thông báo nổi tức thì.
   - **Nhập mã màu HEX tự do & mượt mà:** Khắc phục triệt để lỗi "nhập 1 số liền đóng bảng màu". Người dùng có thể thoải mái gõ, chỉnh sửa hoặc dán mã HEX mà không bị gián đoạn hay mất focus.
   - **Bảo toàn tuyệt đối nội dung văn bản tự do:** Khi người dùng thay đổi font chữ, cỡ chữ, đổi màu sắc hay bấm nút **Reset** màu, toàn bộ nội dung trong khối "Văn bản tự do" (Text Block) và tiêu đề khối đều được bảo toàn nguyên vẹn trong `block.customContent`, không bao giờ bị xóa sạch như trước.
   - **Đồng bộ gõ phím trực tiếp (Live Keystroke Sync):** Mọi thao tác gõ chữ trên trang CV và trên Bảng thuộc tính được lưu trữ ngay lập tức, ngăn ngừa hoàn toàn tình trạng mất dữ liệu trước khi bấm ra ngoài (`blur`).

2. **Hệ thống Thiết lập Màu sắc Chi tiết Toàn diện (Granular Color Management) trong Thuộc tính CV:**
   - **Màu tiêu đề chính (Headings Color):** Điều khiển màu họ tên ứng viên, tiêu đề các đề mục lớn.
   - **Màu tiêu đề phụ (Subheadings Color):** Điều khiển màu chức danh, tên công ty, trường học, tên dự án, tổ chức.
   - **Màu chữ in đậm (Bold Text Color):** Tùy chỉnh màu nổi bật cho các từ khóa in đậm (`<strong>`, `<b>`), tên kỹ năng, mốc thời gian.
   - **Màu chữ thường (Body Text Color):** Điều khiển màu các đoạn mô tả công việc, tóm tắt bản thân, gạch đầu dòng.
   - **Màu chữ phụ / Nhạt (Light/Meta Text Color):** Điều khiển màu sắc ngày tháng, địa điểm, chú thích nhỏ.
   - **Màu điểm nhấn chính (Primary Accent Color):** Điều khiển màu sắc biểu tượng, đường kẻ viền, huy hiệu.
   - **Màu nền trang CV (Paper/Canvas Background Color):** Thiết lập màu nền trang giấy khi in ấn hoặc xuất PDF (trắng tinh khiết, vàng kem ngà, xám nhạt...).
   - **Tùy chỉnh màu sắc riêng cho từng khối:** Cho phép ghi đè Màu tiêu đề khối, Màu chữ khối và Màu nền khối độc lập, kèm nút **Reset** về màu mặc định của tài liệu.

3. **Bộ sưu tập 24 Bảng phối màu Preset (Designer Curated Palettes):**
   - Cung cấp **24 bộ phối màu hài hòa chuẩn mực** đã được chuyên gia thiết kế sẵn, bao gồm:
     - `Rose Gold` (Hồng tro quý phái)
     - `Classic Navy` (Xanh hải quân doanh nhân)
     - `Emerald Prestige` (Lục bảo hoàng gia)
     - `Royal Burgundy` (Đỏ mận rượu vang hoàng gia)
     - `Nordic Pine` (Xanh thông Bắc Âu)
     - `Charcoal Minimal` (Xám than chì công nghệ)
     - `Royal Sapphire` (Lam ngọc bích rực rỡ)
     - `Warm Terracotta` (Đất nung Địa Trung Hải)
     - `Mocha Espresso` (Nâu cà phê mocha cổ điển)
     - `Modern Coral` (Cam san hô tươi trẻ sáng tạo)
     - `Deep Indigo` (Chàm sâu thẳm công nghệ & trí tuệ)
     - `Matcha Botanical` (Trà xanh thảo mộc y dược)
     - `Deep Amethyst` (Thạch anh tím quyền lực)
     - `Ocean Breeze` (Gió biển thanh mát)
     - `Pharma Medical` (Chuẩn mực ngành Y - Dược học)
     - `Sakura Blossom` (Hồng hoa anh đào ngọt ngào)
     - `Slate Precision` (Phiến đá xám ghi kỹ thuật)
     - `Cyber Teal` (Công nghệ số tương lai)
     - `Vintage Parchment` (Trang giấy cổ điển văn học & pháp lý)
     - `Graphite & Gold` (Than chì điểm kim giám đốc)
     - `Crimson Ruby` (Hồng ngọc huyết sắc truyền thông)
     - `Warm Desert Sand` (Cát vàng hoang mạc trầm ổn)
     - `Deep Cobalt` (Lam đậm Cobalt ngân hàng tài chính)
     - `Pure Monochrome` (Đen trắng tối giản tuyệt đối, in laser sắc nét)
   - Người dùng chỉ cần nhấp 1 lần vào thẻ preset để đổi toàn bộ phong cách màu sắc của CV trong 1 giây.

4. **Trình soạn thảo văn bản tự do trong Bảng thuộc tính:**
   - Tích hợp thêm khung soạn thảo Textarea riêng cho khối "Văn bản tự do" tại Panel bên phải, có bộ đếm ký tự và đồng bộ 2 chiều tức thì với trang Canvas.

---

## 🌟 Tính năng nổi bật từ Phiên bản 1.3

- **Đổi tên thương hiệu chính thức:**
  - Tên ứng dụng: **EXP MyCV Studio**
  - Khẩu hiệu / Tagline: **Professional CV Creator**
  - Phiên bản: **v1.3 (Production Release)**
- **Khởi động mặc định ở chế độ phóng to toàn màn hình (Window Maximized by Default):**
  - Ứng dụng tự động phóng to tối đa màn hình ngay khi khởi động, mang lại trải nghiệm không gian làm việc rộng rãi, chuyên nghiệp nhất.
- **Khắc phục triệt để và kích hoạt đổi kiểu hiển thị cho toàn bộ các khối (Multi-Display Engine for All Blocks):**
  - Bảng thuộc tính bên phải (*Right Inspector*) tự động hiển thị danh sách kiểu bố cục chuyên biệt theo từng loại khối đang chọn.
  - Khung Canvas lập tức áp dụng và biến đổi hình dáng tức thì ngay khi người dùng chọn kiểu hiển thị mới.
- **Bổ sung hơn 40 kiểu hiển thị sáng tạo & chuyên nghiệp cho từng khối:**
  - **Khối Kỹ năng chuyên môn (Skills):**
    - *Danh sách mô tả chi tiết (Detailed List with Bullets & Descriptions)*: Hiển thị dạng gạch đầu dòng với tên kỹ năng in đậm + dấu hai chấm + đoạn mô tả chi tiết kiến thức chuyên môn, công nghệ hoặc thành tựu (theo đúng yêu cầu của người dùng).
    - *Thanh tiến trình (Progress Bars)*: Thanh trượt dải màu gradient cùng viên thuốc pill badge.
    - *Thẻ từ khóa huy hiệu (Tags / Badges)*: Các thẻ bo góc tinh tế.
    - *Dạng thẻ lưới (Grid Cards)*: Các ô thẻ hộp có thanh tiến trình mini.
    - *Lưới 2 cột thanh tiến trình (Two-Column Bars)*: Tối ưu không gian cho danh sách nhiều kỹ năng.
    - *Đánh giá số sao (Stars ★★★★★)*: Thang điểm 5 sao trực quan.
    - *Chấm tròn cấp độ (Dots ●●●●○)*: Thang điểm 5 chấm tròn sang trọng.
    - *Danh sách kiểm tra (Checklist)*: Biểu tượng dấu tích xanh chuẩn mực.
    - *Cặp Khóa - Giá trị chuẩn ATS (Key-Value)*: Tối ưu cho hệ thống quét CV tự động.
    - *Bậc cấp độ lộ trình (Milestones Timeline)*: Thang 4 mức Cơ bản -> Khá -> Thành thạo -> Chuyên gia.
  - **Khối Kinh nghiệm & Học vấn (Experience & Education):**
    - *Dòng thời gian dọc (Vertical Timeline)*
    - *Dạng thẻ hộp viền (Modern Cards)*
    - *Danh sách tinh gọn tiết kiệm diện tích (Compact List)*
    - *Bố cục 2 cột (Two-Column: Cột trái chứa Ngày/Trường, Cột phải chứa Vị trí/Bằng cấp & Thành tựu)*
    - *Tối giản không viền (Minimal)*
  - **Khối Thông tin liên hệ (Contact):**
    - *Danh sách dọc (Standard List)*
    - *Lưới 2 cột (2-Column Grid)*
    - *Lưới 3 cột ngang (3-Column Grid)*
    - *Hàng thẻ huy hiệu bo tròn (Inline Badges)*
    - *Tối giản (Minimal)*
  - **Khối Dự án (Projects):**
    - *Dạng thẻ dự án (Project Cards with Chips)*
    - *Danh sách chi tiết (Detailed List)*
    - *Lưới 2 cột dự án (Two-Column Cards)*
    - *Dòng thời gian dự án (Timeline)*
  - **Khối Chứng chỉ (Certifications):**
    - *Danh sách tiêu chuẩn (List)*
    - *Dạng thẻ chứng chỉ (Badge Cards)*
    - *Lưới 2 cột (2-Column Grid)*
    - *Dòng thời gian (Timeline)*
  - **Khối Ngoại ngữ (Languages):**
    - *Khóa - Giá trị chuẩn ATS (Key-Value)*
    - *Thanh tiến trình phần trăm (Progress Bars)*
    - *Chấm tròn cấp độ (5-Dots)*
    - *Thẻ huy hiệu (Tag Badges)*
  - **Khối Thành tích & Khen thưởng (Awards):**
    - *Danh sách biểu tượng (Standard List)*
    - *Dạng thẻ vinh danh (Award Cards)*
    - *Lưới 2 cột (2-Column Grid)*
    - *Dòng thời gian (Timeline)*
  - **Khối Tiêu đề thông tin cá nhân (Header):**
    - *Cổ điển (Classic Left: Thông tin chữ bên trái, Avatar bên phải)*
    - *Căn giữa đối xứng (Centered: Avatar trên, tên và chức danh căn giữa sang trọng)*
    - *Dải màu biểu ngữ (Modern Banner: Nền gradient cao cấp cùng chữ trắng nổi bật)*
    - *Chuẩn ATS không ảnh (No Avatar ATS Header: Tối ưu cho hồ sơ nộp tập đoàn quốc tế)*
    - *Thanh ngang tinh gọn (Compact Inline: Thanh thông tin tiết kiệm tối đa chiều cao)*
- **Bổ sung 5 loại khối nội dung mới đa dạng:**
  1. *Mục tiêu / Tóm tắt nghề nghiệp (Summary / Career Objective)*
  2. *Công trình nghiên cứu & Xuất bản (Publications)*
  3. *Người tham chiếu (References)*
  4. *Sở thích & Đam mê (Interests)*
  5. *Hoạt động tình nguyện & Xã hội (Volunteering)*
- **Nâng cấp thanh công cụ và bảng điều khiển:**
  - Bổ sung ô nhập mô tả chi tiết cho từng kỹ năng trong bảng thuộc tính bên phải.
  - Đồng bộ chỉnh sửa nội dung văn bản trực tiếp (*inline editing*) mượt mà trên Canvas cho toàn bộ các khối mới.

---

## 🌟 Tính năng Cốt lõi của EXP MyCV Studio

### 1. Bố cục linh hoạt & Đa dạng (Layout Engine)
- **Hỗ trợ 2 chế độ thiết kế:**
  - **Bố cục Cột Thông minh (Flow Layout):** Xếp khối tự động với 8 mẫu bố cục thịnh hành (Cột phải, Cột trái, Chia đôi 50/50, Một cột tinh gọn, Dạng thẻ hiện đại, Banner màu, Tối giản, Khung viền cổ điển). Hỗ trợ kéo thả đổi vị trí các khối.
  - **Bố cục Tự do (Freeform Canvas / Artboard Studio):** Kéo thả khối đến tọa độ bất kỳ (X, Y), tùy chỉnh kích thước, xếp lớp (Z-index), căn lề và khóa vị trí như trong Figma/Illustrator.
- **Thanh trượt chia cột động (Interactive Column Resizer):** Kéo thả vạch chia giữa 2 cột để thay đổi tỷ lệ hiển thị theo ý muốn trong thời gian thực.
- **Thu gọn & Kéo giãn bảng điều khiển:** Cả Panel trái và Panel phải đều hỗ trợ thu gọn/mở nhanh bằng nút bấm và kéo rê viền chuột để mở rộng độ rộng từ 240px đến 700px.

### 2. Thư viện Mẫu CV & Khởi tạo CV Mới (Templates Hub)
- Nút **"Tạo CV"** nổi bật trên thanh điều hướng hỗ trợ 2 phương thức:
  1. **Khởi tạo từ 7 Mẫu CV ngành nghề chuẩn mực:**
     - Công nghệ thông tin / Tech Lead
     - Dược phẩm & Kiểm soát chất lượng (QC/QA GMP-WHO)
     - Marketing & Quản trị thương hiệu
     - Tài chính - Ngân hàng (CFA)
     - Thiết kế UI/UX & Product Design
     - Sinh viên mới tốt nghiệp / Fresher
     - CV Trống (Blank Canvas)
  2. **Trình tạo CV Trống tùy biến:** Cho phép đặt tên, khổ trang, phong cách bố cục và màu sắc trước khi vào thiết kế.

### 3. Typography & Kiểu chữ Kép (Dual Font Engine)
- Cấu hình font chữ riêng biệt cho **Tiêu đề (Headings)** và **Nội dung (Body text)** với 8 font tiếng Việt hoàn hảo (*Be Vietnam Pro, Inter, Montserrat, Outfit, Playfair Display, Cormorant Garamond, Lora, Merriweather*).
- Bộ chọn phạm vi định dạng linh hoạt: **Toàn bộ tài liệu**, **Khối đang chọn**, hoặc **Đoạn văn bản bôi đen**.

### 4. Thiết kế theo Trang / Canvas (Illustrator Artboard Mode)
- **Hỗ trợ đa trang (Multi-page):** Thêm trang mới, xóa trang, đánh số trang tự động.
- **Khổ trang tiêu chuẩn & Tùy biến:** Khổ A4 (210×297mm), Letter (8.5×11"), A5, A3, hoặc Tùy chỉnh (Custom).
- **Công cụ Artboard Resizer:** Kéo thả 8 điểm viền quanh trang CV để co giãn kích thước trực quan với số đo `mm` và `px` cập nhật thời gian thực.

### 5. Xuất file PDF sắc nét & In ấn chuẩn xác
- **Xuất file PDF vector đa trang:** Sử dụng engine đồ họa kết hợp `html2canvas` (scale 2.5x siêu nét) và `jsPDF`, xuất đúng số trang, đúng khổ trang, thứ tự trang và không bị cắt chữ.
- **In ấn trực tiếp (Print Engine):** Tích hợp CSS `@media print` phân trang chuẩn xác (`page-break-after: always`).

### 6. Hệ thống Lưu & Mở Dự Án (Project Persistence)
- Khi bấm **"Lưu dự án" (Save)**:
  - Ứng dụng tự động tạo một thư mục riêng đặt trong `CV_Projects/<Tên_Dự_Án>/` nằm **ngay cạnh file ứng dụng**.
  - Bên trong thư mục bao gồm `project.json`, `content.json`, `assets/` và tài liệu hướng dẫn.
- **Mở lại dự án (Open):** Dễ dàng mở lại bất kỳ dự án nào đã lưu để xem và tiếp tục chỉnh sửa.

---

## 🚀 Khởi chạy và Sử dụng nhanh

### Chạy chế độ Web Dev
```bash
npm install
npm run dev
```
Truy cập `http://localhost:5173`.

### Build ứng dụng Desktop (File EXE với Tauri)
```bash
npx tauri build
```
File thực thi nằm tại: `src-tauri/target/release/EXP MyCV Studio.exe` và bản cài đặt Setup trong thư mục `bundle/nsis/`.

---

## 📁 Cấu trúc Thư mục Tài liệu (Docs/)
- [USER_GUIDE.md](file:///d:/3.%20Project/Other/MYCV/Docs/USER_GUIDE.md): Hướng dẫn sử dụng chi tiết toàn bộ tính năng và kiểu hiển thị cho người dùng cuối.
- [ARCHITECTURE.md](file:///d:/3.%20Project/Other/MYCV/Docs/ARCHITECTURE.md): Kiến trúc Hệ thống của các Hệ thống (System of Systems) và Design Patterns.
- [DEVELOPER_GUIDE.md](file:///d:/3.%20Project/Other/MYCV/Docs/DEVELOPER_GUIDE.md): Hướng dẫn lập trình viên, mở rộng khối và kiểu hiển thị mới.
- [PROJECT_STRUCTURE.md](file:///d:/3.%20Project/Other/MYCV/Docs/PROJECT_STRUCTURE.md): Chi tiết sơ đồ cây thư mục và vai trò từng file mã nguồn.
