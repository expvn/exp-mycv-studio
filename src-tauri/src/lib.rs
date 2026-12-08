use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Serialize, Deserialize)]
pub struct AssetData {
    pub name: String,
    pub base64_content: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SaveCvRequest {
    pub project_name: String,
    pub project_json: String,
    pub content_json: String,
    pub assets: Vec<AssetData>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SaveResponse {
    pub success: bool,
    pub folder_path: String,
    pub project_name: String,
    pub message: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoadedProject {
    pub project_json: String,
    pub content_json: String,
    pub assets: Vec<AssetData>,
    pub folder_path: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ProjectSummary {
    pub name: String,
    pub folder_path: String,
    pub updated_at: String,
    pub has_assets: bool,
}

/// Helper function to get base directory next to current executable,
/// falling back to LocalAppData when installed in a read-only location (e.g. MSIX WindowsApps or Program Files).
fn get_base_directory() -> PathBuf {
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(parent) = exe_path.parent() {
            // Check if we are running in target/debug or target/release during dev
            let parent_str = parent.to_string_lossy();
            let parent_lower = parent_str.to_lowercase();
            if parent_str.contains("target\\debug") || parent_str.contains("target/debug")
                || parent_str.contains("target\\release") || parent_str.contains("target/release")
            {
                if let Ok(cwd) = std::env::current_dir() {
                    return cwd;
                }
            }

            // Inside MSIX (WindowsApps) or Program Files, exe directory is read-only: use LOCALAPPDATA
            if parent_lower.contains("\\windowsapps\\") || parent_lower.contains("\\program files") {
                if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA") {
                    return PathBuf::from(local_app_data).join("EXP MyCV Studio");
                }
            }

            // Verify writability of candidate directory before using it
            let probe_dir = parent.join("CV_Projects");
            if fs::create_dir_all(&probe_dir).is_ok() {
                return parent.to_path_buf();
            }

            if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA") {
                return PathBuf::from(local_app_data).join("EXP MyCV Studio");
            }

            return parent.to_path_buf();
        }
    }
    std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."))
}

#[cfg(target_os = "windows")]
mod win_fonts {
    use std::collections::BTreeSet;
    use std::ffi::c_void;

    const DEFAULT_CHARSET: u8 = 1;
    const LF_FACESIZE: usize = 32;

    #[repr(C)]
    struct LogFontW {
        lf_height: i32,
        lf_width: i32,
        lf_escapement: i32,
        lf_orientation: i32,
        lf_weight: i32,
        lf_italic: u8,
        lf_underline: u8,
        lf_strike_out: u8,
        lf_char_set: u8,
        lf_out_precision: u8,
        lf_clip_precision: u8,
        lf_quality: u8,
        lf_pitch_and_family: u8,
        lf_face_name: [u16; LF_FACESIZE],
    }

    #[link(name = "user32")]
    extern "system" {
        fn GetDC(hwnd: *mut c_void) -> *mut c_void;
        fn ReleaseDC(hwnd: *mut c_void, hdc: *mut c_void) -> i32;
    }

    #[link(name = "gdi32")]
    extern "system" {
        fn EnumFontFamiliesExW(
            hdc: *mut c_void,
            lp_logfont: *const LogFontW,
            lp_proc: extern "system" fn(*const LogFontW, *const c_void, u32, isize) -> i32,
            l_param: isize,
            dw_flags: u32,
        ) -> i32;
    }

    extern "system" fn enum_font_callback(
        lpelfe: *const LogFontW,
        _lpntme: *const c_void,
        _font_type: u32,
        lparam: isize,
    ) -> i32 {
        if lpelfe.is_null() || lparam == 0 {
            return 1;
        }
        unsafe {
            let face = &(*lpelfe).lf_face_name;
            let len = face.iter().position(|&c| c == 0).unwrap_or(face.len());
            let name = String::from_utf16_lossy(&face[..len]).trim().to_string();
            if !name.is_empty() && !name.starts_with('@') {
                let set = &mut *(lparam as *mut BTreeSet<String>);
                set.insert(name);
            }
        }
        1
    }

    pub fn list_fonts() -> Vec<String> {
        let mut fonts = BTreeSet::new();
        unsafe {
            let hdc = GetDC(std::ptr::null_mut());
            if !hdc.is_null() {
                let lf = LogFontW {
                    lf_height: 0,
                    lf_width: 0,
                    lf_escapement: 0,
                    lf_orientation: 0,
                    lf_weight: 0,
                    lf_italic: 0,
                    lf_underline: 0,
                    lf_strike_out: 0,
                    lf_char_set: DEFAULT_CHARSET,
                    lf_out_precision: 0,
                    lf_clip_precision: 0,
                    lf_quality: 0,
                    lf_pitch_and_family: 0,
                    lf_face_name: [0; LF_FACESIZE],
                };
                let ptr = (&mut fonts as *mut BTreeSet<String>) as isize;
                EnumFontFamiliesExW(hdc, &lf, enum_font_callback, ptr, 0);
                ReleaseDC(std::ptr::null_mut(), hdc);
            }
        }
        let mut result: Vec<String> = fonts.into_iter().collect();
        result.sort_by(|a, b| a.to_lowercase().cmp(&b.to_lowercase()));
        result
    }
}

#[tauri::command]
fn get_system_fonts() -> Result<Vec<String>, String> {
    #[cfg(target_os = "windows")]
    {
        Ok(win_fonts::list_fonts())
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(Vec::new())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_system_fonts_enumeration() {
        let fonts = get_system_fonts().expect("should enumerate fonts");
        println!("Enumerated {} fonts", fonts.len());
        assert!(!fonts.is_empty(), "Expected at least one system font on Windows");
    }
}

/// Helper to sanitize folder name
fn sanitize_filename(name: &str) -> String {
    let sanitized: String = name
        .chars()
        .map(|c| match c {
            '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|' => '_',
            _ => c,
        })
        .collect();
    let trimmed = sanitized.trim();
    if trimmed.is_empty() {
        "MyCV_Project".to_string()
    } else {
        trimmed.to_string()
    }
}

#[tauri::command]
fn save_cv_project(payload: SaveCvRequest) -> Result<SaveResponse, String> {
    let base_dir = get_base_directory();
    let projects_root = base_dir.join("CV_Projects");

    if let Err(e) = fs::create_dir_all(&projects_root) {
        return Err(format!("Không thể tạo thư mục lưu CV_Projects: {}", e));
    }

    let folder_name = sanitize_filename(&payload.project_name);
    let project_dir = projects_root.join(&folder_name);

    if let Err(e) = fs::create_dir_all(&project_dir) {
        return Err(format!("Không thể tạo thư mục dự án: {}", e));
    }

    // Write project.json
    let project_json_path = project_dir.join("project.json");
    if let Err(e) = fs::write(&project_json_path, &payload.project_json) {
        return Err(format!("Lỗi ghi file project.json: {}", e));
    }

    // Write content.json
    let content_json_path = project_dir.join("content.json");
    if let Err(e) = fs::write(&content_json_path, &payload.content_json) {
        return Err(format!("Lỗi ghi file content.json: {}", e));
    }

    // Write assets
    let assets_dir = project_dir.join("assets");
    if !payload.assets.is_empty() {
        if let Err(e) = fs::create_dir_all(&assets_dir) {
            return Err(format!("Lỗi tạo thư mục assets: {}", e));
        }

        for asset in &payload.assets {
            let asset_name = sanitize_filename(&asset.name);
            let asset_path = assets_dir.join(&asset_name);
            
            // If base64, strip data URL header if present and write
            let data_str = if let Some(idx) = asset.base64_content.find(",") {
                &asset.base64_content[idx + 1..]
            } else {
                &asset.base64_content
            };

            // Write raw or save base64 text
            let _ = fs::write(asset_path, data_str.as_bytes());
        }
    }

    // Write a human-readable README in the saved project folder
    let readme_content = format!(
        "# Dự Án CV: {}\n\nThư mục này chứa toàn bộ dữ liệu thiết kế CV của bạn:\n- `project.json`: Dữ liệu thiết lập bố cục, canvas, trang, màu sắc và vị trí các khối.\n- `content.json`: Dữ liệu nội dung CV dạng JSON chuẩn, có thể tái sử dụng hoặc mở bằng code.\n- `assets/`: Thư mục lưu hình ảnh, avatar hoặc tài nguyên đính kèm.\n\nBạn có thể mở lại dự án này bất kỳ lúc nào trong ứng dụng MyCV Studio thông qua nút 'Mở dự án'.\n",
        payload.project_name
    );
    let _ = fs::write(project_dir.join("README.txt"), readme_content);

    Ok(SaveResponse {
        success: true,
        folder_path: project_dir.to_string_lossy().to_string(),
        project_name: folder_name,
        message: format!("Đã lưu dự án thành công vào: {}", project_dir.display()),
    })
}

#[tauri::command]
fn load_cv_project(folder_path: String) -> Result<LoadedProject, String> {
    let path = PathBuf::from(&folder_path);
    if !path.exists() {
        return Err("Thư mục dự án không tồn tại".to_string());
    }

    let project_json_path = path.join("project.json");
    let content_json_path = path.join("content.json");

    if !project_json_path.exists() {
        return Err("Không tìm thấy file project.json trong thư mục".to_string());
    }

    let project_json = fs::read_to_string(&project_json_path)
        .map_err(|e| format!("Lỗi đọc project.json: {}", e))?;

    let content_json = if content_json_path.exists() {
        fs::read_to_string(&content_json_path).unwrap_or_default()
    } else {
        String::new()
    };

    let mut assets = Vec::new();
    let assets_dir = path.join("assets");
    if assets_dir.exists() && assets_dir.is_dir() {
        if let Ok(entries) = fs::read_dir(assets_dir) {
            for entry in entries.flatten() {
                if let Ok(file_type) = entry.file_type() {
                    if file_type.is_file() {
                        let name = entry.file_name().to_string_lossy().to_string();
                        if let Ok(content) = fs::read_to_string(entry.path()) {
                            assets.push(AssetData {
                                name,
                                base64_content: content,
                            });
                        }
                    }
                }
            }
        }
    }

    Ok(LoadedProject {
        project_json,
        content_json,
        assets,
        folder_path,
    })
}

#[tauri::command]
fn list_saved_cv_projects() -> Result<Vec<ProjectSummary>, String> {
    let base_dir = get_base_directory();
    let projects_root = base_dir.join("CV_Projects");

    if !projects_root.exists() {
        return Ok(Vec::new());
    }

    let mut list = Vec::new();
    if let Ok(entries) = fs::read_dir(projects_root) {
        for entry in entries.flatten() {
            if let Ok(file_type) = entry.file_type() {
                if file_type.is_dir() {
                    let folder_path = entry.path();
                    let project_json = folder_path.join("project.json");
                    if project_json.exists() {
                        let name = entry.file_name().to_string_lossy().to_string();
                        let updated_at = if let Ok(meta) = fs::metadata(&project_json) {
                            if let Ok(modified) = meta.modified() {
                                format!("{:?}", modified)
                            } else {
                                "N/A".to_string()
                            }
                        } else {
                            "N/A".to_string()
                        };
                        let has_assets = folder_path.join("assets").exists();

                        list.push(ProjectSummary {
                            name,
                            folder_path: folder_path.to_string_lossy().to_string(),
                            updated_at,
                            has_assets,
                        });
                    }
                }
            }
        }
    }

    Ok(list)
}

#[tauri::command]
fn open_project_folder(folder_path: String) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        let _ = Command::new("explorer").arg(&folder_path).spawn();
        Ok(())
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = folder_path;
        Ok(())
    }
}

#[tauri::command]
fn get_projects_root_dir() -> String {
    let base_dir = get_base_directory();
    base_dir.join("CV_Projects").to_string_lossy().to_string()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            save_cv_project,
            load_cv_project,
            list_saved_cv_projects,
            open_project_folder,
            get_projects_root_dir,
            get_system_fonts
        ])
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
