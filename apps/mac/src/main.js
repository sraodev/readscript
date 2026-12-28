const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  clipboard,
  dialog,
  globalShortcut,
  ipcMain,
  net,
  powerSaveBlocker,
  protocol,
  screen,
  session,
  shell,
  systemPreferences,
} = require('electron');
const { serveScripts, setupFor } = require('./ai-apps');
const { askForVoice, drawQrCode, listen, readNotches } = require('./helper');
const { placeIsland, placeScreen } = require('./layout');
const { openRecording } = require('./recording');
const { localAddress, serveRemote } = require('./remote');
const { rendererFile } = require('./renderer-files');
const { createSettings } = require('./settings');

const ORIGIN = 'app://readscript';
const RENDERER = app.isPackaged
  ? path.join(process.resourcesPath, 'renderer')
  : path.join(__dirname, '../../web/out-mac');
const HELPER = app.isPackaged
  ? path.join(process.resourcesPath, 'ReadScriptHelper')
  : path.join(__dirname, '../build', process.arch, 'ReadScriptHelper');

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
  previousSection: 'Control+Shift+[',
  nextSection: 'Control+Shift+]',
  // What presentation clickers and foot pedals send.
  clickerNext: 'PageDown',
  clickerBack: 'PageUp',
};

const REMOTE_PORT = 7368;
const LAST_VIDEO_MS = 5000;

let settings;
let notches = [];
let tray;
let mainWindow = null;
let mainWindowListening = null;
let lastRequest = 0;
let settingsWindow = null;
let sessionWindow = null;
let sessionIsland = false;
let sessionPhase = null;
let openingSession = false;
let stopListening = null;
let keepAwake = null;
let remote = null;
let recording = null;
let quitting = false;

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

/** The window that keeps the scripts. AI apps need it too, so it can be open without being shown. */
function openMainWindow() {
  if (mainWindow) return mainWindow;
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
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
  mainWindowListening = new Promise((resolve) => mainWindow.webContents.ipc.once('scripts:listening', resolve));
  mainWindow.loadURL(`${ORIGIN}/mac`);
  return mainWindow;
}

function showMainWindow() {
  const alreadyOpen = !!mainWindow;
  const window = openMainWindow();
  if (alreadyOpen) window.show();
  else window.once('ready-to-show', () => window.show());
  return window;
}

function showSettings() {
  if (settingsWindow) {
    settingsWindow.show();
    return;
  }
  settingsWindow = new BrowserWindow({
    width: 480,
    height: 720,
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

// ---- AI apps ----

async function askMainWindow(request) {
  const { webContents } = openMainWindow();
  await mainWindowListening;
  const id = ++lastRequest;
  return new Promise((resolve) => {
    webContents.ipc.once(`scripts:reply:${id}`, (_event, reply) => resolve(reply));
    webContents.send('scripts:request', { id, request });
  });
}

async function answerAiApp(request) {
  if (!settings.get().aiApps) {
    return { error: 'AI apps may not use the scripts yet. To allow it, open Settings in ReadScript and turn on "Let AI apps use my scripts".' };
  }
  const starting = request.tool === 'start_script';
  if (starting && (sessionWindow || openingSession)) return { error: 'A script is already on the screen.' };
  const reply = await askMainWindow(request);
  if (starting && reply.text) toggleSession();
  return reply;
}

// ---- Remote control from a phone ----

function stopRemote() {
  remote?.server.then((server) => server.close(), () => {});
  remote = null;
}

function commandFromPhone(command) {
  if (command !== 'toggle') return commandSession(command);
  // Someone who copied the code from the Wi-Fi must not be able to turn the camera on.
  if (!sessionWindow && settings.get().record) return false;
  return toggleSession();
}

/**
 * The link for the phone. The remote starts here, when its code is first shown, so nothing listens before that.
 * It listens on the local network only, and starts again with a new code when this Mac's address has changed.
 */
async function remoteLink() {
  if (!settings.get().remote) return { problem: 'The remote is off.' };
  const address = localAddress();
  if (!address) return { problem: 'Connect this Mac to a network first, then turn this on again.' };
  if (remote?.address !== address) {
    stopRemote();
    const token = crypto.randomBytes(16).toString('hex');
    const server = serveRemote({
      token,
      host: address,
      port: REMOTE_PORT,
      getPhase: () => sessionPhase,
      onCommand: commandFromPhone,
    });
    remote = { address, token, server };
  }
  const { token, server } = remote;
  try {
    const { port } = await server;
    const link = `http://${address}:${port}/#${token}`;
    return { link, picture: await drawQrCode(HELPER, link) };
  } catch (error) {
    console.error('Could not start the remote:', error.message);
    stopRemote();
    return { problem: 'The remote could not be started. Turn it off and on again.' };
  }
}

// ---- Video ----

function startRecording(title) {
  try {
    recording = openRecording(path.join(app.getPath('videos'), 'ReadScript'), title);
    return null;
  } catch (error) {
    console.error('Could not create the video:', error.message);
    return 'The video can’t be saved in your Movies folder, so this isn’t recorded.';
  }
}

function writeRecording(video) {
  try {
    recording?.write(Buffer.from(video));
    return null;
  } catch (error) {
    console.error('Could not write the video:', error.message);
    return 'The video stopped here, because it can’t be saved. Is the disk full?';
  }
}

function finishRecording() {
  if (!recording) return;
  const file = recording.end();
  recording = null;
  if (quitting) app.quit();
  else if (file) shell.showItemInFolder(file);
}

/** Keeps the window until the last of the video is in the file. */
function closeAfterRecording(event) {
  if (!recording) return;
  event.preventDefault();
  const window = sessionWindow;
  window.hide();
  window.webContents.send('recording:stop');
  const close = () => {
    clearTimeout(tooLong);
    ipcMain.off('recording:finish', close);
    finishRecording();
    if (!window.isDestroyed()) window.destroy();
  };
  // If the screen has crashed, what is in the file already has to do.
  const tooLong = setTimeout(close, LAST_VIDEO_MS);
  ipcMain.once('recording:finish', close);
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
  if (settings.get().record) {
    // A refusal is reported by the screen, when it finds no camera to use.
    await systemPreferences.askForMediaAccess('camera');
    await systemPreferences.askForMediaAccess('microphone');
  }
  openSession();
  openingSession = false;
}

function openSession() {
  const { mode, record, hideIsland } = settings.get();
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
    webPreferences: webPreferences({ mode, notch, record }),
  });
  if (island) window.setContentProtection(hideIsland);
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
  sessionIsland = island;
  window.on('close', closeAfterRecording);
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

/** All but Start are taken from other apps only while a script is up. */
function registerSessionShortcuts() {
  const { toggle, clickerNext, clickerBack, ...commands } = SHORTCUTS;
  for (const accelerator of [clickerNext, clickerBack, ...Object.values(commands)]) globalShortcut.unregister(accelerator);
  if (!sessionWindow) return;
  for (const [command, accelerator] of Object.entries(commands)) {
    registerShortcut(accelerator, () => commandSession(command));
  }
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
    { label: 'Previous Section', accelerator: SHORTCUTS.previousSection, enabled: !!sessionWindow, click: () => commandSession('previousSection') },
    { label: 'Next Section', accelerator: SHORTCUTS.nextSection, enabled: !!sessionWindow, click: () => commandSession('nextSection') },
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
        { label: 'Export as Text…', accelerator: 'Command+E', click: () => commandScripts('export') },
        { type: 'separator' },
        { label: 'Delete Script', accelerator: 'Command+Backspace', click: () => commandScripts('delete') },
        { label: 'Search Scripts', accelerator: 'Command+F', click: () => commandScripts('find') },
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
    if (sessionWindow && sessionIsland) sessionWindow.setContentProtection(next.hideIsland);
    registerSessionShortcuts();
    if (!next.remote) stopRemote();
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
      { label: 'Export as Text…', click: () => event.sender.send('scripts:command', 'export') },
      { type: 'separator' },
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
  ipcMain.handle('scripts:export', async (event, title, content) => {
    const { canceled, filePath } = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender), {
      // A file name cannot hold these.
      defaultPath: `${title.replace(/[/:]/g, '-')}.txt`,
    });
    if (canceled) return null;
    try {
      await fs.promises.writeFile(filePath, content);
      return null;
    } catch (error) {
      console.error('Could not export:', error.message);
      return 'The file could not be saved there. Try another folder.';
    }
  });
  ipcMain.on('ai-apps:copy-setup', (_event, target) => clipboard.writeText(setupFor(target, HELPER)));

  ipcMain.handle('remote:link', remoteLink);
  ipcMain.on('remote:copy-link', async () => {
    const { link } = await remoteLink();
    if (link) clipboard.writeText(link);
  });

  ipcMain.handle('recording:start', (event, title) => (fromSession(event) ? startRecording(title) : null));
  ipcMain.handle('recording:write', (event, video) => (fromSession(event) ? writeRecording(video) : null));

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
  app.on('before-quit', () => {
    quitting = true;
  });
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
    // Only filming the speaker needs a permission. Follow my voice listens in the helper.
    session.defaultSession.setPermissionRequestHandler((contents, permission, allow) =>
      allow(permission === 'media' && settings.get().record && contents === sessionWindow?.webContents),
    );
    handleMessages();
    await refreshNotches();
    screen.on('display-added', refreshNotches);
    screen.on('display-removed', refreshNotches);

    Menu.setApplicationMenu(applicationMenu());
    tray = new Tray(path.join(__dirname, '../assets/trayTemplate.png'));
    tray.setContextMenu(trayMenu());
    registerShortcut(SHORTCUTS.toggle, toggleSession);
    serveScripts(path.join(app.getPath('userData'), 'scripts.sock'), answerAiApp);
    // The helper opens the app like this when an AI app needs it, and the person did not ask for a window.
    if (!process.argv.includes('--background')) showMainWindow();
  });
}
