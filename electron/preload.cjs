const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("streamunity", {
  connectOBS: (config) => ipcRenderer.invoke("obs:connect", config),
  obsStatus: () => ipcRenderer.invoke("obs:status"),
  getScenes: () => ipcRenderer.invoke("obs:scenes"),
  setScene: (name) => ipcRenderer.invoke("obs:set-scene", name),
  stream: (action) => ipcRenderer.invoke("obs:stream", action),
  version: () => ipcRenderer.invoke("app:version")
});
