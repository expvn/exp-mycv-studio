import './styles/main.css';

import { eventBus } from './systems/core/EventBus';
import { systemKernel } from './systems/core/SystemKernel';
import { historyManager } from './systems/history/HistoryManager';
import { themeManager } from './systems/theme/ThemeManager';
import { canvasEngine } from './systems/canvas/CanvasEngine';
import { layoutEngine } from './systems/layout/LayoutEngine';
import { toolManager } from './systems/tools/ToolManager';
import { projectManager } from './systems/persistence/ProjectManager';
import { exportEngine } from './systems/export/ExportEngine';
import { i18nManager, t } from './systems/i18n/I18nManager';

import { TopNavbar } from './ui/TopNavbar';
import { RibbonToolbar } from './ui/RibbonToolbar';
import { LeftSidebar } from './ui/LeftSidebar';
import { CanvasView } from './ui/CanvasView';
import { RightInspector } from './ui/RightInspector';
import { ModalDialogs } from './ui/ModalDialogs';

async function bootstrapApp() {
  console.log('[App] Starting EXP MyCV Studio v1.9.1...');

  // Automatically maximize Tauri desktop window if running inside Tauri
  try {
    const { getCurrentWindow } = await import('@tauri-apps/api/window');
    const win = getCurrentWindow();
    if (win) {
      await win.maximize();
    }
  } catch {
    // Gracefully ignore when running in web browser mode
  }

  // 1. Register subsystems to the System of Systems Kernel
  systemKernel
    .register(i18nManager)
    .register(historyManager)
    .register(themeManager)
    .register(canvasEngine)
    .register(layoutEngine)
    .register(toolManager)
    .register(projectManager)
    .register(exportEngine);

  // 2. Initialize all subsystems
  await systemKernel.bootstrap();

  // 3. Mount UI Layout
  const appContainer = document.getElementById('app');
  if (!appContainer) {
    console.error('Root #app container not found');
    return;
  }

  appContainer.innerHTML = '';

  const topNavbar = new TopNavbar();
  const ribbonToolbar = new RibbonToolbar();

  const workspace = document.createElement('div');
  workspace.className = 'app-workspace';

  const leftSidebar = new LeftSidebar();
  const canvasView = new CanvasView();
  const rightInspector = new RightInspector();
  const modalDialogs = new ModalDialogs();

  // Floating expand button for left sidebar
  const expandLeftBtn = document.createElement('button');
  expandLeftBtn.id = 'btn-expand-sidebar';
  expandLeftBtn.className = 'workspace-edge-toggle edge-toggle-left';
  const updateFloatingToggleLabels = () => {
    expandLeftBtn.title = t('app.toolsBtnTooltip');
    expandLeftBtn.innerHTML = `<i class="fa-solid fa-chevron-right"></i><span>${t('app.toolsBtn')}</span>`;
    expandRightBtn.title = t('app.propsBtnTooltip');
    expandRightBtn.innerHTML = `<span>${t('app.propsBtn')}</span><i class="fa-solid fa-chevron-left"></i>`;
  };
  expandLeftBtn.addEventListener('click', () => leftSidebar.expand());

  // Floating expand button for right inspector
  const expandRightBtn = document.createElement('button');
  expandRightBtn.id = 'btn-expand-inspector';
  expandRightBtn.className = 'workspace-edge-toggle edge-toggle-right';
  expandRightBtn.addEventListener('click', () => rightInspector.expand());

  updateFloatingToggleLabels();

  eventBus.on('i18n:language-changed', () => {
    updateFloatingToggleLabels();
  });

  eventBus.on('ui:left-panel-toggled', ({ collapsed }) => {
    if (collapsed) {
      expandLeftBtn.classList.add('visible');
    } else {
      expandLeftBtn.classList.remove('visible');
    }
  });

  eventBus.on('ui:right-panel-toggled', ({ collapsed }) => {
    if (collapsed) {
      expandRightBtn.classList.add('visible');
    } else {
      expandRightBtn.classList.remove('visible');
    }
  });

  workspace.appendChild(leftSidebar.getElement());
  workspace.appendChild(canvasView.getElement());
  workspace.appendChild(rightInspector.getElement());
  workspace.appendChild(expandLeftBtn);
  workspace.appendChild(expandRightBtn);

  appContainer.appendChild(topNavbar.getElement());
  appContainer.appendChild(ribbonToolbar.getElement());
  appContainer.appendChild(workspace);
  appContainer.appendChild(modalDialogs.getElement());

  // 4. Initial viewport fit after layout settles
  setTimeout(() => {
    canvasEngine.fitToScreen();
  }, 250);

  console.log('[App] EXP MyCV Studio v1.9.1 initialized and ready.');
}

document.addEventListener('DOMContentLoaded', bootstrapApp);
