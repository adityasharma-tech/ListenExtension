import { app, BrowserWindow, ipcMain } from 'electron';
import dgram from 'dgram';

let win;

const server = dgram.createSocket('udp4');

ipcMain.on('send-udp', (event, message) => {
  const data = Buffer.from(JSON.stringify(message));
  console.log(message);
  server.send(data, 5476, message.data, (err) => {
    if (err) console.error('UDP send error:', err);
    else console.log('UDP message sent:', message);
  });
});

function toogleAudioPlay() {
    win.webContents.send('udp-command', { command: 'play' });
}

function changeUrl(url) {
    win.webContents.send('udp-command', { command: 'change_url', data: url });
}

function backToStart(){
    win.webContents.send('udp-command', { command: 'back_to_start' });
}


function createUDPServer() {

  server.on('listening', () => {
    const address = server.address();
    console.log(`UDP server listening on ${address.address}:${address.port}`);
  });

  server.on('message', (msg, rinfo) => {
    const data = JSON.parse(msg.toString());

    if(data.command == 'play'){
        toogleAudioPlay();
    } else if (data.command == 'change_url') {
        console.log(data.data);
        changeUrl(data.data);
    } else if (data.command == 'back_to_start') {
        backToStart();
    }
  });

  server.bind(5476, '0.0.0.0');
}

const createWindow = () => {
  win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webviewTag: true
    },
  })

  win.loadFile('index.html')
  createUDPServer()
}

app.whenReady().then(() => {
  createWindow()
})