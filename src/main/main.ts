import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import url from 'url';
import fs from 'fs';

// Detecta se o ambiente é de desenvolvimento
const isDev = process.env.NODE_ENV !== 'production';
const dataFilePath = path.join(app.getPath('userData'), 'app-data.json');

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
    // Limpa os dados da tabela da sessão anterior para garantir um início limpo.
    console.log('Aplicação pronta. Limpando dados da sessão anterior...');
    const data = readData();
    data['geometricPropsTable'] = []; // Define a tabela como um array vazio
    data['combinationsSummaryTable'] = []; // Limpa também a tabela de combinações
    writeData(data);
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

function readData() {
    try {
        // Lê o arquivo de forma síncrona.
        return JSON.parse(fs.readFileSync(dataFilePath, 'utf-8'));
    } catch (error) {
        // Se o arquivo não existir ou for inválido, retorna um objeto vazio.
        return {};
    }
}

function writeData(data: any) {
    // Escreve o arquivo de forma síncrona.
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
}

// IPC handler para obter um valor do "store"
ipcMain.handle('get-store-value', (event, key: string) => {
    return readData()[key];
});

// IPC handler para definir um valor no "store" e notificar outras janelas
ipcMain.on('set-store-value-and-notify', (event, key: string, value: any) => {
    // 1. Salva o valor no store
    const data = readData();
    data[key] = value;
    writeData(data);

    // 2. Itera sobre todas as janelas abertas e envia uma notificação de atualização.
    // Isso mantém todas as janelas sincronizadas.
    BrowserWindow.getAllWindows().forEach(win => {
        // Evita enviar a notificação de volta para a janela que originou o evento.
        if (win.webContents.id !== event.sender.id) {
            win.webContents.send('store-updated', key);
        }
    });
});