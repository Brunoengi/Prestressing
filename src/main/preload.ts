import { contextBridge, ipcRenderer } from 'electron';

// Expõe métodos protegidos que permitem que o processo de renderização
// use o ipcRenderer sem expor o objeto inteiro.
contextBridge.exposeInMainWorld('electronAPI', {
  // Renderer para Main (para abrir nova janela)
  openNewWindow: (pageName: string) => ipcRenderer.send('open-new-window', pageName),

  // Renderer para Main (unidirecional com notificação para outras janelas)
  setStoreValueAndNotify: (key: string, value: any) => ipcRenderer.send('set-store-value-and-notify', key, value),

  // Renderer para Main (bidirecional)
  getStoreValue: (key: string): Promise<any> => ipcRenderer.invoke('get-store-value', key),

  // Main para Renderer (para ouvir eventos, se necessário no futuro)
  on: (channel: string, callback: (event: Electron.IpcRendererEvent, ...args: any[]) => void) => {
    ipcRenderer.on(channel, callback);
  },

  // Função para remover um listener específico
  removeListener: (channel: string, callback: (event: Electron.IpcRendererEvent, ...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, callback);
  },
});