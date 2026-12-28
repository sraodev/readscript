const { contextBridge, ipcRenderer } = require('electron');

const SESSION_FLAG = '--readscript-session=';
const sessionArgument = process.argv.find((argument) => argument.startsWith(SESSION_FLAG));

/** Subscribes to messages from the app; returns the function that unsubscribes. */
const on = (channel) => (callback) => {
  const listener = (_event, value) => callback(value);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

// The typed description of this object is in apps/web/src/lib/mac/bridge.ts.
contextBridge.exposeInMainWorld('readscript', {
  settings: {
    get: () => ipcRenderer.sendSync('settings:get'),
    set: (patch) => ipcRenderer.send('settings:set', patch),
    subscribe: on('settings:changed'),
  },
  loginItem: {
    get: () => ipcRenderer.invoke('login-item:get'),
    set: (openAtLogin) => ipcRenderer.invoke('login-item:set', openAtLogin),
  },
  scripts: {
    onCommand: on('scripts:command'),
    showMenu: () => ipcRenderer.send('scripts:menu'),
    confirmDelete: (title) => ipcRenderer.invoke('scripts:confirm-delete', title),
    exportText: (title, content) => ipcRenderer.invoke('scripts:export', title, content),
    onRequest: (answer) => {
      const stop = on('scripts:request')(({ id, request }) => ipcRenderer.send(`scripts:reply:${id}`, answer(request)));
      ipcRenderer.send('scripts:listening');
      return stop;
    },
  },
  aiApps: {
    copySetup: (target) => ipcRenderer.send('ai-apps:copy-setup', target),
  },
  session: {
    info: sessionArgument ? JSON.parse(decodeURIComponent(sessionArgument.slice(SESSION_FLAG.length))) : null,
    toggle: () => ipcRenderer.send('session:toggle'),
    close: (reason) => ipcRenderer.send('session:close', reason),
    report: (phase) => ipcRenderer.send('session:phase', phase),
    setHover: (inside) => ipcRenderer.send('session:hover', inside),
    onCommand: on('session:command'),
  },
  remote: {
    link: () => ipcRenderer.invoke('remote:link'),
    copyLink: () => ipcRenderer.send('remote:copy-link'),
  },
  recording: {
    start: (title) => ipcRenderer.invoke('recording:start', title),
    write: (video) => ipcRenderer.invoke('recording:write', video),
    finish: () => ipcRenderer.send('recording:finish'),
    onStop: on('recording:stop'),
  },
  voice: {
    start: () => ipcRenderer.send('voice:start'),
    stop: () => ipcRenderer.send('voice:stop'),
    onEvent: on('voice:event'),
  },
});
