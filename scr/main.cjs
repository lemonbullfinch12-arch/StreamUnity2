const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const { OBSWebSocket } = require("obs-websocket-js");

let win;
const obs = new OBSWebSocket();
let obsConnected = false;

function createWindow() {
  win = new BrowserWindow({
    width: 1500, height: 940, minWidth: 1120, minHeight: 720,
    backgroundColor: "#111318",
    title: "StreamUnity",
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false }
  });
  if (!app.isPackaged) win.loadURL("http://127.0.0.1:5173");
  else win.loadFile(path.join(__dirname, "../dist/index.html"));
}
app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle("obs:connect", async (_event, { address, password }) => {
  try {
    await obs.connect(address || "ws://127.0.0.1:4455", password || undefined);
    obsConnected = true;
    const version = await obs.call("GetVersion");
    return { ok: true, obsVersion: version.obsVersion, platform: version.platform };
  } catch (e) { obsConnected = false; return { ok: false, error: e.message }; }
});
ipcMain.handle("obs:status", async () => ({ connected: obsConnected }));
ipcMain.handle("obs:scenes", async () => {
  if (!obsConnected) throw new Error("Сначала подключитесь к OBS");
  const list = await obs.call("GetSceneList");
  const current = await obs.call("GetCurrentProgramScene");
  return list.scenes.map(s => ({ name: s.sceneName, current: s.sceneName === current.currentProgramSceneName }));
});
ipcMain.handle("obs:set-scene", async (_e, name) => {
  if (!obsConnected) throw new Error("Нет подключения к OBS");
  await obs.call("SetCurrentProgramScene", { sceneName: name });
  return { ok: true };
});
ipcMain.handle("obs:stream", async (_e, action) => {
  if (!obsConnected) throw new Error("Нет подключения к OBS");
  await obs.call(action === "start" ? "StartStream" : "StopStream");
  return { ok: true };
});
ipcMain.handle("app:version", () => app.getVersion());
