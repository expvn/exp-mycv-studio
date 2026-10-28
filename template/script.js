document.addEventListener('DOMContentLoaded', () => {
    // Path to the CV JSON data file
    const jsonUrl = './cv_data.json';

    // Theme Configuration (11 color palettes)
    const themes = [
        { id: 'rose-gold', name: 'Rose Gold', desc: 'Màu hồng tro ấm áp, nữ tính và tinh tế (Mặc định)', primary: '#B07060', light: '#F9EFEF' },
        { id: 'sakura', name: 'Sakura Pink', desc: 'Hồng hoa anh đào ngọt ngào và cực kỳ nữ tính', primary: '#D67A8C', light: '#FDF0F2' },
        { id: 'mint', name: 'Mint & Sage', desc: 'Xanh bạc hà dịu mát, mang đậm tính dược học', primary: '#3E7C64', light: '#EDF6F2' },
        { id: 'navy', name: 'Classic Navy', desc: 'Xanh hải quân truyền thống, nghiêm túc, uy tín', primary: '#2C4A70', light: '#EDF3F9' },
        { id: 'lavender', name: 'Lavender Dream', desc: 'Tím oải hương nhẹ nhàng, thanh lịch', primary: '#7B629B', light: '#F4EFF9' },
        { id: 'emerald', name: 'Emerald & Gold', desc: 'Xanh ngọc & vàng kim sang trọng, quý phái', primary: '#1C5844', light: '#EBF5F1' },
        { id: 'peach', name: 'Peach Apricot', desc: 'Màu vàng đào ấm áp, thân thiện và dịu nhẹ', primary: '#CD6F56', light: '#FDF1ED' },
        { id: 'lilac', name: 'Lilac Blossom', desc: 'Tím tử đinh hương mơ mộng, lãng mạn', primary: '#936BB8', light: '#F7F1FB' },
        { id: 'pharma', name: 'Pharma Blue', desc: 'Xanh dương Dược phẩm tiêu chuẩn, cẩn trọng', primary: '#20639B', light: '#EBF3FA' },
        { id: 'teal', name: 'Teal Ocean', desc: 'Xanh mòng két hiện đại, tri thức, tự tin', primary: '#177C7B', light: '#EBF6F6' },
        { id: 'charcoal', name: 'Charcoal Minimal', desc: 'Xám than đá tối giản, trung tính, hiện đại', primary: '#444444', light: '#F2F2F2' }
    ];

    // Layout Configuration (10 layouts)
    const layouts = [
        { id: 'right-sidebar', name: 'Mặc định (Cột phải)', desc: 'Bố cục 2 cột với cột liên hệ & kỹ năng nằm bên phải' },
        { id: 'left-sidebar', name: 'Cột phụ bên trái', desc: 'Đổi cột liên hệ sang bên trái, cột chính bên phải' },
        { id: 'split-50', name: 'Chia đôi cân bằng', desc: 'Chia đều 2 cột với độ rộng bằng nhau 50/50' },
        { id: 'sidebar-left', name: 'Sidebar Trái toàn phần', desc: 'Tiêu đề và cột phụ liên kết dọc toàn bộ lề bên trái' },
        { id: 'sidebar-right', name: 'Sidebar Phải toàn phần', desc: 'Tiêu đề và cột phụ liên kết dọc toàn bộ lề bên phải' },
        { id: 'single-column', name: 'Một cột tinh gọn', desc: 'Tất cả xếp chồng 1 cột đứng, lề liên hệ chia đôi ở chân' },
        { id: 'cards', name: 'Dạng thẻ hiện đại', desc: 'Đóng khung mỗi phần nội dung trong một khối thẻ nhẹ' },
        { id: 'frame', name: 'Khung viền cổ điển', desc: 'Bao quanh trang CV bằng đường viền đôi thanh lịch' },
        { id: 'banner', name: 'Banner màu nổi bật', desc: 'Phần tên và chức danh ở đầu trang có nền màu nổi bật' },
        { id: 'minimal', name: 'Tối giản phẳng', desc: 'Loại bỏ hoàn toàn timeline và icon tiêu đề cực kỳ tinh gọn' }
    ];

    // Fonts Configuration (8 premium Vietnamese fonts)
    const fonts = [
        { id: "'Be Vietnam Pro', sans-serif", name: 'Be Vietnam Pro (Không chân thanh mảnh)' },
        { id: "'Montserrat', sans-serif", name: 'Montserrat (Không chân hiện đại, cứng cáp)' },
        { id: "'Inter', sans-serif", name: 'Inter (Không chân tối giản)' },
        { id: "'Outfit', sans-serif", name: 'Outfit (Không chân bo tròn mềm mại)' },
        { id: "'Playfair Display', serif", name: 'Playfair Display (Có chân cổ điển, tinh tế)' },
        { id: "'Cormorant Garamond', serif", name: 'Cormorant Garamond (Có chân sang trọng)' },
        { id: "'Lora', serif", name: 'Lora (Có chân trang nhã, dễ đọc)' },
        { id: "'Merriweather', serif", name: 'Merriweather (Có chân dày dặn)' }
    ];

    // Elements to update (Header & Static Fields)
    const cvName = document.getElementById('cv-name');
    const cvTitle = document.getElementById('cv-title');
    const cvSummary = document.getElementById('cv-summary');
    const cvAvatar = document.getElementById('cv-avatar');

    // Dynamic Columns Containers
    const colLeft = document.getElementById('cv-col-left');
    const colRight = document.getElementById('cv-col-right');

    // UI Panel Elements
    const panelThemesGrid = document.getElementById('panel-themes-grid');
    const panelLayoutSelect = document.getElementById('panel-layout-select');
    const panelFontHeading = document.getElementById('panel-font-heading');
    const panelFontBody = document.getElementById('panel-font-body');
    const panelSectionsList = document.getElementById('panel-sections-list');

    // Reset and Export buttons
    const resetLayoutBtn = document.getElementById('reset-layout-btn');
    const exportJsonBtn = document.getElementById('export-json-btn');

    // Section Settings Modal Elements
    const modal = document.getElementById('section-settings-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const saveModalBtn = document.getElementById('save-section-settings');
    const modalSectionId = document.getElementById('setting-section-id');
    const modalSectionTitle = document.getElementById('setting-section-title');
    const modalSectionIcon = document.getElementById('setting-section-icon');
    const modalSectionDisplay = document.getElementById('setting-section-display');
    const modalSectionCol = document.getElementById('setting-section-col');
    const progressCustomizerContainer = document.getElementById('progress-customizer-container');
    const progressCustomizerList = document.getElementById('progress-customizer-list');
    
    // Sizers Elements
    const sliderSizeName = document.getElementById('slider-size-name');
    const sliderSizeTitle = document.getElementById('slider-size-title');
    const sliderSizeSection = document.getElementById('slider-size-section');
    const sliderSizeBody = document.getElementById('slider-size-body');

    const valSizeName = document.getElementById('val-size-name');
    const valSizeTitle = document.getElementById('val-size-title');
    const valSizeSection = document.getElementById('val-size-section');
    const valSizeBody = document.getElementById('val-size-body');

    // Avatar Sizing Elements
    const panelAvatarShape = document.getElementById('panel-avatar-shape');
    const sliderAvatarSize = document.getElementById('slider-avatar-size');
    const valAvatarSize = document.getElementById('val-avatar-size');
    const sliderAvatarPosX = document.getElementById('slider-avatar-pos-x');
    const sliderAvatarPosY = document.getElementById('slider-avatar-pos-y');
    const valAvatarPosX = document.getElementById('val-avatar-pos-x');
    const valAvatarPosY = document.getElementById('val-avatar-pos-y');

    const errorOverlay = document.getElementById('error-overlay');

    // Spacing Elements
    const sliderSpacingLine = document.getElementById('slider-spacing-line');
    const sliderSpacingItem = document.getElementById('slider-spacing-item');
    const sliderSpacingSection = document.getElementById('slider-spacing-section');
    const valSpacingLine = document.getElementById('val-spacing-line');
    const valSpacingItem = document.getElementById('val-spacing-item');
    const valSpacingSection = document.getElementById('val-spacing-section');

    // Custom Color Elements
    const customColorPicker = document.getElementById('custom-color-picker');
    const valCustomColor = document.getElementById('val-custom-color');

    // Default Section Icons Mapping
    const defaultIcons = {
        'kinh_nghiệm_làm_việc': 'fa-briefcase',
        'experience': 'fa-briefcase',
        'học_vấn': 'fa-graduation-cap',
        'education': 'fa-graduation-cap',
        'liên_hệ': 'fa-address-book',
        'contact': 'fa-address-book',
        'kỹ_năng_chuyên_môn': 'fa-microscope',
        'skills_technical': 'fa-microscope',
        'kỹ_năng_mềm': 'fa-users-gear',
        'skills_soft': 'fa-users-gear',
        'thành_tích': 'fa-award',
        'achievements': 'fa-award',
        'achivements': 'fa-award',
        'chứng_chỉ': 'fa-certificate',
        'certifications': 'fa-certificate',
        'ngoại_ngữ': 'fa-language',
        'languages': 'fa-language'
    };

    // State Variables
    let cvDataState = null;
    let sectionsData = {};
    let sectionSettings = {};
    let columnsLayout = { left: [], right: [] };

    // Initialize systems
    initStyleConfiguratorPanel();
    initColumnResizer();
    setupModalEvents();

    // Fetch the CV data
    fetch(jsonUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            cvDataState = data;
            parseAndInitializeCV(data);
        })
        .catch(error => {
            console.error('Lỗi khi tải file JSON:', error);
            errorOverlay.classList.remove('hidden');
        });

    /**
     * Parses the raw CV JSON and initializes layout, sections, settings
     */
    function parseAndInitializeCV(data) {
        // 1. Render Personal Header Info (Non-movable section on top)
        const personal = data.giới_thiệu || data.thông_tin_cá_nhân || data.personal;
        if (personal) {
            cvName.textContent = personal.họ_tên || personal.name || '';
            cvTitle.textContent = personal.chức_danh || personal.title || '';
            
            cvName.classList.remove('skeleton-text', 'skeleton-title');
            cvTitle.classList.remove('skeleton-text', 'skeleton-subtitle');

            const summaryVal = personal.tóm_tắt || personal.summary;
            if (summaryVal && summaryVal.trim() !== '') {
                cvSummary.textContent = summaryVal;
                cvSummary.classList.remove('hidden');
                cvSummary.classList.remove('skeleton-text', 'skeleton-body');
                const divider = document.querySelector('.header-divider');
                if (divider) divider.classList.remove('hidden');
            } else {
                cvSummary.classList.add('hidden');
                const divider = document.querySelector('.header-divider');
                if (divider) divider.classList.add('hidden');
            }

            const avatarVal = personal.ảnh_đại_diện || personal.avatar;
            if (avatarVal && avatarVal.trim() !== '') {
                cvAvatar.src = avatarVal;
                cvAvatar.classList.remove('skeleton-image');
                const avatarContainer = document.querySelector('.header-avatar-container');
                if (avatarContainer) avatarContainer.classList.remove('hidden');
            } else {
                const avatarContainer = document.querySelector('.header-avatar-container');
                if (avatarContainer) avatarContainer.classList.add('hidden');
            }
        }

        // 2. Extract and Prepare flat sections
        sectionsData = prepareSectionsData(data);

        // 3. Load or Initialize Section Settings and Layout
        loadSectionConfigState();

        // 4. Render Dynamic CV Columns
        renderCVColumns();

        // 5. Render Sidebar Section Manage List
        renderSidebarSectionsList();

        // 6. Setup Drag & Drop
        initDragAndDrop();
    }

    /**
     * Prepares flat map of section data with types detected automatically from JSON
     */
    function prepareSectionsData(data) {
        const sections = {};
        
        // Extract contact list as a section
        const personal = data.giới_thiệu || data.thông_tin_cá_nhân || data.personal;
        const contactData = data.thông_tin || data.liên_hệ || data.contact || (personal && (personal.thông_tin || personal.liên_hệ || personal.contact));
        if (contactData) {
            sections['liên_hệ'] = {
                type: 'contact',
                data: contactData
            };
        }

        // Process top-level keys
        for (const [key, value] of Object.entries(data)) {
            if (key === 'personal' || key === 'thông_tin_cá_nhân' || key === 'giới_thiệu') continue;
            if (key === 'contact' || key === 'liên_hệ' || key === 'thông_tin') continue;

            if (key === 'skills' || key === 'kỹ_năng') {
                if (value && typeof value === 'object' && !Array.isArray(value)) {
                    // Split nested categories (e.g. chuyên_môn, mềm) into individual sections
                    for (const [subKey, subVal] of Object.entries(value)) {
                        const subId = `kỹ_năng_${subKey}`;
                        sections[subId] = {
                            type: 'tags',
                            data: subVal,
                            label: `Kỹ Năng ${formatSectionTitle(subKey)}`
                        };
                    }
                } else {
                    sections[key] = {
                        type: 'tags',
                        data: value
                    };
                }
            } else if (Array.isArray(value)) {
                if (value.length === 0) {
                    sections[key] = { type: 'list', data: value };
                } else if (typeof value[0] === 'string') {
                    sections[key] = { type: 'list', data: value };
                } else if (typeof value[0] === 'object') {
                    // Detect sub-structure
                    const item = value[0];
                    const isExp = item.vị_trí || item.role || item.công_ty || item.company;
                    const isEdu = item.bằng_cấp || item.degree || item.trường || item.school;
                    const isLang = item.tên || item.name || item.trình_độ || item.level;

                    if (isExp) {
                        sections[key] = { type: 'experience', data: value };
                    } else if (isEdu) {
                        sections[key] = { type: 'education', data: value };
                    } else if (isLang) {
                        sections[key] = { type: 'languages', data: value };
                    } else {
                        sections[key] = { type: 'custom-objects', data: value };
                    }
                }
            } else if (value && typeof value === 'object') {
                sections[key] = { type: 'key-value', data: value };
            } else if (value) {
                sections[key] = { type: 'text', data: value };
            }
        }

        return sections;
    }

    /**
     * Loads section config from localstorage or initializes defaults
     */
    function loadSectionConfigState() {
        const savedSettings = localStorage.getItem('cv-section-settings-v2');
        const savedLayout = localStorage.getItem('cv-columns-layout-v2');

        const allSectionIds = Object.keys(sectionsData);

        // Load settings or compute default settings for each section
        if (savedSettings) {
            sectionSettings = JSON.parse(savedSettings);
        }

        // Keep settings synchronized for all detected sections
        allSectionIds.forEach(id => {
            const dataObj = sectionsData[id];
            const empty = isSectionEmpty(dataObj.data);

            if (!sectionSettings[id]) {
                sectionSettings[id] = {};
            }

            // Defaults
            if (sectionSettings[id].title === undefined) {
                sectionSettings[id].title = dataObj.label || formatSectionTitle(id);
            }
            if (sectionSettings[id].icon === undefined) {
                sectionSettings[id].icon = defaultIcons[id] || 'fa-star';
            }
            if (sectionSettings[id].display === undefined) {
                if (dataObj.type === 'experience' || dataObj.type === 'education') {
                    sectionSettings[id].display = 'timeline';
                } else if (dataObj.type === 'tags') {
                    sectionSettings[id].display = 'tags';
                } else if (dataObj.type === 'languages') {
                    sectionSettings[id].display = 'key-value';
                } else if (dataObj.type === 'list') {
                    sectionSettings[id].display = 'list';
                } else {
                    sectionSettings[id].display = 'list';
                }
            }
            if (sectionSettings[id].visible === undefined) {
                // Hide empty sections initially
                sectionSettings[id].visible = !empty;
            }
        });

        // Load columns arrangement
        if (savedLayout) {
            columnsLayout = JSON.parse(savedLayout);
            
            // Sync layout arrays with actual sections in JSON
            const currentLayoutIds = [...columnsLayout.left, ...columnsLayout.right];
            
            // Add newly added keys from JSON
            allSectionIds.forEach(id => {
                if (!currentLayoutIds.includes(id)) {
                    // Map default placement
                    if (id === 'kinh_nghiệm_làm_việc' || id === 'experience' || id === 'học_vấn' || id === 'education') {
                        columnsLayout.left.push(id);
                    } else {
                        columnsLayout.right.push(id);
                    }
                }
            });

            // Filter out deleted keys
            columnsLayout.left = columnsLayout.left.filter(id => allSectionIds.includes(id));
            columnsLayout.right = columnsLayout.right.filter(id => allSectionIds.includes(id));
        } else {
            // Setup default layout arrangement
            columnsLayout = { left: [], right: [] };
            
            allSectionIds.forEach(id => {
                const isMain = id === 'kinh_nghiệm_làm_việc' || id === 'experience' || id === 'học_vấn' || id === 'education';
                if (isMain) {
                    columnsLayout.left.push(id);
                } else {
                    columnsLayout.right.push(id);
                }
            });
        }

        saveSectionConfigToStorage();
    }

    /**
     * Save the configuration to localStorage
     */
    function saveSectionConfigToStorage() {
        localStorage.setItem('cv-section-settings-v2', JSON.stringify(sectionSettings));
        localStorage.setItem('cv-columns-layout-v2', JSON.stringify(columnsLayout));
    }

    /**
     * Helper to verify if a section's contents are empty
     */
    function isSectionEmpty(data) {
        if (!data) return true;
        if (Array.isArray(data)) {
            if (data.length === 0) return true;
            if (data.length === 1 && typeof data[0] === 'string' && data[0].trim() === '') return true;
        }
        if (typeof data === 'string' && data.trim() === '') return true;
        return false;
    }

    /**
     * Convert JSON property underscore keys to human-readable Vietnamese titles
     */
    function formatSectionTitle(key) {
        let title = key.replace(/_/g, ' ');
        // Capitalize first letter of each word
        return title.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    }

    /**
     * Main rendering method for the dynamic columns content
     */
    function renderCVColumns() {
        colLeft.innerHTML = '';
        colRight.innerHTML = '';

        // Render left column sections
        columnsLayout.left.forEach(id => {
            const config = sectionSettings[id];
            if (config && config.visible) {
                const sectionEl = createSectionDOM(id);
                if (sectionEl) colLeft.appendChild(sectionEl);
            }
        });

        // Render right column sections
        columnsLayout.right.forEach(id => {
            const config = sectionSettings[id];
            if (config && config.visible) {
                const sectionEl = createSectionDOM(id);
                if (sectionEl) colRight.appendChild(sectionEl);
            }
        });
    }

    /**
     * Creates and compiles DOM element structure for a section based on settings
     */
    function createSectionDOM(id) {
        const dataObj = sectionsData[id];
        if (!dataObj) return null;

        const config = sectionSettings[id];
        const isRightColumn = columnsLayout.right.includes(id);

        const section = document.createElement('div');
        section.id = `section-${id}`;
        section.className = `cv-section layout-style-${config.display}`;
        section.draggable = true;

        // Compile Header Title & Icon
        const isRightTitleClass = isRightColumn ? 'section-title-right' : 'section-title';
        const titleHtml = `
            <h2 class="${isRightTitleClass}">
                <i class="fa-solid ${config.icon}"></i> ${config.title}
            </h2>
        `;

        // Render contents dynamically by format style
        let contentHtml = '';
        const items = dataObj.data;
        const displayStyle = config.display;

        if (dataObj.type === 'contact') {
            contentHtml = renderContactSection(items);
        } else {
            // Universal rendering dispatcher based on chosen style
            if (displayStyle === 'timeline' || displayStyle === 'grid') {
                contentHtml = renderTimelineOrGridStyle(items, displayStyle);
            } else if (displayStyle === 'tags') {
                contentHtml = renderTagsStyle(items);
            } else if (displayStyle === 'progress-bars') {
                contentHtml = renderProgressStyle(items, id);
            } else if (displayStyle === 'list') {
                contentHtml = renderListStyle(items);
            } else if (displayStyle === 'key-value') {
                contentHtml = renderKeyValueStyle(items, dataObj.type);
            } else {
                contentHtml = renderListStyle(items);
            }
        }

        // Hover toolbar buttons
        const toolbarHtml = `
            <div class="section-toolbar">
                <button class="toolbar-btn drag-handle" title="Kéo thả sắp xếp vị trí">
                    <i class="fa-solid fa-grip-vertical"></i>
                </button>
                <button class="toolbar-btn edit-settings-btn" title="Thiết lập hiển thị mục">
                    <i class="fa-solid fa-gear"></i>
                </button>
                <button class="toolbar-btn shift-col-btn" title="Chuyển sang cột đối diện">
                    <i class="fa-solid fa-left-right"></i>
                </button>
                <button class="toolbar-btn hide-section-btn" title="Ẩn mục này">
                    <i class="fa-solid fa-eye-slash"></i>
                </button>
            </div>
        `;

        section.innerHTML = titleHtml + contentHtml + toolbarHtml;

        // Register interactive events for section toolbar
        setupSectionToolbarEvents(section, id);

        return section;
    }

    /**
     * Renders Contact section info list
     */
    function renderContactSection(c) {
        let birthHtml = '';
        const birthVal = c.ngày_sinh || c.birth || c.birthday || c.date_of_birth;
        if (birthVal) {
            birthHtml = `
                <li>
                    <i class="fa-solid fa-calendar-days icon-accent"></i>
                    <div>
                        <span class="contact-label">Ngày sinh</span>
                        <span class="contact-val">${birthVal}</span>
                    </div>
                </li>
            `;
        }

        let phoneHtml = '';
        if (c.điện_thoại || c.phone) {
            const rawPhone = c.điện_thoại || c.phone;
            phoneHtml = `
                <li>
                    <i class="fa-solid fa-phone icon-accent"></i>
                    <div>
                        <span class="contact-label">Điện thoại</span>
                        <a href="tel:${rawPhone.replace(/\s+/g, '')}" class="contact-val">${formatPhoneNumber(rawPhone)}</a>
                    </div>
                </li>
            `;
        }

        let emailHtml = '';
        if (c.email) {
            emailHtml = `
                <li>
                    <i class="fa-solid fa-envelope icon-accent"></i>
                    <div>
                        <span class="contact-label">Email</span>
                        <a href="mailto:${c.email}" class="contact-val">${c.email}</a>
                    </div>
                </li>
            `;
        }

        let addressHtml = '';
        if (c.địa_chỉ || c.address) {
            addressHtml = `
                <li>
                    <i class="fa-solid fa-location-dot icon-accent"></i>
                    <div>
                        <span class="contact-label">Địa chỉ</span>
                        <span class="contact-val">${c.địa_chỉ || c.address}</span>
                    </div>
                </li>
            `;
        }

        let linkedinHtml = '';
        if (c.linkedin) {
            const displayLink = c.linkedin.replace(/^(https?:\/\/)?(www\.)?/, '');
            linkedinHtml = `
                <li>
                    <i class="fa-brands fa-linkedin icon-accent"></i>
                    <div>
                        <span class="contact-label">LinkedIn</span>
                        <a href="${c.linkedin.startsWith('http') ? c.linkedin : 'https://' + c.linkedin}" target="_blank" class="contact-val">${displayLink}</a>
                    </div>
                </li>
            `;
        }

        let zaloHtml = '';
        if (c.zalo) {
            zaloHtml = `
                <li>
                    <i class="fa-solid fa-comment-dots icon-accent"></i>
                    <div>
                        <span class="contact-label">Zalo</span>
                        <span class="contact-val">${c.zalo}</span>
                    </div>
                </li>
            `;
        }

        // Check for any other dynamic contact details the user may have appended
        let extraContactsHtml = '';
        for (const [key, val] of Object.entries(c)) {
            const standardKeys = ['phone', 'điện_thoại', 'email', 'address', 'địa_chỉ', 'linkedin', 'zalo', 'birth', 'ngày_sinh', 'birthday', 'date_of_birth'];
            if (!standardKeys.includes(key) && val) {
                extraContactsHtml += `
                    <li>
                        <i class="fa-solid fa-circle-info icon-accent"></i>
                        <div>
                            <span class="contact-label">${formatSectionTitle(key)}</span>
                            <span class="contact-val">${val}</span>
                        </div>
                    </li>
                `;
            }
        }

        return `
            <ul class="contact-list">
                ${birthHtml}
                ${phoneHtml}
                ${emailHtml}
                ${addressHtml}
                ${linkedinHtml}
                ${zaloHtml}
                ${extraContactsHtml}
            </ul>
        `;
    }

    /**
     * Universal Timeline or Grid layout renderer
     */
    function renderTimelineOrGridStyle(items, displayStyle) {
        const isGrid = displayStyle === 'grid';
        const listClass = isGrid ? 'experience-timeline layout-style-grid' : 'experience-timeline';
        let html = `<div class="${listClass}">`;

        if (Array.isArray(items)) {
            items.forEach(item => {
                let title = '';
                let subtitle = '';
                let time = '';
                let detailsHtml = '';

                if (typeof item === 'string') {
                    title = item;
                } else if (typeof item === 'object' && item !== null) {
                    title = item.vị_trí || item.bằng_cấp || item.tên || item.role || item.degree || item.name || Object.values(item)[0] || '';
                    subtitle = item.công_ty || item.trường || item.company || item.school || '';
                    time = item.thời_gian || item.time || '';
                    
                    const details = item.chi_tiết || item.details || item.thành_tựu || item.achievements || '';
                    if (Array.isArray(details)) {
                        detailsHtml = `
                            <ul class="achievement-list">
                                ${details.map(ach => ach && ach.trim() !== '' ? `<li>${ach}</li>` : '').join('')}
                            </ul>
                        `;
                    } else if (typeof details === 'string' && details.trim() !== '') {
                        const lines = details.split('\n');
                        detailsHtml = `
                            <ul class="achievement-list">
                                ${lines.map(line => line.trim() !== '' ? `<li>${line.replace(/^[-\+\*]\s*/, '')}</li>` : '').join('')}
                            </ul>
                        `;
                    }
                }

                html += `
                    <div class="timeline-item">
                        <div class="timeline-header">
                            <span class="role-title">${title}</span>
                            ${time ? `<span class="timeline-time">${time}</span>` : ''}
                        </div>
                        ${subtitle ? `<div class="company-name">${subtitle}</div>` : ''}
                        ${detailsHtml}
                    </div>
                `;
            });
        } else if (typeof items === 'object' && items !== null) {
            for (const [k, v] of Object.entries(items)) {
                html += `
                    <div class="timeline-item">
                        <div class="timeline-header">
                            <span class="role-title">${formatSectionTitle(k)}</span>
                        </div>
                        <div class="education-detail">${v}</div>
                    </div>
                `;
            }
        } else {
            html += `<p class="plain-text-block">${items}</p>`;
        }

        html += '</div>';
        return html;
    }

    /**
     * Universal Tags style renderer
     */
    function renderTagsStyle(items) {
        let html = '<div class="skills-tag-container">';
        if (Array.isArray(items)) {
            items.forEach(item => {
                let tagText = '';
                if (typeof item === 'string') {
                    tagText = item;
                } else if (typeof item === 'object' && item !== null) {
                    const title = item.vị_trí || item.bằng_cấp || item.tên || item.role || item.degree || item.name || '';
                    const level = item.trình_độ || item.level || '';
                    tagText = level ? `${title} (${level})` : title;
                }
                if (tagText && tagText.trim() !== '') {
                    html += `<span class="skill-tag">${tagText}</span>`;
                }
            });
        } else if (typeof items === 'object' && items !== null) {
            for (const [k, v] of Object.entries(items)) {
                html += `<span class="skill-tag">${formatSectionTitle(k)}: ${v}</span>`;
            }
        } else if (items) {
            html += `<span class="skill-tag">${items}</span>`;
        }
        html += '</div>';
        return html;
    }

    /**
     * Universal Progress Bars style renderer
     */
    function renderProgressStyle(items, sectionId) {
        let html = '<div class="progress-list">';
        const config = sectionId ? sectionSettings[sectionId] : null;
        const progressConfig = (config && config.progressConfig) ? config.progressConfig : {};

        if (Array.isArray(items)) {
            items.forEach((item, index) => {
                let name = '';
                let level = '';
                let pct = 80;
                let key = '';

                if (typeof item === 'string') {
                    name = item;
                    pct = Math.max(50, 95 - index * 6);
                    key = item;
                } else if (typeof item === 'object' && item !== null) {
                    name = item.vị_trí || item.bằng_cấp || item.tên || item.role || item.degree || item.name || Object.values(item)[0] || '';
                    level = item.trình_độ || item.level || item.company || item.school || '';
                    pct = getPercentageFromLevel(level || String(95 - index * 6));
                    key = name;
                }

                if (name && name.trim() !== '') {
                    // Check if custom config exists
                    if (progressConfig[key]) {
                        pct = progressConfig[key].percentage;
                        level = progressConfig[key].unit;
                    }

                    html += `
                        <div class="progress-item">
                            <div class="progress-label-container">
                                <span class="progress-name">${name}</span>
                                ${level ? `<span class="progress-level">${level}</span>` : ''}
                            </div>
                            <div class="progress-bar-bg">
                                <div class="progress-bar-fill" style="width: ${pct}%"></div>
                            </div>
                        </div>
                    `;
                }
            });
        } else if (typeof items === 'object' && items !== null) {
            Object.entries(items).forEach(([k, v], index) => {
                const name = formatSectionTitle(k);
                let level = String(v);
                let pct = getPercentageFromLevel(level);
                const key = k;

                if (progressConfig[key]) {
                    pct = progressConfig[key].percentage;
                    level = progressConfig[key].unit;
                }

                html += `
                    <div class="progress-item">
                        <div class="progress-label-container">
                            <span class="progress-name">${name}</span>
                            <span class="progress-level">${level}</span>
                        </div>
                        <div class="progress-bar-bg">
                            <div class="progress-bar-fill" style="width: ${pct}%"></div>
                        </div>
                    </div>
                `;
            });
        } else if (items) {
            let name = items;
            let level = '';
            let pct = 85;
            let key = items;

            if (progressConfig[key]) {
                pct = progressConfig[key].percentage;
                level = progressConfig[key].unit;
            }

            html += `
                <div class="progress-item">
                    <div class="progress-label-container">
                        <span class="progress-name">${name}</span>
                        ${level ? `<span class="progress-level">${level}</span>` : ''}
                    </div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fill" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        }
        html += '</div>';
        return html;
    }

    /**
     * Universal Bullet List style renderer
     */
    function renderListStyle(items) {
        let html = '<ul class="bullet-list">';
        if (Array.isArray(items)) {
            items.forEach(item => {
                let text = '';
                if (typeof item === 'string') {
                    text = item;
                } else if (typeof item === 'object' && item !== null) {
                    const title = item.vị_trí || item.bằng_cấp || item.tên || item.role || item.degree || item.name || '';
                    const subtitle = item.công_ty || item.trường || item.company || item.school || '';
                    const time = item.thời_gian || item.time || '';
                    text = `<strong>${title}</strong> ${time ? `(${time})` : ''}${subtitle ? ` - <em>${subtitle}</em>` : ''}`;
                }
                if (text && text.trim() !== '') {
                    html += `<li>${text}</li>`;
                }
            });
        } else if (typeof items === 'object' && items !== null) {
            for (const [k, v] of Object.entries(items)) {
                html += `<li><strong>${formatSectionTitle(k)}:</strong> ${v}</li>`;
            }
        } else if (items) {
            html += `<li>${items}</li>`;
        }
        html += '</ul>';
        return html;
    }

    /**
     * Universal Key-Value style renderer
     */
    function renderKeyValueStyle(items, originalType) {
        if (typeof items === 'object' && !Array.isArray(items) && items !== null) {
            let html = '<ul class="bullet-list">';
            for (const [k, v] of Object.entries(items)) {
                html += `<li><strong>${formatSectionTitle(k)}:</strong> ${v}</li>`;
            }
            html += '</ul>';
            return html;
        }

        if (Array.isArray(items) && originalType === 'languages') {
            let html = '<ul class="language-list">';
            items.forEach(lang => {
                html += `
                    <li>
                        <span class="language-name">${lang.tên || lang.name || ''}</span>
                        <span class="language-level">${lang.trình_độ || lang.level || ''}</span>
                    </li>
                `;
            });
            html += '</ul>';
            return html;
        }

        return renderListStyle(items);
    }

    /**
     * Formats written language competency tags to approximate percentage indicators
     */
    function getPercentageFromLevel(text) {
        if (!text) return 80;
        const t = text.toLowerCase();
        if (t.includes('bản ngữ') || t.includes('native') || t.includes('mẹ đẻ') || t.includes('expert') || t.includes('xuất sắc')) return 98;
        if (t.includes('khá') || t.includes('advanced') || t.includes('fluent') || t.includes('giỏi')) return 85;
        if (t.includes('trung bình') || t.includes('intermediate') || t.includes('ổn')) return 70;
        if (t.includes('cơ bản') || t.includes('basic') || t.includes('yếu')) return 50;
        return 80; // neutral default
    }

    /**
     * Connects event handlers for the hovering overlay menu of CV sections
     */
    function setupSectionToolbarEvents(sectionEl, id) {
        // Edit settings modal trigger
        const settingsBtn = sectionEl.querySelector('.edit-settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openSettingsModal(id);
            });
        }

        // Quick column shift trigger
        const shiftBtn = sectionEl.querySelector('.shift-col-btn');
        if (shiftBtn) {
            shiftBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                
                // Toggle column state array
                if (columnsLayout.left.includes(id)) {
                    columnsLayout.left = columnsLayout.left.filter(x => x !== id);
                    columnsLayout.right.push(id);
                } else {
                    columnsLayout.right = columnsLayout.right.filter(x => x !== id);
                    columnsLayout.left.push(id);
                }
                
                saveSectionConfigToStorage();
                renderCVColumns();
                renderSidebarSectionsList();
                initDragAndDrop();
            });
        }

        // Hide section trigger
        const hideBtn = sectionEl.querySelector('.hide-section-btn');
        if (hideBtn) {
            hideBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                sectionSettings[id].visible = false;
                
                saveSectionConfigToStorage();
                renderCVColumns();
                renderSidebarSectionsList();
                initDragAndDrop();
            });
        }
    }

    /**
     * Populates and opens the customization settings overlay modal
     */
    function openSettingsModal(id) {
        const config = sectionSettings[id];
        const dataObj = sectionsData[id];
        if (!config || !dataObj) return;

        modalSectionId.value = id;
        modalSectionTitle.value = config.title;
        modalSectionIcon.value = config.icon;
        
        // Populate display options based on section datatype
        modalSectionDisplay.innerHTML = '';
        modalSectionDisplay.appendChild(createOption('timeline', 'Dòng thời gian (Timeline)'));
        modalSectionDisplay.appendChild(createOption('grid', 'Bố cục hai cột (Grid)'));
        modalSectionDisplay.appendChild(createOption('tags', 'Nhãn bo tròn (Tags)'));
        modalSectionDisplay.appendChild(createOption('progress-bars', 'Thanh biểu đồ tiến độ'));
        modalSectionDisplay.appendChild(createOption('list', 'Danh sách chấm dòng'));
        modalSectionDisplay.appendChild(createOption('key-value', 'Tiêu chuẩn (Bảng thông tin)'));
        
        modalSectionDisplay.value = config.display;

        // Set column selector
        modalSectionCol.value = columnsLayout.left.includes(id) ? 'left' : 'right';

        // Render progress customization list if progress-bars is chosen
        updateProgressCustomizerVisibility(id, config.display);

        modal.classList.remove('hidden');
    }

    function createOption(value, text) {
        const opt = document.createElement('option');
        opt.value = value;
        opt.textContent = text;
        return opt;
    }

    /**
     * Toggles visibility and populates inputs for customizing item progress percentages/units
     */
    function updateProgressCustomizerVisibility(id, displayStyle) {
        if (displayStyle === 'progress-bars') {
            progressCustomizerContainer.classList.remove('hidden');
            renderProgressCustomizerList(id);
        } else {
            progressCustomizerContainer.classList.add('hidden');
            progressCustomizerList.innerHTML = '';
        }
    }

    /**
     * Generates a slider and unit display customizer for each item in the section
     */
    function renderProgressCustomizerList(id) {
        const config = sectionSettings[id];
        const dataObj = sectionsData[id];
        if (!config || !dataObj) return;

        if (!config.progressConfig) {
            config.progressConfig = {};
        }

        progressCustomizerList.innerHTML = '';
        const items = dataObj.data;

        if (!items || (!Array.isArray(items) && typeof items !== 'object')) {
            progressCustomizerList.innerHTML = '<p style="font-size: 11px; color: var(--text-light); text-align: center;">Mục này không có danh sách con để căn chỉnh.</p>';
            return;
        }

        // Helper to append a customizer row
        const createCustomizerRow = (item, index, key, defaultName, defaultLevel, defaultPct) => {
            if (!config.progressConfig[key]) {
                config.progressConfig[key] = {
                    percentage: defaultPct,
                    unit: defaultLevel
                };
            }

            const currentConfig = config.progressConfig[key];

            const row = document.createElement('div');
            row.style.cssText = 'background: var(--bg-paper); padding: 10px; border-radius: 6px; border: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px;';
            
            row.innerHTML = `
                <div style="font-size: 11px; font-weight: 600; color: var(--text-dark); word-break: break-all;">
                    ${defaultName}
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 10px; color: var(--text-light); width: 45px; flex-shrink: 0;">Mức độ:</span>
                    <input type="range" class="progress-item-slider" min="0" max="100" value="${currentConfig.percentage}" style="flex-grow: 1; height: 4px; cursor: pointer;">
                    <span class="progress-item-pct-label" style="font-size: 11px; font-weight: 700; width: 35px; text-align: right; color: var(--primary-accent); font-family: monospace;">${currentConfig.percentage}%</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 10px; color: var(--text-light); width: 45px; flex-shrink: 0;">Đơn vị:</span>
                    <input type="text" class="progress-item-unit" value="${currentConfig.unit || ''}" placeholder="vd: IELTS 7.5, Khá, 80%" style="flex-grow: 1; padding: 4px 6px; font-size: 10.5px; border: 1px solid var(--border-color); border-radius: 4px; background: var(--bg-screen); color: var(--text-dark);">
                </div>
            `;

            // Bind slider interaction
            const slider = row.querySelector('.progress-item-slider');
            const pctLabel = row.querySelector('.progress-item-pct-label');
            slider.addEventListener('input', (e) => {
                const val = Number(e.target.value);
                pctLabel.textContent = val + '%';
                config.progressConfig[key].percentage = val;
                
                // Real-time update of the main CV view
                renderCVColumns();
            });

            // Bind unit input interaction
            const unitInput = row.querySelector('.progress-item-unit');
            unitInput.addEventListener('input', (e) => {
                config.progressConfig[key].unit = e.target.value;
                
                // Real-time update of the main CV view
                renderCVColumns();
            });

            progressCustomizerList.appendChild(row);
        };

        if (Array.isArray(items)) {
            items.forEach((item, index) => {
                let name = '';
                let level = '';
                let pct = 80;
                let key = '';

                if (typeof item === 'string') {
                    name = item;
                    pct = Math.max(50, 95 - index * 6);
                    level = '';
                    key = item;
                } else if (typeof item === 'object' && item !== null) {
                    name = item.vị_trí || item.bằng_cấp || item.tên || item.role || item.degree || item.name || Object.values(item)[0] || `Mục ${index + 1}`;
                    level = item.trình_độ || item.level || '';
                    pct = getPercentageFromLevel(level || String(95 - index * 6));
                    key = name;
                }

                if (name && name.trim() !== '') {
                    createCustomizerRow(item, index, key, name, level, pct);
                }
            });
        } else if (typeof items === 'object' && items !== null) {
            Object.entries(items).forEach(([k, v], index) => {
                const name = formatSectionTitle(k);
                const level = String(v);
                const pct = getPercentageFromLevel(level);
                const key = k;
                createCustomizerRow(v, index, key, name, level, pct);
            });
        }
    }

    /**
     * Modal saving action inputs and reloading dynamic views
     */
    function setupModalEvents() {
        // Close triggers
        const closeModal = () => modal.classList.add('hidden');
        closeModalBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // Trigger dynamic sub-customizers list if display layout style changes
        modalSectionDisplay.addEventListener('change', (e) => {
            const id = modalSectionId.value;
            updateProgressCustomizerVisibility(id, e.target.value);
        });

        // Save settings trigger
        saveModalBtn.addEventListener('click', () => {
            const id = modalSectionId.value;
            if (!id) return;

            // Save values
            sectionSettings[id].title = modalSectionTitle.value.trim() || formatSectionTitle(id);
            sectionSettings[id].icon = modalSectionIcon.value;
            sectionSettings[id].display = modalSectionDisplay.value;

            // Process column shift
            const targetCol = modalSectionCol.value;
            const currentCol = columnsLayout.left.includes(id) ? 'left' : 'right';
            if (targetCol !== currentCol) {
                if (targetCol === 'left') {
                    columnsLayout.right = columnsLayout.right.filter(x => x !== id);
                    columnsLayout.left.push(id);
                } else {
                    columnsLayout.left = columnsLayout.left.filter(x => x !== id);
                    columnsLayout.right.push(id);
                }
            }

            saveSectionConfigToStorage();
            closeModal();
            renderCVColumns();
            renderSidebarSectionsList();
            initDragAndDrop();
        });
    }

    /**
     * Compiles and outputs the visual dynamic checkboxes control panel on the left sidebar
     */
    function renderSidebarSectionsList() {
        panelSectionsList.innerHTML = '';
        const allSections = [...columnsLayout.left, ...columnsLayout.right];

        allSections.forEach(id => {
            const config = sectionSettings[id];
            if (!config) return;

            const item = document.createElement('div');
            item.className = 'panel-section-item';
            item.draggable = true;
            item.dataset.sectionId = id;

            const info = document.createElement('div');
            info.className = 'panel-section-info';
            info.innerHTML = `
                <i class="fa-solid fa-grip-lines" style="color: var(--text-light); cursor: grab;"></i>
                <span>${config.title}</span>
            `;

            const actions = document.createElement('div');
            actions.className = 'panel-section-actions';
            
            // Toggle eye icon
            const toggleBtn = document.createElement('button');
            toggleBtn.className = `toggle-visible-btn ${config.visible ? '' : 'hidden-state'}`;
            toggleBtn.title = config.visible ? 'Ẩn khỏi CV' : 'Hiện trên CV';
            toggleBtn.innerHTML = config.visible ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
            toggleBtn.addEventListener('click', () => {
                config.visible = !config.visible;
                saveSectionConfigToStorage();
                renderCVColumns();
                renderSidebarSectionsList();
                initDragAndDrop();
            });

            // Edit gear icon
            const editBtn = document.createElement('button');
            editBtn.className = 'edit-section-btn';
            editBtn.title = 'Thiết lập';
            editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
            editBtn.addEventListener('click', () => {
                openSettingsModal(id);
            });

            // Column move indicator
            const sideBtn = document.createElement('button');
            const isLeft = columnsLayout.left.includes(id);
            sideBtn.title = isLeft ? 'Chuyển sang Cột phải' : 'Chuyển sang Cột trái';
            sideBtn.innerHTML = isLeft ? '<i class="fa-solid fa-arrow-right"></i>' : '<i class="fa-solid fa-arrow-left"></i>';
            sideBtn.addEventListener('click', () => {
                if (isLeft) {
                    columnsLayout.left = columnsLayout.left.filter(x => x !== id);
                    columnsLayout.right.push(id);
                } else {
                    columnsLayout.right = columnsLayout.right.filter(x => x !== id);
                    columnsLayout.left.push(id);
                }
                saveSectionConfigToStorage();
                renderCVColumns();
                renderSidebarSectionsList();
                initDragAndDrop();
            });

            actions.appendChild(sideBtn);
            actions.appendChild(editBtn);
            actions.appendChild(toggleBtn);
            item.appendChild(info);
            item.appendChild(actions);
            panelSectionsList.appendChild(item);

            // Reordering logic within the sidebar list as well!
            setupSidebarListDragEvents(item);
        });
    }

    /**
     * Handles drag reordering inside the sidebar sections list
     */
    let sidebarDraggedItem = null;
    function setupSidebarListDragEvents(item) {
        item.addEventListener('dragstart', (e) => {
            sidebarDraggedItem = item;
            e.dataTransfer.effectAllowed = 'move';
        });

        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (!sidebarDraggedItem || sidebarDraggedItem === item) return;

            const rect = item.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;
            
            if (e.clientY < midpoint) {
                panelSectionsList.insertBefore(sidebarDraggedItem, item);
            } else {
                panelSectionsList.insertBefore(sidebarDraggedItem, item.nextSibling);
            }
        });

        item.addEventListener('dragend', () => {
            sidebarDraggedItem = null;
            
            // Sync column layout arrays based on DOM order of sidebar items
            const newOrder = Array.from(panelSectionsList.querySelectorAll('.panel-section-item')).map(el => el.dataset.sectionId);
            
            const newLeft = [];
            const newRight = [];
            
            newOrder.forEach(id => {
                if (columnsLayout.left.includes(id)) {
                    newLeft.push(id);
                } else {
                    newRight.push(id);
                }
            });

            columnsLayout.left = newLeft;
            columnsLayout.right = newRight;

            saveSectionConfigToStorage();
            renderCVColumns();
            initDragAndDrop();
        });
    }

    /**
     * Core Drag and Drop sorting implementation for the main CV grid columns
     */
    let cvDraggedEl = null;

    function initDragAndDrop() {
        const sections = document.querySelectorAll('.cv-section');
        const columns = [colLeft, colRight];

        sections.forEach(sec => {
            // Get drag trigger element (the title tag or grip handle inside toolbar)
            const handle = sec.querySelector('.drag-handle');
            const title = sec.querySelector('.section-title, .section-title-right');

            // Default draggable state is false to avoid text selection conflicts.
            // Toggle draggable only when mouse starts hovering the drag hooks.
            sec.draggable = false;
            
            const enableDrag = () => { sec.draggable = true; };
            const disableDrag = () => { sec.draggable = false; };

            if (handle) {
                handle.addEventListener('mousedown', enableDrag);
                handle.addEventListener('mouseup', disableDrag);
                handle.addEventListener('touchstart', enableDrag);
                handle.addEventListener('touchend', disableDrag);
            }
            if (title) {
                title.style.cursor = 'grab';
                title.addEventListener('mousedown', enableDrag);
                title.addEventListener('mouseup', disableDrag);
            }

            sec.addEventListener('dragstart', (e) => {
                cvDraggedEl = sec;
                sec.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', sec.id);
            });

            sec.addEventListener('dragend', () => {
                cvDraggedEl = null;
                sec.classList.remove('dragging');
                sec.draggable = false;
                
                // Clear any lingering placeholders
                document.querySelectorAll('.drag-placeholder').forEach(p => p.remove());

                // Save layout
                syncAndSaveLayoutDOMState();
            });
        });

        columns.forEach(col => {
            col.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';

                const afterEl = getDragAfterElement(col, e.clientY);
                let placeholder = col.querySelector('.drag-placeholder');
                
                if (!placeholder) {
                    placeholder = document.createElement('div');
                    placeholder.className = 'drag-placeholder';
                }

                if (afterEl == null) {
                    col.appendChild(placeholder);
                } else {
                    col.insertBefore(placeholder, afterEl);
                }
            });

            col.addEventListener('drop', (e) => {
                e.preventDefault();
                const placeholder = col.querySelector('.drag-placeholder');
                if (placeholder && cvDraggedEl) {
                    col.insertBefore(cvDraggedEl, placeholder);
                    placeholder.remove();
                }
                syncAndSaveLayoutDOMState();
            });
        });
    }

    /**
     * Compute section boundary offset relative to cursor Y-position for ordering preview
     */
    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.cv-section:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    /**
     * Read actual DOM grid column sequences and save reordered layouts to storage
     */
    function syncAndSaveLayoutDOMState() {
        const leftIds = Array.from(colLeft.querySelectorAll('.cv-section')).map(el => el.id.replace('section-', ''));
        const rightIds = Array.from(colRight.querySelectorAll('.cv-section')).map(el => el.id.replace('section-', ''));

        // Identify hidden sections that were not present in DOM to keep them safely in state lists
        const allIds = Object.keys(sectionsData);
        allIds.forEach(id => {
            if (!leftIds.includes(id) && !rightIds.includes(id)) {
                // Return to their respective saved column placement
                if (columnsLayout.left.includes(id)) {
                    leftIds.push(id);
                } else {
                    rightIds.push(id);
                }
            }
        });

        columnsLayout.left = leftIds;
        columnsLayout.right = rightIds;

        saveSectionConfigToStorage();
        renderSidebarSectionsList();
    }

    /**
     * Resets local layout states back to standard schema defaults
     */
    resetLayoutBtn.addEventListener('click', () => {
        if (confirm('Bạn có chắc chắn muốn đặt lại bố cục và thiết lập mục về mặc định không?')) {
            localStorage.removeItem('cv-section-settings-v2');
            localStorage.removeItem('cv-columns-layout-v2');
            localStorage.removeItem('cv-grid-left-width');
            localStorage.removeItem('cv-spacing-line');
            localStorage.removeItem('cv-spacing-item');
            localStorage.removeItem('cv-spacing-section');
            localStorage.removeItem('cv-custom-color');
            
            // Reload page to re-init defaults
            window.location.reload();
        }
    });

    /**
     * Exports raw CV data including all customized settings as a structured JSON file
     */
    exportJsonBtn.addEventListener('click', () => {
        const exportObj = {
            data: cvDataState,
            layout: {
                settings: sectionSettings,
                columns: columnsLayout,
                gridWidth: localStorage.getItem('cv-grid-left-width'),
                styling: {
                    theme: localStorage.getItem('cv-selected-theme'),
                    layout: localStorage.getItem('cv-selected-layout'),
                    fontHeading: localStorage.getItem('cv-font-heading'),
                    fontBody: localStorage.getItem('cv-font-body'),
                    sizeName: localStorage.getItem('cv-size-name'),
                    sizeTitle: localStorage.getItem('cv-size-title'),
                    sizeSection: localStorage.getItem('cv-size-section'),
                    sizeBody: localStorage.getItem('cv-size-body'),
                    spacingLine: localStorage.getItem('cv-spacing-line'),
                    spacingItem: localStorage.getItem('cv-spacing-item'),
                    spacingSection: localStorage.getItem('cv-spacing-section'),
                    avatarShape: localStorage.getItem('cv-avatar-shape'),
                    avatarSize: localStorage.getItem('cv-avatar-size'),
                    avatarPosX: localStorage.getItem('cv-avatar-pos-x'),
                    avatarPosY: localStorage.getItem('cv-avatar-pos-y')
                }
            }
        };

        const jsonString = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObj, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', jsonString);
        downloadAnchor.setAttribute('download', 'cv_hue_custom_config.json');
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });

    /**
     * Initializes theme, layout, fonts, and sizes sliders from panel (Existing functions)
     */
    function initStyleConfiguratorPanel() {
        const savedTheme = localStorage.getItem('cv-selected-theme') || 'rose-gold';
        const savedLayout = localStorage.getItem('cv-selected-layout') || 'right-sidebar';
        const savedFontHeading = localStorage.getItem('cv-font-heading') || "'Playfair Display', serif";
        const savedFontBody = localStorage.getItem('cv-font-body') || "'Be Vietnam Pro', sans-serif";
        
        const sizeName = localStorage.getItem('cv-size-name') || '26';
        const sizeTitle = localStorage.getItem('cv-size-title') || '13';
        const sizeSection = localStorage.getItem('cv-size-section') || '14';
        const sizeBody = localStorage.getItem('cv-size-body') || '12';

        const spacingLine = localStorage.getItem('cv-spacing-line') || '1.4';
        const spacingItem = localStorage.getItem('cv-spacing-item') || '10';
        const spacingSection = localStorage.getItem('cv-spacing-section') || '10';

        const avatarShape = localStorage.getItem('cv-avatar-shape') || 'circle';
        const avatarSize = localStorage.getItem('cv-avatar-size') || '85';
        const avatarPosX = localStorage.getItem('cv-avatar-pos-x') || '50';
        const avatarPosY = localStorage.getItem('cv-avatar-pos-y') || '50';

        // Apply loaded styles
        applyTheme(savedTheme);
        applyLayout(savedLayout);
        applyFont('headings', savedFontHeading);
        applyFont('body', savedFontBody);
        
        applySize('name', sizeName);
        applySize('title', sizeTitle);
        applySize('section', sizeSection);
        applySize('body', sizeBody);

        applySpacing('line', spacingLine);
        applySpacing('item', spacingItem);
        applySpacing('section', spacingSection);

        applyAvatarShape(avatarShape);
        applyAvatarSize(avatarSize);
        applyAvatarPos('x', avatarPosX);
        applyAvatarPos('y', avatarPosY);

        // --- 1. Render Theme Color Option Dots ---
        panelThemesGrid.innerHTML = '';
        themes.forEach(theme => {
            const btn = document.createElement('button');
            btn.className = `color-dot-option ${theme.id === savedTheme ? 'active' : ''}`;
            btn.dataset.themeId = theme.id;
            btn.title = `${theme.name} - ${theme.desc}`;
            btn.innerHTML = `
                <div class="color-dot-inner" style="background-color: ${theme.primary};"></div>
            `;
            
            btn.addEventListener('click', () => {
                panelThemesGrid.querySelectorAll('.color-dot-option').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                applyTheme(theme.id);
            });
            panelThemesGrid.appendChild(btn);
        });

        // --- 2. Render Layout Options Select Dropdown ---
        panelLayoutSelect.innerHTML = '';
        layouts.forEach(lay => {
            const opt = document.createElement('option');
            opt.value = lay.id;
            opt.textContent = lay.name;
            if (lay.id === savedLayout) opt.selected = true;
            panelLayoutSelect.appendChild(opt);
        });
        panelLayoutSelect.addEventListener('change', (e) => {
            applyLayout(e.target.value);
        });

        // --- 3. Render Fonts Select Dropdowns ---
        panelFontHeading.innerHTML = '';
        panelFontBody.innerHTML = '';
        fonts.forEach(f => {
            // Heading Fonts
            const optHead = document.createElement('option');
            optHead.value = f.id;
            optHead.textContent = f.name;
            if (f.id === savedFontHeading) optHead.selected = true;
            panelFontHeading.appendChild(optHead);

            // Body Fonts
            const optBody = document.createElement('option');
            optBody.value = f.id;
            optBody.textContent = f.name;
            if (f.id === savedFontBody) optBody.selected = true;
            panelFontBody.appendChild(optBody);
        });

        panelFontHeading.addEventListener('change', (e) => {
            applyFont('headings', e.target.value);
        });
        panelFontBody.addEventListener('change', (e) => {
            applyFont('body', e.target.value);
        });

        // --- 4. Setup Sizers Ranges inputs ---
        sliderSizeName.value = sizeName;
        sliderSizeName.addEventListener('input', (e) => applySize('name', e.target.value));

        sliderSizeTitle.value = sizeTitle;
        sliderSizeTitle.addEventListener('input', (e) => applySize('title', e.target.value));

        sliderSizeSection.value = sizeSection;
        sliderSizeSection.addEventListener('input', (e) => applySize('section', e.target.value));

        sliderSizeBody.value = sizeBody;
        sliderSizeBody.addEventListener('input', (e) => applySize('body', e.target.value));

        // --- 5. Setup Avatar Customizers ---
        panelAvatarShape.value = avatarShape;
        panelAvatarShape.addEventListener('change', (e) => applyAvatarShape(e.target.value));

        sliderAvatarSize.value = avatarSize;
        sliderAvatarSize.addEventListener('input', (e) => applyAvatarSize(e.target.value));

        sliderAvatarPosX.value = avatarPosX;
        sliderAvatarPosX.addEventListener('input', (e) => applyAvatarPos('x', e.target.value));

        sliderAvatarPosY.value = avatarPosY;
        sliderAvatarPosY.addEventListener('input', (e) => applyAvatarPos('y', e.target.value));

        // --- 6. Setup Spacing Customizers ---
        sliderSpacingLine.value = spacingLine;
        sliderSpacingLine.addEventListener('input', (e) => applySpacing('line', e.target.value));

        sliderSpacingItem.value = spacingItem;
        sliderSpacingItem.addEventListener('input', (e) => applySpacing('item', e.target.value));

        sliderSpacingSection.value = spacingSection;
        sliderSpacingSection.addEventListener('input', (e) => applySpacing('section', e.target.value));

        // --- 7. Setup Custom Color Picker ---
        customColorPicker.addEventListener('input', (e) => applyTheme('custom', e.target.value));
    }

    /**
     * Initializes the column dragging separator bar
     */
    function initColumnResizer() {
        const resizer = document.getElementById('cv-col-resizer');
        const grid = document.querySelector('.cv-content-grid');
        if (!resizer || !grid) return;

        let isDragging = false;

        resizer.addEventListener('mousedown', (e) => {
            isDragging = true;
            resizer.classList.add('dragging');
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            e.preventDefault();
        });

        resizer.addEventListener('touchstart', (e) => {
            isDragging = true;
            resizer.classList.add('dragging');
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            performResize(e.clientX);
        });

        document.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            performResize(e.touches[0].clientX);
        });

        const stopDrag = () => {
            if (isDragging) {
                isDragging = false;
                resizer.classList.remove('dragging');
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        };
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchend', stopDrag);

        function performResize(clientX) {
            const gridRect = grid.getBoundingClientRect();
            let xOffset = clientX - gridRect.left;
            
            let percentage = (xOffset / gridRect.width) * 100;
            if (percentage < 20) percentage = 20;
            if (percentage > 80) percentage = 80;

            grid.style.setProperty('--grid-left-width', `${percentage}%`);
            localStorage.setItem('cv-grid-left-width', percentage);
        }

        const savedRatio = localStorage.getItem('cv-grid-left-width');
        if (savedRatio) {
            grid.style.setProperty('--grid-left-width', `${savedRatio}%`);
        }
    }

    /**
     * Converts a HEX color string to HSL color object
     */
    function hexToHsl(hex) {
        const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);

        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (!result) return { h: 0, s: 0, l: 0 };

        let r = parseInt(result[1], 16) / 255;
        let g = parseInt(result[2], 16) / 255;
        let b = parseInt(result[3], 16) / 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        };
    }

    /**
     * Applies color theme variables by toggling body class names or calculating custom HSL parameters
     */
    function applyTheme(themeId, customHex = null) {
        // Clear custom inline styling properties
        const customProps = ['--primary-accent', '--primary-accent-hover', '--primary-light', '--secondary-accent', '--shadow-color'];
        customProps.forEach(prop => document.body.style.removeProperty(prop));

        const classesToRemove = Array.from(document.body.classList).filter(c => c.startsWith('theme-'));
        classesToRemove.forEach(c => document.body.classList.remove(c));

        if (themeId === 'custom') {
            const hex = customHex || localStorage.getItem('cv-custom-color') || '#B07060';
            const hsl = hexToHsl(hex);
            
            document.body.style.setProperty('--primary-accent', `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
            document.body.style.setProperty('--primary-accent-hover', `hsl(${hsl.h}, ${hsl.s}%, ${Math.max(0, hsl.l - 8)}%)`);
            document.body.style.setProperty('--primary-light', `hsl(${hsl.h}, ${Math.max(10, Math.min(hsl.s, 20))}%, 96%)`);
            document.body.style.setProperty('--secondary-accent', `hsl(${hsl.h}, ${hsl.s}%, ${Math.min(100, hsl.l + 12)}%)`);
            document.body.style.setProperty('--shadow-color', `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, 0.08)`);
            
            localStorage.setItem('cv-custom-color', hex);
            localStorage.setItem('cv-selected-theme', 'custom');
            
            customColorPicker.value = hex;
            valCustomColor.textContent = hex.toUpperCase();
            valCustomColor.style.color = hex;
            
            // Remove active outlines from predefined theme dots
            panelThemesGrid.querySelectorAll('.color-dot-option').forEach(b => b.classList.remove('active'));
        } else {
            document.body.classList.add(`theme-${themeId}`);
            localStorage.setItem('cv-selected-theme', themeId);
            
            const matchedTheme = themes.find(t => t.id === themeId);
            if (matchedTheme) {
                customColorPicker.value = matchedTheme.primary;
                valCustomColor.textContent = matchedTheme.primary.toUpperCase();
                valCustomColor.style.color = matchedTheme.primary;
            }
        }
    }

    /**
     * Applies layout grid rules by toggling body class names
     */
    function applyLayout(layoutId) {
        const classesToRemove = Array.from(document.body.classList).filter(c => c.startsWith('layout-'));
        classesToRemove.forEach(c => document.body.classList.remove(c));
        document.body.classList.add(`layout-${layoutId}`);
        localStorage.setItem('cv-selected-layout', layoutId);
    }

    /**
     * Applies custom fonts dynamically via body css variables
     */
    function applyFont(type, fontVal) {
        if (type === 'headings') {
            document.body.style.setProperty('--font-headings', fontVal);
            localStorage.setItem('cv-font-heading', fontVal);
        } else if (type === 'body') {
            document.body.style.setProperty('--font-body', fontVal);
            localStorage.setItem('cv-font-body', fontVal);
        }
    }

    /**
     * Updates font sizes dynamically via body variables and updates UI labels
     */
    function applySize(type, sizeVal) {
        const sizePx = `${sizeVal}px`;
        if (type === 'name') {
            document.body.style.setProperty('--font-size-name', sizePx);
            valSizeName.textContent = sizePx;
            localStorage.setItem('cv-size-name', sizeVal);
        } else if (type === 'title') {
            document.body.style.setProperty('--font-size-title', sizePx);
            valSizeTitle.textContent = sizePx;
            localStorage.setItem('cv-size-title', sizeVal);
        } else if (type === 'section') {
            document.body.style.setProperty('--font-size-section', sizePx);
            valSizeSection.textContent = sizePx;
            localStorage.setItem('cv-size-section', sizeVal);
        } else if (type === 'body') {
            document.body.style.setProperty('--font-size-body', sizePx);
            valSizeBody.textContent = sizePx;
            localStorage.setItem('cv-size-body', sizeVal);
        }
    }

    /**
     * Updates line spacing or item spacing variables dynamically and saves to local storage
     */
    function applySpacing(type, val) {
        if (type === 'line') {
            document.body.style.setProperty('--spacing-line-height', val);
            valSpacingLine.textContent = val;
            localStorage.setItem('cv-spacing-line', val);
        } else if (type === 'item') {
            document.body.style.setProperty('--spacing-item-margin', `${val}px`);
            valSpacingItem.textContent = `${val}px`;
            localStorage.setItem('cv-spacing-item', val);
        } else if (type === 'section') {
            document.body.style.setProperty('--spacing-section-margin', `${val}px`);
            valSpacingSection.textContent = `${val}px`;
            localStorage.setItem('cv-spacing-section', val);
        }
    }

    /**
     * Applies avatar clipping path shape classes to the container
     */
    function applyAvatarShape(shapeId) {
        const container = document.querySelector('.header-avatar-container');
        if (container) {
            const classesToRemove = Array.from(container.classList).filter(c => c.startsWith('avatar-shape-'));
            classesToRemove.forEach(c => container.classList.remove(c));
            container.classList.add(`avatar-shape-${shapeId}`);
        }
        localStorage.setItem('cv-avatar-shape', shapeId);
    }

    /**
     * Updates avatar size dynamically via body CSS variables
     */
    function applyAvatarSize(sizeVal) {
        document.body.style.setProperty('--avatar-size', `${sizeVal}px`);
        valAvatarSize.textContent = `${sizeVal}px`;
        localStorage.setItem('cv-avatar-size', sizeVal);
    }

    /**
     * Updates avatar image horizontal or vertical position coordinates
     */
    function applyAvatarPos(dir, val) {
        document.body.style.setProperty(`--avatar-pos-${dir}`, `${val}%`);
        if (dir === 'x') {
            valAvatarPosX.textContent = `${val}%`;
            localStorage.setItem('cv-avatar-pos-x', val);
        } else if (dir === 'y') {
            valAvatarPosY.textContent = `${val}%`;
            localStorage.setItem('cv-avatar-pos-y', val);
        }
    }

    /**
     * Formats a phone number string for clean presentation
     */
    function formatPhoneNumber(phone) {
        const cleaned = ('' + phone).replace(/\D/g, '');
        if (cleaned.length === 10) {
            return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
        }
        return phone;
    }
});
