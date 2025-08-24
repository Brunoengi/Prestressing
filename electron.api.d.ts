/**
 * This makes the API exposed in the preload script available to the renderer process
 * with type safety.
 */
export interface IElectronAPI {
  getStoreValue: (key: string) => Promise<any>;
  setStoreValue: (key: string, value: any) => void;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}