const { app, BrowserWindow, dialog } = require('electron');
const http = require('http');
const path = require('path');

// Запускаем API и раздачу собранного frontend через один локальный сервер.
require('./server/app.js');

function waitForServer(url, attempts = 40) {
  return new Promise((resolve, reject) => {
    const check = (remaining) => {
      const request = http.get(url, (response) => {
        response.resume();
        resolve();
      });
      request.on('error', () => {
        if (remaining <= 1) {
          reject(new Error('Локальный сервер не запустился. Проверьте зависимости и базу данных.'));
          return;
        }
        setTimeout(() => check(remaining - 1), 500);
      });
      request.setTimeout(1000, () => request.destroy());
    };
    check(attempts);
  });
}

async function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 360,
    minHeight: 600,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  try {
    await waitForServer('http://127.0.0.1:3001/');
    await win.loadURL('http://127.0.0.1:3001/');
  } catch (error) {
    console.error(error);
    dialog.showErrorBox('Ошибка запуска', error.message);
    app.quit();
  }
}

app.whenReady().then(createWindow);
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
