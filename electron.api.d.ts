/**
 * This makes the API exposed in the preload script available to the renderer process
 * with type safety.
 */
export interface IElectronAPI {
  openNewWindow: (pageName: string) => void;
  setStoreValueAndNotify: (key: string, value: any) => void;
  getStoreValue: (key: string) => Promise<any>;
  on: (channel: string, callback: (event: Electron.IpcRendererEvent, ...args: any[]) => void) => void;
  removeListener: (channel: string, callback: (event: Electron.IpcRendererEvent, ...args: any[]) => void) => void;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}