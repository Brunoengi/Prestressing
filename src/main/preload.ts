import { contextBridge, ipcRenderer } from 'electron';

// Expõe a função 'openNewWindow' para o processo de renderização de forma segura.
contextBridge.exposeInMainWorld('electronAPI', {
  // A função envia uma mensagem 'open-new-window' para o processo principal com o nome da página.
  openNewWindow: (pageName: string) => ipcRenderer.send('open-new-window', pageName),
});