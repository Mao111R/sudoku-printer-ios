// 数独生成器 - 支持3x3到10x10
class SudokuGenerator {
  constructor(size = 5) {
    this.size = size;
  }

  setSize(size) {
    this.size = size;
  }

  // 生成完整的数独解
  generateSolution() {
    const grid = Array(this.size).fill(null).map(() => Array(this.size).fill(0));
    this.fillGrid(grid);
    return grid;
  }

  fillGrid(grid) {
    const emptySpot = this.findEmpty(grid);
    if (!emptySpot) return true;

    const [row, col] = emptySpot;
    const numbers = this.shuffleArray(Array.from({ length: this.size }, (_, i) => i + 1));

    for (const num of numbers) {
      if (this.isValid(grid, row, col, num)) {
        grid[row][col] = num;
        if (this.fillGrid(grid)) return true;
        grid[row][col] = 0;
      }
    }
    return false;
  }

  findEmpty(grid) {
    for (let i = 0; i < this.size; i++) {
      for (let j = 0; j < this.size; j++) {
        if (grid[i][j] === 0) return [i, j];
      }
    }
    return null;
  }

  isValid(grid, row, col, num) {
    // 检查行
    for (let j = 0; j < this.size; j++) {
      if (grid[row][j] === num) return false;
    }

    // 检查列
    for (let i = 0; i < this.size; i++) {
      if (grid[i][col] === num) return false;
    }

    // 检查区域（根据尺寸动态计算）
    // 对于3x3的小网格，跳过区域检查（因为行和列已经保证了唯一性）
    if (this.size <= 3) {
      return true;
    }

    const regionSize = this.calculateRegionSize();
    const regionRow = Math.floor(row / regionSize.height);
    const regionCol = Math.floor(col / regionSize.width);

    for (let i = 0; i < regionSize.height; i++) {
      for (let j = 0; j < regionSize.width; j++) {
        const r = regionRow * regionSize.height + i;
        const c = regionCol * regionSize.width + j;
        if (r < this.size && c < this.size && grid[r][c] === num) return false;
      }
    }

    return true;
  }

  // 计算区域尺寸
  calculateRegionSize() {
    const size = this.size;
    if (size === 3) return { width: 3, height: 3 }; // 3x3整个网格作为一个区域
    if (size === 4) return { width: 2, height: 2 };
    if (size === 5) return { width: 2, height: 2 };
    if (size === 6) return { width: 3, height: 2 };
    if (size === 7) return { width: 3, height: 2 };
    if (size === 8) return { width: 4, height: 2 };
    if (size === 9) return { width: 3, height: 3 };
    if (size === 10) return { width: 5, height: 2 };
    return { width: Math.ceil(Math.sqrt(size)), height: Math.ceil(Math.sqrt(size)) };
  }

  // 挖洞生成题目（移除一些数字）
  createPuzzle(solution, difficulty = 'medium') {
    const puzzle = solution.map(row => [...row]);

    // 根据尺寸和难度计算要移除的数字数量
    const totalCells = this.size * this.size;

    // 对于小尺寸数独，调整难度以确保有足够的提示数字
    let difficultyMultiplier = {
      'easy': 0.3,
      'medium': 0.5,
      'hard': 0.65
    }[difficulty] || 0.5;

    // 对于3x3和4x4的小尺寸数独，保留更多数字
    if (this.size <= 4) {
      difficultyMultiplier = {
        'easy': 0.2,
        'medium': 0.35,
        'hard': 0.5
      }[difficulty] || 0.35;
    }

    const removeCount = Math.floor(totalCells * difficultyMultiplier);

    let removed = 0;
    const attempts = removeCount * 3;

    const positions = [];
    for (let i = 0; i < this.size; i++) {
      for (let j = 0; j < this.size; j++) {
        positions.push([i, j]);
      }
    }

    // 随机打乱位置
    for (let i = positions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }

    for (let i = 0; i < positions.length && removed < removeCount; i++) {
      const [row, col] = positions[i];
      if (puzzle[row][col] !== 0) {
        puzzle[row][col] = 0;
        removed++;
      }
    }

    return puzzle;
  }

  shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}

// UI控制器
class SudokuUI {
  constructor() {
    this.generator = new SudokuGenerator();
    this.puzzles = [];
    this.solutionVisible = false;
    this.userInputs = [];
    this.zoomScale = 1.0;
    this.initElements();
    this.bindEvents();
    this.generateNew();
  }

  initElements() {
    this.gridElement = document.getElementById('sudoku-grid');
    this.solutionSection = document.getElementById('solution-section');
    this.solutionElement = document.getElementById('solution-grid');
    this.generateBtn = document.getElementById('generate-btn');
    this.showSolutionBtn = document.getElementById('show-solution-btn');
    this.exportPuzzleBtn = document.getElementById('export-puzzle-btn');
    this.exportSolutionBtn = document.getElementById('export-solution-btn');
    this.difficultySelect = document.getElementById('difficulty');
    this.sizeSelect = document.getElementById('size');
    this.countSelect = document.getElementById('count');
    this.zoomInBtn = document.getElementById('zoom-in-btn');
    this.zoomOutBtn = document.getElementById('zoom-out-btn');
    this.zoomResetBtn = document.getElementById('zoom-reset-btn');
  }

  bindEvents() {
    if (this.generateBtn) {
      this.generateBtn.addEventListener('click', () => this.generateNew());
    }
    if (this.showSolutionBtn) {
      this.showSolutionBtn.addEventListener('click', () => this.toggleSolution());
    }
    if (this.exportPuzzleBtn) {
      this.exportPuzzleBtn.addEventListener('click', () => this.exportPDF('puzzle'));
    }
    if (this.exportSolutionBtn) {
      this.exportSolutionBtn.addEventListener('click', () => this.exportPDF('answer'));
    }
    if (this.zoomInBtn) {
      this.zoomInBtn.addEventListener('click', () => this.zoomIn());
    }
    if (this.zoomOutBtn) {
      this.zoomOutBtn.addEventListener('click', () => this.zoomOut());
    }
    if (this.zoomResetBtn) {
      this.zoomResetBtn.addEventListener('click', () => this.zoomReset());
    }

    // 滚轮缩放
    this.gridElement.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });

    // 使用事件委托处理输入框事件 - 只绑定一次，不会因为重新渲染而失效
    this.gridElement.addEventListener('input', (e) => {
      const target = e.target;
      if (target && target.tagName === 'INPUT' && target.classList.contains('cell')) {
        this.handleCellInput(e);
      }
    });

    this.gridElement.addEventListener('keydown', (e) => {
      const target = e.target;
      if (target && target.tagName === 'INPUT' && target.classList.contains('cell')) {
        this.handleCellKeydown(e);
      }
    });
  }

  zoomIn() {
    this.zoomScale = Math.min(Math.round((this.zoomScale + 0.1) * 10) / 10, 1.3);
    this.updateZoomDisplay();
  }

  zoomOut() {
    this.zoomScale = Math.max(Math.round((this.zoomScale - 0.1) * 10) / 10, 0.5);
    this.updateZoomDisplay();
  }

  zoomReset() {
    this.zoomScale = 1.0;
    this.updateZoomDisplay();
  }

  handleWheel(event) {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      const delta = event.deltaY > 0 ? -0.1 : 0.1;
      this.zoomScale = Math.max(0.5, Math.min(1.3, this.zoomScale + delta));
      this.zoomScale = Math.round(this.zoomScale * 10) / 10; // 保留一位小数
      this.updateZoomDisplay();
    }
  }

  updateZoomDisplay() {
    const zoomPercent = Math.round(this.zoomScale * 100);
    const zoomDisplay = document.getElementById('zoom-display');

    const grids = this.gridElement.querySelectorAll('.sudoku-grid');
    grids.forEach(grid => {
      // 重置单元格样式
      const cells = grid.querySelectorAll('.cell');
      cells.forEach(cell => {
        cell.style.minHeight = '';
        cell.style.width = '';
        cell.style.fontSize = '';
      });

      // 使用 transform scale 实现等比缩放
      grid.style.transform = `scale(${this.zoomScale})`;
      grid.style.transformOrigin = 'center center';
    });

    if (zoomDisplay) {
      zoomDisplay.textContent = zoomPercent + '%';
    }
  }

  getBaseMaxWidth(size) {
    if (size <= 5) return 400;
    if (size <= 7) return 480;
    if (size <= 9) return 540;
    return 600;
  }

  generateNew() {
    const size = parseInt(this.sizeSelect.value);
    let count = 5; // 默认值
    if (this.countSelect && this.countSelect.value) {
      count = parseInt(this.countSelect.value);
    }
    const difficulty = this.difficultySelect.value;

    this.generator.setSize(size);
    this.puzzles = [];
    this.userInputs = [];
    this.solutionVisible = false;
    this.updateSolutionButton();

    for (let i = 0; i < count; i++) {
      const solution = this.generator.generateSolution();
      const puzzle = this.generator.createPuzzle(solution, difficulty);

      // 调试：检查3x3数独的生成
      if (size === 3) {
        console.log(`3x3数独 #${i+1}:`, {
          solution: solution,
          puzzle: puzzle,
          hasNumbers: puzzle.some(row => row.some(cell => cell !== 0))
        });
      }

      this.puzzles.push({
        puzzle,
        solution,
        number: i + 1,
        size,
        difficulty
      });
      // 初始化用户输入网格
      const inputGrid = Array(size).fill(null).map(() => Array(size).fill(null));
      this.userInputs.push(inputGrid);
    }

    this.renderPuzzles();
  }

  renderPuzzles() {
    let puzzleHTML = '';

    this.puzzles.forEach((data, index) => {
      puzzleHTML += `
        <div class="sudoku-container ${index > 0 ? 'page-break' : ''}" data-index="${index}">
          <div class="sudoku-header">
            <h3>数独题目 ${data.number}</h3>
            <div class="sudoku-info">
              尺寸: ${data.size}x${data.size} |
              难度: ${this.difficultySelect.options[this.difficultySelect.selectedIndex].text}
            </div>
          </div>
          ${this.renderGrid(data.puzzle, data.solution, data.size, this.solutionVisible, index)}
        </div>
      `;
    });

    this.gridElement.innerHTML = puzzleHTML;
    this.solutionElement.innerHTML = '';
    // 事件委托已在初始化时绑定，不需要每次重新绑定
    this.updateZoomDisplay();
  }

  renderGrid(puzzle, solution, size, showAnswer, puzzleIndex) {
    const regionSize = this.generator.calculateRegionSize();
    let gridHTML = `<div class="sudoku-grid" style="grid-template-columns: repeat(${size}, 1fr);" data-size="${size}" data-puzzle-index="${puzzleIndex}">`;

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const puzzleValue = puzzle[i][j];
        const solutionValue = solution[i][j];
        const userInput = this.userInputs[puzzleIndex]?.[i]?.[j];

        // 确定显示的内容和样式
        let cellClass;
        let displayValue = '';
        let isEditable = false;

        if (puzzleValue !== 0) {
          // 题目给定的数字
          cellClass = 'given';
          displayValue = puzzleValue.toString();
        } else if (showAnswer && solutionValue !== 0) {
          // 显示答案时，显示答案（黄色），隐藏用户输入
          cellClass = 'solution-answer';
          displayValue = solutionValue.toString();
        } else if (userInput !== null && userInput !== undefined && userInput !== '') {
          // 隐藏答案时，显示用户输入的数字（黑色）
          cellClass = 'user-input';
          displayValue = userInput.toString();
          isEditable = true;
        } else {
          // 空格（可编辑）
          cellClass = 'empty';
          displayValue = '';
          isEditable = true;
        }

        // 不添加区域边框
        const borderStyle = '';

        if (isEditable) {
          gridHTML += `<input type="text" class="cell ${cellClass}" style="${borderStyle}"
                   value="${displayValue}"
                   data-row="${i}"
                   data-col="${j}"
                   data-puzzle-index="${puzzleIndex}"
                   maxlength="${size.toString().length}"
                   inputmode="numeric" />`;
        } else {
          gridHTML += `<div class="cell ${cellClass}" style="${borderStyle}">${displayValue}</div>`;
        }
      }
    }
    gridHTML += '</div>';
    return `<div class="sudoku-grid-wrapper">${gridHTML}</div>`;
  }

  handleCellInput(event) {
    const input = event.target;
    const row = parseInt(input.dataset.row);
    const col = parseInt(input.dataset.col);
    const puzzleIndex = parseInt(input.dataset.puzzleIndex);
    const size = this.puzzles[puzzleIndex].size;
    let value = input.value.trim();

    // 验证输入：只允许1到size的数字
    if (value !== '') {
      const num = parseInt(value);
      if (isNaN(num) || num < 1 || num > size) {
        // 无效输入，清空
        input.value = '';
        value = '';
      } else {
        // 有效输入，更新值
        input.value = num.toString();
        value = num.toString();
      }
    }

    // 更新用户输入状态
    if (!this.userInputs[puzzleIndex]) {
      this.userInputs[puzzleIndex] = Array(size).fill(null).map(() => Array(size).fill(null));
    }
    this.userInputs[puzzleIndex][row][col] = value === '' ? null : parseInt(value);

    // 如果填完所有格子，进行验证
    this.validatePuzzle(puzzleIndex);
  }

  handleCellKeydown(event) {
    const input = event.target;
    const row = parseInt(input.dataset.row);
    const col = parseInt(input.dataset.col);
    const puzzleIndex = parseInt(input.dataset.puzzleIndex);
    const size = this.puzzles[puzzleIndex].size;

    // Delete或Backspace删除输入
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      input.value = '';
      this.userInputs[puzzleIndex][row][col] = null;

      // 移除验证状态
      const grid = input.closest('.sudoku-grid');
      grid.classList.remove('validation-correct', 'validation-error');
      return;
    }

    // 方向键导航
    let newRow = row;
    let newCol = col;

    switch (event.key) {
      case 'ArrowUp':
        newRow = Math.max(0, row - 1);
        event.preventDefault();
        break;
      case 'ArrowDown':
        newRow = Math.min(size - 1, row + 1);
        event.preventDefault();
        break;
      case 'ArrowLeft':
        newCol = Math.max(0, col - 1);
        event.preventDefault();
        break;
      case 'ArrowRight':
        newCol = Math.min(size - 1, col + 1);
        event.preventDefault();
        break;
      default:
        return;
    }

    // 移动焦点到目标单元格
    const grid = input.closest('.sudoku-grid');
    const targetInput = grid.querySelector(`input[data-row="${newRow}"][data-col="${newCol}"][data-puzzle-index="${puzzleIndex}"]`);
    if (targetInput) {
      targetInput.focus();
      targetInput.select();
    }
  }

  validatePuzzle(puzzleIndex) {
    const puzzle = this.puzzles[puzzleIndex];
    const size = puzzle.size;
    const userInputGrid = this.userInputs[puzzleIndex];

    // 检查是否所有格子都已填写
    let allFilled = true;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (puzzle.puzzle[i][j] === 0 && (userInputGrid[i][j] === null || userInputGrid[i][j] === undefined)) {
          allFilled = false;
          break;
        }
      }
      if (!allFilled) break;
    }

    if (!allFilled) return;

    // 所有格子已填写，检查答案是否正确
    const isValid = this.checkSolutionValid(puzzleIndex);
    const grid = this.gridElement.querySelector(`.sudoku-grid[data-puzzle-index="${puzzleIndex}"]`);

    if (grid) {
      grid.classList.remove('validation-correct', 'validation-error');
      if (isValid) {
        grid.classList.add('validation-correct');
      } else {
        grid.classList.add('validation-error');
      }
    }
  }

  checkSolutionValid(puzzleIndex) {
    const puzzle = this.puzzles[puzzleIndex];
    const size = puzzle.size;
    const puzzleGrid = puzzle.puzzle;
    const userInputGrid = this.userInputs[puzzleIndex];

    // 先检查所有格子是否都已填写
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const value = puzzleGrid[i][j] !== 0 ? puzzleGrid[i][j] : userInputGrid?.[i]?.[j];
        if (value === null || value === undefined || value === '') {
          return false; // 有未填写的格子
        }
      }
    }

    // 构建完整网格
    const fullGrid = Array(size).fill(null).map(() => Array(size).fill(0));
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (puzzleGrid[i][j] !== 0) {
          fullGrid[i][j] = puzzleGrid[i][j];
        } else {
          fullGrid[i][j] = userInputGrid[i][j];
        }
      }
    }

    // 验证每一行
    for (let i = 0; i < size; i++) {
      if (!this.isValidSet(fullGrid[i], size)) return false;
    }

    // 验证每一列
    for (let j = 0; j < size; j++) {
      const column = [];
      for (let i = 0; i < size; i++) {
        column.push(fullGrid[i][j]);
      }
      if (!this.isValidSet(column, size)) return false;
    }

    // 对于3x3及更小的网格，不需要验证区域（行和列已足够）
    if (size <= 3) {
      return true;
    }

    // 验证每个区域
    const regionSize = this.generator.calculateRegionSize();
    const regionRows = Math.ceil(size / regionSize.height);
    const regionCols = Math.ceil(size / regionSize.width);

    for (let rr = 0; rr < regionRows; rr++) {
      for (let rc = 0; rc < regionCols; rc++) {
        const region = [];
        for (let i = 0; i < regionSize.height; i++) {
          for (let j = 0; j < regionSize.width; j++) {
            const r = rr * regionSize.height + i;
            const c = rc * regionSize.width + j;
            if (r < size && c < size) {
              region.push(fullGrid[r][c]);
            }
          }
        }
        if (!this.isValidSet(region, size)) return false;
      }
    }

    return true;
  }

  isValidSet(set, size) {
    // 检查数组是否包含1到size的所有数字，且无重复
    const seen = new Set();
    for (const num of set) {
      // 检查值是否有效
      if (num === null || num === undefined || num < 1 || num > size) {
        return false;
      }
      // 检查是否重复
      if (seen.has(num)) {
        return false;
      }
      seen.add(num);
    }
    // 检查是否包含所有数字
    return seen.size === size;
  }

  toggleSolution() {
    this.solutionVisible = !this.solutionVisible;
    this.updateSolutionButton();
    this.renderPuzzles();

    // 如果显示答案，在控制台输出提示（避免 alert 阻塞）
    if (this.solutionVisible) {
      console.log('💡 提示：数独可能有多种解法，显示的答案仅供参考。只要符合数独规则（行、列、区域无重复），你的答案就是正确的！');
      // 不再使用 alert，避免阻塞和焦点问题
    }
  }

  updateSolutionButton() {
    this.showSolutionBtn.textContent = this.solutionVisible ? '🙈 隐藏答案(仅供参考)' : '👁️ 显示答案(仅供参考)';
  }

  async exportPDF(type) {
    try {
      if (!this.puzzles || this.puzzles.length === 0) {
        alert('请先生成数独题目！');
        return;
      }

      const title = type === 'puzzle' ? '数独题目' : '数独答案';
      const result = await window.electronAPI.exportPDF({
        type,
        title,
        size: parseInt(this.sizeSelect.value),
        puzzles: this.puzzles
      });

      if (result.success) {
        alert(`${title} PDF导出成功！\n保存位置: ${result.path}`);
      } else {
        alert(`导出失败: ${result.message}`);
      }
    } catch (error) {
      alert(`导出出错: ${error.message}`);
    }
  }
}

// 初始化数量下拉选项（1-50）
function initCountSelect() {
  const countSelect = document.getElementById('count');
  if (!countSelect) {
    console.error('count select element not found!');
    return;
  }
  countSelect.innerHTML = ''; // 清空现有选项
  for (let i = 1; i <= 50; i++) {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = i + '道';
    if (i === 5) option.selected = true;
    countSelect.appendChild(option);
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, initializing...');
  initCountSelect();
  console.log('count select initialized');
  new SudokuUI();
  console.log('SudokuUI created');
});
