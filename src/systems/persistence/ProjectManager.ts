import { ISubsystem } from '../../types/system';
import { stateManager } from '../core/StateManager';
import { eventBus } from '../core/EventBus';
import { t } from '../i18n/I18nManager';
import JSZip from 'jszip';

interface AssetData {
  name: string;
  base64_content: string;
}

export interface ProjectSummary {
  name: string;
  folder_path: string;
  updated_at: string;
  has_assets: boolean;
}

export class ProjectManager implements ISubsystem {
  readonly id = 'persistence-system';
  readonly name = 'Project Persistence & File System Engine';

  private static instance: ProjectManager;
  private isTauriAvailable = false;

  private constructor() {
    this.checkTauriAvailability();
  }

  public static getInstance(): ProjectManager {
    if (!ProjectManager.instance) {
      ProjectManager.instance = new ProjectManager();
    }
    return ProjectManager.instance;
  }

  public init(): void {
    console.log(`[ProjectManager] Initialized. Tauri native mode: ${this.isTauriAvailable}`);
  }

  private checkTauriAvailability(): void {
    this.isTauriAvailable = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
  }

  /**
   * Save current CV Project.
   * If Tauri is active, creates a directory next to the executable containing project.json, content.json, assets.
   * If in browser, downloads a ZIP bundle with identical directory contents.
   */
  public async saveProject(customName?: string): Promise<{ success: boolean; path: string; message: string }> {
    const project = stateManager.getProject();
    const content = stateManager.getContent();

    const projectName = customName || project.name || 'CV_Du_An_Moi';
    project.name = projectName;
    project.updatedAt = new Date().toISOString();

    const projectJson = JSON.stringify(project, null, 2);
    const contentJson = JSON.stringify(content, null, 2);

    // Extract assets (e.g. avatar base64 image if present)
    const assets: AssetData[] = [];
    if (content.personal.avatarUrl && content.personal.avatarUrl.startsWith('data:image')) {
      assets.push({
        name: 'avatar.png',
        base64_content: content.personal.avatarUrl,
      });
    }

    if (this.isTauriAvailable) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const res: any = await invoke('save_cv_project', {
          payload: {
            project_name: projectName,
            project_json: projectJson,
            content_json: contentJson,
            assets,
          },
        });

        eventBus.emit('state:project-saved', { name: projectName, folderPath: res.folder_path });
        eventBus.emit('ui:notification', {
          message: t('persist.savedNative', { path: res.folder_path }),
          type: 'success',
        });

        return {
          success: true,
          path: res.folder_path,
          message: res.message,
        };
      } catch (err: any) {
        console.error('Tauri save_cv_project failed:', err);
        eventBus.emit('ui:notification', {
          message: t('persist.saveNativeError', { error: String(err) }),
          type: 'error',
        });
        throw err;
      }
    } else {
      // Browser Web Fallback: Create and download ZIP bundle
      try {
        const zip = new JSZip();
        const rootFolder = zip.folder(projectName) || zip;
        rootFolder.file('project.json', projectJson);
        rootFolder.file('content.json', contentJson);
        rootFolder.file(
          'README.txt',
          t('persist.zipReadme', { name: projectName })
        );

        if (assets.length > 0) {
          const assetsFolder = rootFolder.folder('assets');
          assets.forEach((a) => {
            const data = a.base64_content.replace(/^data:image\/[a-z]+;base64,/, '');
            assetsFolder?.file(a.name, data, { base64: true });
          });
        }

        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${projectName}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        eventBus.emit('ui:notification', {
          message: t('persist.zipDownloaded', { name: projectName }),
          type: 'success',
        });

        return {
          success: true,
          path: `${projectName}.zip`,
          message: t('persist.zipDownloaded', { name: projectName }),
        };
      } catch (err: any) {
        console.error('Web zip export error:', err);
        throw err;
      }
    }
  }

  /**
   * List all saved projects in the CV_Projects directory (Tauri Native).
   */
  public async listSavedProjects(): Promise<ProjectSummary[]> {
    if (this.isTauriAvailable) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const list: ProjectSummary[] = await invoke('list_saved_cv_projects');
        return list;
      } catch (e) {
        console.warn('Failed to list saved projects:', e);
        return [];
      }
    }
    return [];
  }

  /**
   * Load project from folder path (Tauri Native) or parsed data.
   */
  public async loadProjectFromPath(folderPath: string): Promise<boolean> {
    if (this.isTauriAvailable) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const res: any = await invoke('load_cv_project', { folderPath });

        const project = JSON.parse(res.project_json);
        const content = res.content_json ? JSON.parse(res.content_json) : stateManager.getContent();

        // Restore any loaded assets
        if (res.assets && res.assets.length > 0) {
          const avatarAsset = res.assets.find((a: any) => a.name.includes('avatar'));
          if (avatarAsset && content.personal) {
            content.personal.avatarUrl = `data:image/png;base64,${avatarAsset.base64_content}`;
          }
        }

        stateManager.loadProjectAndContent(project, content);
        eventBus.emit('ui:notification', {
          message: t('persist.openedNative', { name: project.name }),
          type: 'success',
        });
        return true;
      } catch (err: any) {
        console.error('Failed to load project from path:', err);
        eventBus.emit('ui:notification', {
          message: t('persist.openNativeError', { error: String(err) }),
          type: 'error',
        });
        return false;
      }
    }
    return false;
  }

  /**
   * Open project directory in Windows Explorer (Tauri Native).
   */
  public async openInExplorer(folderPath: string): Promise<void> {
    if (this.isTauriAvailable) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('open_project_folder', { folderPath });
      } catch (e) {
        console.warn('Cannot open explorer:', e);
      }
    }
  }

  /**
   * Load project from uploaded ZIP file or JSON file.
   */
  public async loadFromZipFile(file: File): Promise<boolean> {
    try {
      const zip = await JSZip.loadAsync(file);
      let projectJsonStr: string | null = null;
      let contentJsonStr: string | null = null;

      // Scan zip files
      for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
        if (relativePath.endsWith('project.json')) {
          projectJsonStr = await zipEntry.async('string');
        } else if (relativePath.endsWith('content.json')) {
          contentJsonStr = await zipEntry.async('string');
        }
      }

      if (!projectJsonStr) {
        throw new Error(t('persist.zipInvalid'));
      }

      const project = JSON.parse(projectJsonStr);
      const content = contentJsonStr ? JSON.parse(contentJsonStr) : stateManager.getContent();

      stateManager.loadProjectAndContent(project, content);
      eventBus.emit('ui:notification', {
        message: t('persist.openedZip', { name: file.name }),
        type: 'success',
      });
      return true;
    } catch (err: any) {
      console.error('Error opening zip project:', err);
      eventBus.emit('ui:notification', {
        message: t('persist.openFileError', { error: err.message }),
        type: 'error',
      });
      return false;
    }
  }
}

export const projectManager = ProjectManager.getInstance();
