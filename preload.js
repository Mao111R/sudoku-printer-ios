const { ipcRenderer } = require('electron');

// 由于contextIsolation: false，直接暴露到window
window.electronAPI = {
  exportPDF: (data) => ipcRenderer.invoke('export-pdf', data)
};
