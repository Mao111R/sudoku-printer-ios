const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      preload: path.join(__dirname, 'preload.js')
    },
    title: '数独生成工具'
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 计算区域尺寸
function calculateRegionSize(size) {
  if (size === 3) return { width: 2, height: 2 };
  if (size === 4) return { width: 2, height: 2 };
  if (size === 5) return { width: 2, height: 2 };
  if (size === 6) return { width: 3, height: 2 };
  if (size === 7) return { width: 3, height: 2 };
  if (size === 8) return { width: 4, height: 2 };
  if (size === 9) return { width: 3, height: 3 };
  if (size === 10) return { width: 5, height: 2 };
  return { width: Math.ceil(Math.sqrt(size)), height: Math.ceil(Math.sqrt(size)) };
}

// 生成HTML内容用于PDF导出
function generatePDFHTML(data) {
  const { type, title, size, puzzles } = data;
  const regionSize = calculateRegionSize(size);

  let content = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Microsoft YaHei', Arial, sans-serif;
          padding: 15px 20px;
          background: white;
        }
        .title {
          text-align: center;
          color: #333;
          margin-bottom: 20px;
          font-size: 24px;
          font-weight: bold;
        }
        .puzzles-row {
          display: flex;
          justify-content: space-between;
          gap: 30px;
          margin-bottom: 25px;
          page-break-inside: avoid;
        }
        .puzzle-wrapper {
          flex: 1;
          min-width: 0;
        }
        .sudoku-header {
          margin-bottom: 12px;
          text-align: center;
        }
        .puzzle-title {
          color: #667eea;
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .puzzle-info {
          color: #666;
          font-size: 12px;
        }
        .sudoku-grid {
          display: grid;
          gap: 2px;
          background: #333;
          padding: 2px;
          border-radius: 6px;
          width: 100%;
        }
        .cell {
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: ${Math.max(12, 20 - size)}px;
          font-weight: bold;
          background: white;
          border-radius: 2px;
          min-height: ${Math.max(25, 40 - size * 1.5)}px;
        }
        .cell.given {
          color: #667eea;
        }
        .cell.solution-answer {
          color: #f39c12;
          font-weight: bold;
        }
        .cell.empty {
          background: #f8f9fa;
        }
      </style>
    </head>
    <body>
      <div class="title">${title} - ${size}x${size}</div>
  `;

  // 将数独两两分组
  for (let i = 0; i < puzzles.length; i += 2) {
    const puzzle1 = puzzles[i];
    const puzzle2 = puzzles[i + 1];

    content += `<div class="puzzles-row">`;

    // 第一个数独
    content += generatePuzzleHTML(puzzle1, size, regionSize, type);

    // 第二个数独（如果存在）
    if (puzzle2) {
      content += generatePuzzleHTML(puzzle2, size, regionSize, type);
    }

    content += `</div>`;
  }

  content += `
    </body>
    </html>
  `;

  return content;
}

// 生成单个数独的HTML
function generatePuzzleHTML(data, size, regionSize, type) {
  const puzzle = data.puzzle;
  const solution = data.solution;
  const difficulty = data.difficulty || '中等';

  let html = `
    <div class="puzzle-wrapper">
      <div class="sudoku-header">
        <div class="puzzle-title">数独题目 ${data.number}</div>
        <div class="puzzle-info">尺寸: ${size}x${size} ${type === 'puzzle' ? '| 难度: ' + difficulty : '| 已填写答案'}</div>
      </div>
      <div class="sudoku-grid" style="grid-template-columns: repeat(${size}, 1fr);">
  `;

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const puzzleValue = puzzle[i][j];
      const solutionValue = solution[i][j];

      let cellClass;
      let displayValue;
      let borderStyle = '';

      // 添加区域边框
      if ((j + 1) % regionSize.width === 0 && j < size - 1) {
        borderStyle = 'border-right: 2px solid #667eea;';
      }
      if ((i + 1) % regionSize.height === 0 && i < size - 1) {
        borderStyle += 'border-bottom: 2px solid #667eea;';
      }

      if (puzzleValue !== 0) {
        // 题目给定的数字
        cellClass = 'given';
        displayValue = puzzleValue;
      } else if (type === 'answer' && solutionValue !== 0) {
        // 显示答案（黄色）
        cellClass = 'solution-answer';
        displayValue = solutionValue;
      } else {
        // 空格
        cellClass = 'empty';
        displayValue = '';
      }

      html += `<div class="cell ${cellClass}" style="${borderStyle}">${displayValue}</div>`;
    }
  }

  html += `
      </div>
    </div>
  `;

  return html;
}

// 处理PDF导出请求
ipcMain.handle('export-pdf', async (event, data) => {
  const { type, size } = data;

  // 生成文件名
  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const title = type === 'puzzle' ? '数独题目' : '数独答案';
  const defaultFileName = `${title}_${size}x${size}_${timestamp}.pdf`;

  // 让用户选择保存位置
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: path.join(app.getPath('documents'), defaultFileName),
    filters: [
      { name: 'PDF文件', extensions: ['pdf'] },
      { name: '所有文件', extensions: ['*'] }
    ],
    properties: ['createDirectory']
  });

  if (result.canceled) {
    return { success: false, message: '已取消导出' };
  }

  try {
    // 生成临时HTML文件
    const htmlContent = generatePDFHTML(data);
    const tempHtmlPath = path.join(app.getPath('temp'), `sudoku_temp_${Date.now()}.html`);
    fs.writeFileSync(tempHtmlPath, htmlContent, 'utf-8');

    // 创建一个隐藏窗口来渲染HTML并导出PDF
    const pdfWindow = new BrowserWindow({
      show: false,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false
      },
      width: 800,
      height: 1200
    });

    // 先绑定事件监听器，再加载文件
    let loadCompleted = false;
    const loadPromise = new Promise((resolve) => {
      const handler = () => {
        pdfWindow.webContents.removeListener('did-finish-load', handler);
        if (!loadCompleted) {
          loadCompleted = true;
          resolve();
        }
      };
      pdfWindow.webContents.on('did-finish-load', handler);
    });

    await pdfWindow.loadFile(tempHtmlPath);

    // 等待页面加载完成，最多等待5秒
    await Promise.race([
      loadPromise,
      new Promise(resolve => setTimeout(resolve, 5000))
    ]);

    // 再额外等待确保渲染完成
    await new Promise(resolve => setTimeout(resolve, 1500));

    // 导出PDF
    const pdfData = await pdfWindow.webContents.printToPDF({
      pageSize: 'A4',
      printBackground: true,
      marginsType: 0,
      landscape: false
    });

    // 保存PDF文件
    fs.writeFileSync(result.filePath, pdfData);

    // 关闭窗口并删除临时文件
    pdfWindow.close();
    fs.unlinkSync(tempHtmlPath);

    return { success: true, message: 'PDF导出成功！', path: result.filePath };

  } catch (error) {
    return { success: false, message: `导出失败: ${error.message}` };
  }
});
