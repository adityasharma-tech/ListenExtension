import { app, BrowserWindow, ipcMain } from "electron";
import dgram from "dgram";

let win;

// --- UDP Server ---
const server = dgram.createSocket("udp4");

function createUDPServer() {
  server.on("listening", () => {
    const addr = server.address();
    console.log(`UDP server listening on ${addr.address}:${addr.port}`);
  });

  server.on("message", (msg, rinfo) => {
    try {
      const data = JSON.parse(msg.toString());
      console.log("UDP received:", data);

      if (data.command === "play") toggleAudioPlay();
      else if (data.command === "change_url") changeUrl(data.data);
      else if (data.command === "back_to_start") backToStart();
    } catch (err) {
      console.error("Invalid UDP message:", err);
    }
  });

  server.bind(5476, "0.0.0.0");
}

// --- UDP Send from Renderer ---
ipcMain.on("send-udp", (event, message) => {
  const targetIP = message.data || "127.0.0.1";
  const data = Buffer.from(JSON.stringify(message));

  server.send(data, 5476, targetIP, (err) => {
    if (err) console.error("UDP send error:", err);
    else console.log("UDP message sent to", targetIP, ":", message);
  });
});

// --- UDP Command Handlers ---
function toggleAudioPlay() {
  if (win) win.webContents.send("udp-command", { command: "play" });
}

function changeUrl(url) {
  if (win) win.webContents.send("udp-command", { command: "change_url", data: url });
}

function backToStart() {
  if (win) win.webContents.send("udp-command", { command: "back_to_start" });
}

// --- Create Window ---
function createWindow() {
  win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webviewTag: true,
    },
  });

  win.loadFile("index.html");
  createUDPServer();
}

app.whenReady().then(createWindow);
