import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import url from 'url';

// Detecta se o ambiente é de desenvolvimento
const isDev = process.env.NODE_ENV !== 'production';

// Função reutilizável para criar janelas
function createWindow(pageName: string, width = 1200, height = 800) {
    const newWindow = new BrowserWindow({
        width,
        height,
        webPreferences: {
            // Aponta para o script de preload compilado
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    // Constrói a URL baseada no ambiente (dev vs prod)
    const pageUrl = isDev
        ? `http://localhost:3000/${pageName}`
        : url.format({
              pathname: path.join(__dirname, `../../out/${pageName}.html`),
              protocol: 'file:',
              slashes: true,
          });

    newWindow.loadURL(pageUrl);

    if (isDev) {
        newWindow.webContents.openDevTools();
    }
}

app.on('ready', () => {
    // Cria a janela principal, carregando a página inicial (index)
    createWindow('');
});

// Ouve o evento do renderer e cria a nova janela
ipcMain.on('open-new-window', (event, pageName: string) => {
    createWindow(pageName, 800, 600); // Cria uma janela menor para a página secundária
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow('');
    }
});