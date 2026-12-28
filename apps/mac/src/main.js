const path = require('node:path');
const { pathToFileURL } = require('node:url');
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  dialog,
  globalShortcut,
  ipcMain,
  net,
  powerSaveBlocker,
  protocol,
  screen,
  session,
} = require('electron');
const { askForVoice, listen, readNotches } = require('./helper');
const { placeIsland, placeScreen } = require('./layout');
const { rendererFile } = require('./renderer-files');
const { createSettings } = require('./settings');

const ORIGIN = 'app://readscript';
const RENDERER = app.isPackaged
  ? path.join(process.resourcesPath, 'renderer')
  : path.join(__dirname, '../../web/out-mac');
const HELPER = app.isPackaged
  ? path.join(process.resourcesPath, 'ReadScriptHelper')
  : path.join(__dirname, '../build/ReadScriptHelper');

// The screens are a static export that starts from inline scripts, so those are allowed.
// The only outside address a screen may reach is Google Docs, for "Google Docs link".
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "connect-src 'self' https://docs.google.com https://*.googleusercontent.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const SHORTCUTS = {
  toggle: 'Control+Shift+Space',
  slower: 'Control+Shift+-',
  faster: 'Control+Shift+=',
  // What presentation clickers and foot pedals send.
  clickerNext: 'PageDown',
  clickerBack: 'PageUp',
};

let settings;
let notches = [];
let tray;
let mainWindow = null;
let settingsWindow = null;
let sessionWindow = null;
let sessionPhase = null;
let openingSession = false;
let stopListening = null;
let keepAwake = null;

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

async function serveRenderer(request) {
  const url = new URL(request.url);
  const file = url.host === 'readscript' ? rendererFile(RENDERER, url.pathname) : null;
  if (!file) return new Response('Not found', { status: 404 });
  const response = await net.fetch(pathToFileURL(file).toString());
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  return new Response(response.body, { status: response.status, headers });
}

function webPreferences(sessionInfo) {
  return {
    preload: path.join(__dirname, 'preload.js'),
    contextIsolation: true,
    sandbox: true,
    nodeIntegration: false,
    // The Island keeps scrolling while another app is in front.
    backgroundThrottling: !sessionInfo,
    additionalArguments: sessionInfo
      ? [`--readscript-session=${encodeURIComponent(JSON.stringify(sessionInfo))}`]
      : [],
  };
}

function showMainWindow() {
  if (mainWindow) {
    mainWindow.show();
    return mainWindow;
  }
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 760,
    minHeight: 480,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 20, y: 22 },
    backgroundColor: '#0C0C0E',
    show: false,
    webPreferences: webPreferences(),
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
  mainWindow.loadURL(`${ORIGIN}/mac`);
  return mainWindow;
}

function showSettings() {
  if (settingsWindow) {
    settingsWindow.show();
    return;
  }
  settingsWindow = new BrowserWindow({
    width: 480,
    height: 340,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 20, y: 20 },
    backgroundColor: '#0C0C0E',
    show: false,
    webPreferences: webPreferences(),
  });
  settingsWindow.once('ready-to-show', () => settingsWindow.show());
  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
  settingsWindow.loadURL(`${ORIGIN}/mac/settings`);
}

/** File menu commands act on the script window, once it has loaded. */
function commandScripts(command) {
  const window = showMainWindow();
  if (!window.webContents.isLoading()) window.webContents.send('scripts:command', command);
}

// ---- Reading session: the Island, full screen or glass window ----

function commandSession(command) {
  sessionWindow?.webContents.send('session:command', command);
}

/** Starts reading the current script, or pauses and resumes if it is already up. */
async function toggleSession() {
  if (sessionWindow) {
    commandSession('toggle');
    return;
  }
  if (openingSession) return;
  openingSession = true;
  // Asked before the window opens: full screen would cover macOS's question.
  if (settings.get().voice) await askForVoice(HELPER);
  openSession();
  openingSession = false;
}

function openSession() {
  const { mode } = settings.get();
  const displays = screen.getAllDisplays();
  const primaryId = screen.getPrimaryDisplay().id;
  const island = mode === 'island';
  const pointerDisplay = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const { notch, bounds } = island
    ? placeIsland(displays, primaryId, notches)
    : { notch: null, bounds: placeScreen(displays, primaryId, mode, pointerDisplay.id) };

  const window = new BrowserWindow({
    ...bounds,
    // A panel can float over full-screen apps, and takes clicks and keys without making
    // ReadScript the active app, which macOS may refuse when another app is in front.
    type: 'panel',
    frame: false,
    resizable: false,
    movable: false,
    hasShadow: false,
    // macOS moves ordinary windows below the menu bar; this lets the script cover it.
    enableLargerThanScreen: true,
    show: false,
    ...(island ? { transparent: true, focusable: false } : { backgroundColor: '#000000' }),
    webPreferences: webPreferences({ mode, notch }),
  });
  window.setAlwaysOnTop(true, 'screen-saver');
  window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
  // Clicks pass through to the app underneath until the pointer is on the Island itself.
  if (island) window.setIgnoreMouseEvents(true, { forward: true });
  window.once('ready-to-show', () => {
    if (island) window.showInactive();
    else window.show();
    window.setBounds(bounds);
  });

  sessionWindow = window;
  window.on('closed', endSession);
  window.loadURL(`${ORIGIN}/mac/${island ? 'island' : 'screen'}`);
  keepAwake = powerSaveBlocker.start('prevent-display-sleep');
  registerSessionShortcuts();
}

function endSession() {
  sessionWindow = null;
  stopVoice();
  powerSaveBlocker.stop(keepAwake);
  setSessionPhase(null);
  registerSessionShortcuts();
}

function setSessionPhase(phase) {
  sessionPhase = phase;
  tray.setContextMenu(trayMenu());
}

function stopVoice() {
  stopListening?.();
  stopListening = null;
}

// ---- Shortcuts, menus and the menu bar item ----

function registerShortcut(accelerator, action) {
  if (!globalShortcut.register(accelerator, action)) {
    console.error(`Another app already uses ${accelerator}; the menu bar item still works.`);
  }
}

/** Slower, Faster and the clicker keys are taken from other apps only while a script is up. */
function registerSessionShortcuts() {
  const { slower, faster, clickerNext, clickerBack } = SHORTCUTS;
  for (const accelerator of [slower, faster, clickerNext, clickerBack]) globalShortcut.unregister(accelerator);
  if (!sessionWindow) return;
  registerShortcut(slower, () => commandSession('slower'));
  registerShortcut(faster, () => commandSession('faster'));
  if (settings.get().clicker) {
    registerShortcut(clickerNext, () => commandSession('toggle'));
    registerShortcut(clickerBack, () => commandSession('back'));
  }
}

function trayMenu() {
  const reading = sessionPhase === 'reading' || sessionPhase === 'countdown';
  return Menu.buildFromTemplate([
    { label: reading ? 'Pause' : 'Start', accelerator: SHORTCUTS.toggle, click: toggleSession },
    { label: 'Slower', accelerator: SHORTCUTS.slower, enabled: !!sessionWindow, click: () => commandSession('slower') },
    { label: 'Faster', accelerator: 'Control+Shift+Plus', enabled: !!sessionWindow, click: () => commandSession('faster') },
    { type: 'separator' },
    { label: 'Open ReadScript', click: showMainWindow },
    { label: 'Settings…', accelerator: 'Command+,', click: showSettings },
    { label: 'Quit', accelerator: 'Command+Q', role: 'quit' },
  ]);
}

function applicationMenu() {
  return Menu.buildFromTemplate([
    {
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { label: 'Settings…', accelerator: 'Command+,', click: showSettings },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'File',
      submenu: [
        { label: 'New Script', accelerator: 'Command+N', click: () => commandScripts('new') },
        { type: 'separator' },
        { label: 'Delete Script', accelerator: 'Command+Backspace', click: () => commandScripts('delete') },
        { type: 'separator' },
        { role: 'close' },
      ],
    },
    { role: 'editMenu' },
    { role: 'windowMenu' },
  ]);
}

// ---- Messages from the screens ----

const fromSession = (event) => event.sender === sessionWindow?.webContents;

function handleMessages() {
  ipcMain.on('settings:get', (event) => {
    event.returnValue = settings.get();
  });
  ipcMain.on('settings:set', (_event, patch) => {
    const next = settings.set(patch);
    for (const window of BrowserWindow.getAllWindows()) window.webContents.send('settings:changed', next);
    registerSessionShortcuts();
  });

  ipcMain.handle('login-item:get', () => app.getLoginItemSettings().openAtLogin);
  ipcMain.handle('login-item:set', (_event, openAtLogin) => {
    app.setLoginItemSettings({ openAtLogin });
    // Read it back: macOS can refuse, and the switch should show what is true.
    return app.getLoginItemSettings().openAtLogin;
  });

  ipcMain.on('scripts:menu', (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    Menu.buildFromTemplate([
      { label: 'Delete', click: () => event.sender.send('scripts:command', 'delete') },
    ]).popup({ window });
  });
  ipcMain.handle('scripts:confirm-delete', async (event, title) => {
    const { response } = await dialog.showMessageBox(BrowserWindow.fromWebContents(event.sender), {
      type: 'warning',
      message: `Delete “${title}”?`,
      detail: 'You can’t undo this.',
      buttons: ['Delete', 'Cancel'],
      defaultId: 1,
      cancelId: 1,
    });
    return response === 0;
  });

  ipcMain.on('session:toggle', toggleSession);
  ipcMain.on('session:close', (event, reason) => {
    if (!fromSession(event)) return;
    sessionWindow.close();
    // Nothing to read yet, so show where a script is written.
    if (reason === 'empty') showMainWindow();
  });
  ipcMain.on('session:phase', (event, phase) => {
    if (fromSession(event)) setSessionPhase(phase);
  });
  ipcMain.on('session:hover', (event, inside) => {
    if (fromSession(event)) sessionWindow.setIgnoreMouseEvents(!inside, { forward: true });
  });

  ipcMain.on('voice:start', (event) => {
    if (!fromSession(event)) return;
    stopVoice();
    const target = event.sender;
    stopListening = listen(HELPER, (voiceEvent) => {
      if (!target.isDestroyed()) target.send('voice:event', voiceEvent);
    });
  });
  ipcMain.on('voice:stop', (event) => {
    if (fromSession(event)) stopVoice();
  });
}

async function refreshNotches() {
  notches = await readNotches(HELPER);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', showMainWindow);
  // The app stays in the menu bar when its windows are closed.
  app.on('window-all-closed', () => {});
  app.on('activate', showMainWindow);
  app.on('will-quit', stopVoice);
  app.on('web-contents-created', (_event, contents) => {
    // The screens never open other windows or leave the app's own pages.
    contents.setWindowOpenHandler(() => ({ action: 'deny' }));
    contents.on('will-navigate', (event, url) => {
      if (!url.startsWith(`${ORIGIN}/`)) event.preventDefault();
    });
  });

  app.whenReady().then(async () => {
    settings = createSettings(path.join(app.getPath('userData'), 'settings.json'));
    protocol.handle('app', serveRenderer);
    // The microphone is used by the helper, so the screens themselves need no permissions.
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, allow) => allow(false));
    handleMessages();
    await refreshNotches();
    screen.on('display-added', refreshNotches);
    screen.on('display-removed', refreshNotches);

    Menu.setApplicationMenu(applicationMenu());
    tray = new Tray(path.join(__dirname, '../assets/trayTemplate.png'));
    tray.setContextMenu(trayMenu());
    registerShortcut(SHORTCUTS.toggle, toggleSession);
    showMainWindow();
  });
}
