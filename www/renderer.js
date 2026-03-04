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
    if (size === 3) return { width: 3, height: 3 };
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

    // 键盘相关元素
    this.keypad = document.getElementById('number-keypad');
    this.keypadButtons = document.getElementById('keypad-buttons');
    this.keypadClear = document.getElementById('keypad-clear');
    this.selectedCell = null; // 当前选中的格子

    // 胜利画面元素
    this.victoryScreen = document.getElementById('victory-screen');
    this.victoryTitle = document.getElementById('victory-title');
    this.victoryMessage = document.getElementById('victory-message');
    this.victoryEndBtn = document.getElementById('victory-end-btn');
    this.victoryNextBtn = document.getElementById('victory-next-btn');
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

    // 自定义键盘事件
    this.gridElement.addEventListener('click', (e) => {
      const target = e.target;
      if (target && target.tagName === 'INPUT' && target.classList.contains('cell')) {
        this.handleCellClick(e);
      }
    });

    // 键盘按钮事件（事件委托）
    this.keypadButtons.addEventListener('click', (e) => {
      if (e.target.classList.contains('keypad-btn')) {
        this.handleKeypadClick(e);
      }
    });

    // 清除按钮
    if (this.keypadClear) {
      this.keypadClear.addEventListener('click', () => this.handleClear());
    }

    // 胜利画面按钮
    if (this.victoryEndBtn) {
      this.victoryEndBtn.addEventListener('click', () => this.handleVictoryEnd());
    }
    if (this.victoryNextBtn) {
      this.victoryNextBtn.addEventListener('click', () => this.handleVictoryNext());
    }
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
      this.zoomScale = Math.round(this.zoomScale * 10) / 10;
      this.updateZoomDisplay();
    }
  }

  updateZoomDisplay() {
    const zoomPercent = Math.round(this.zoomScale * 100);
    const zoomDisplay = document.getElementById('zoom-display');

    const grids = this.gridElement.querySelectorAll('.sudoku-grid');
    grids.forEach(grid => {
      const cells = grid.querySelectorAll('.cell');
      cells.forEach(cell => {
        cell.style.minHeight = '';
        cell.style.width = '';
        cell.style.fontSize = '';
      });

      grid.style.transform = `scale(${this.zoomScale})`;
      grid.style.transformOrigin = 'center center';
    });

    if (zoomDisplay) {
      zoomDisplay.textContent = zoomPercent + '%';
    }
  }

  generateNew() {
    const size = parseInt(this.sizeSelect.value);
    let count = 5;
    if (this.countSelect && this.countSelect.value) {
      count = parseInt(this.countSelect.value);
    }
    const difficulty = this.difficultySelect.value;

    this.generator.setSize(size);
    this.puzzles = [];
    this.userInputs = [];
    this.solutionVisible = false;
    this.updateSolutionButton();

    // 生成自定义键盘
    this.generateKeypad(size);

    for (let i = 0; i < count; i++) {
      const solution = this.generator.generateSolution();
      const puzzle = this.generator.createPuzzle(solution, difficulty);

      this.puzzles.push({
        puzzle,
        solution,
        number: i + 1,
        size,
        difficulty
      });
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

        let cellClass;
        let displayValue = '';
        let isEditable = false;

        if (puzzleValue !== 0) {
          cellClass = 'given';
          displayValue = puzzleValue.toString();
        } else if (showAnswer && solutionValue !== 0) {
          cellClass = 'solution-answer';
          displayValue = solutionValue.toString();
        } else if (userInput !== null && userInput !== undefined && userInput !== '') {
          cellClass = 'user-input';
          displayValue = userInput.toString();
          isEditable = true;
        } else {
          cellClass = 'empty';
          displayValue = '';
          isEditable = true;
        }

        const borderStyle = '';

        if (isEditable) {
          gridHTML += `<input type="text" class="cell ${cellClass}" style="${borderStyle}"
                   value="${displayValue}"
                   data-row="${i}"
                   data-col="${j}"
                   data-puzzle-index="${puzzleIndex}"
                   readonly
                   autocomplete="off"
                   autocorrect="off"
                   autocapitalize="off"
                   spellcheck="false" />`;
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
    const puzzle = this.puzzles[puzzleIndex];
    const size = puzzle.size;
    let value = input.value.trim();

    console.log('=== Input Debug ===');
    console.log('Raw value:', input.value);
    console.log('Trimmed value:', value);
    console.log('Size:', size);
    console.log('Row:', row, 'Col:', col);

    // 处理输入 - 只取最后一个字符（覆盖之前的数字）
    if (value !== '') {
      const lastChar = value.slice(-1);
      const num = parseInt(lastChar);

      console.log('Last char:', lastChar);
      console.log('Parsed num:', num);

      // 验证数字范围（允许1到size）
      if (!isNaN(num) && num >= 1 && num <= size) {
        input.value = lastChar;
        value = lastChar;
        console.log('✓ Valid input, accepted:', lastChar);
      } else {
        // 数字无效，清空
        input.value = '';
        value = '';
        console.log('✗ Invalid input, cleared');
      }
    }

    if (!this.userInputs[puzzleIndex]) {
      this.userInputs[puzzleIndex] = Array(size).fill(null).map(() => Array(size).fill(null));
    }
    this.userInputs[puzzleIndex][row][col] = value === '' ? null : parseInt(value);

    this.validatePuzzle(puzzleIndex);
  }

  handleCellKeydown(event) {
    const input = event.target;
    const row = parseInt(input.dataset.row);
    const col = parseInt(input.dataset.col);
    const puzzleIndex = parseInt(input.dataset.puzzleIndex);
    const size = this.puzzles[puzzleIndex].size;

    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      input.value = '';
      this.userInputs[puzzleIndex][row][col] = null;

      const grid = input.closest('.sudoku-grid');
      grid.classList.remove('validation-correct', 'validation-error');
      return;
    }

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

    // 检查是否所有题目都完成了
    this.checkAllPuzzlesCompleted();
  }

  checkAllPuzzlesCompleted() {
    // 检查所有题目是否都填写并验证通过
    let allCompleted = true;

    for (let i = 0; i < this.puzzles.length; i++) {
      const puzzle = this.puzzles[i];
      const size = puzzle.size;
      const userInputGrid = this.userInputs[i];

      // 检查是否所有格子都填了
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          if (puzzle.puzzle[row][col] === 0 && userInputGrid[row][col] === null) {
            allCompleted = false;
            break;
          }
        }
        if (!allCompleted) break;
      }

      if (!allCompleted) break;

      // 检查是否验证通过
      const grid = this.gridElement.querySelector(`.sudoku-grid[data-puzzle-index="${i}"]`);
      if (grid && !grid.classList.contains('validation-correct')) {
        allCompleted = false;
        break;
      }
    }

    if (allCompleted) {
      // 延迟显示胜利画面，让用户先看到绿色对勾
      setTimeout(() => {
        this.showVictoryScreen();
      }, 500);
    }
  }

  checkSolutionValid(puzzleIndex) {
    const puzzle = this.puzzles[puzzleIndex];
    const size = puzzle.size;
    const puzzleGrid = puzzle.puzzle;
    const userInputGrid = this.userInputs[puzzleIndex];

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

    // 检查所有格子是否已填写
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const value = fullGrid[i][j];
        if (value === null || value === undefined || value === 0 || value === '') {
          return false;
        }
      }
    }

    // 检查行 - 每行的数字必须唯一且在1-size范围内
    for (let i = 0; i < size; i++) {
      const rowSet = new Set();
      for (let j = 0; j < size; j++) {
        const num = fullGrid[i][j];
        if (num < 1 || num > size) return false;
        if (rowSet.has(num)) return false;
        rowSet.add(num);
      }
    }

    // 检查列 - 每列的数字必须唯一且在1-size范围内
    for (let j = 0; j < size; j++) {
      const colSet = new Set();
      for (let i = 0; i < size; i++) {
        const num = fullGrid[i][j];
        if (num < 1 || num > size) return false;
        if (colSet.has(num)) return false;
        colSet.add(num);
      }
    }

    // 检查区域（使用与生成器相同的逻辑）
    if (size <= 3) {
      return true;
    }

    const regionSize = this.generator.calculateRegionSize();

    // 为每个格子检查其所属区域是否有重复
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const num = fullGrid[row][col];

        // 计算当前格子属于哪个区域
        const regionRow = Math.floor(row / regionSize.height);
        const regionCol = Math.floor(col / regionSize.width);

        // 检查这个数字是否在区域中重复
        for (let i = 0; i < regionSize.height; i++) {
          for (let j = 0; j < regionSize.width; j++) {
            const r = regionRow * regionSize.height + i;
            const c = regionCol * regionSize.width + j;
            // 跳过当前位置，只检查有效范围内的格子
            if (r === row && c === col) continue;
            if (r < size && c < size && fullGrid[r][c] === num) {
              console.log(`Region duplicate at [${row},${col}]=${num}, found at [${r},${c}]`);
              return false;
            }
          }
        }
      }
    }

    return true;
  }

  // 生成自定义键盘
  generateKeypad(size) {
    if (!this.keypadButtons) return;

    // 清空现有按钮
    this.keypadButtons.innerHTML = '';

    // 生成数字按钮 1 到 size
    for (let i = 1; i <= size; i++) {
      const btn = document.createElement('button');
      btn.className = 'keypad-btn';
      btn.textContent = i.toString();
      btn.dataset.value = i.toString();
      this.keypadButtons.appendChild(btn);
    }

    // 如果当前键盘可见，更新显示
    if (this.keypad && this.keypad.classList.contains('visible')) {
      // 保持键盘显示
    }
  }

  // 处理格子点击 - 显示键盘
  handleCellClick(event) {
    const input = event.target;

    // 移除之前的选中状态
    if (this.selectedCell) {
      this.selectedCell.classList.remove('selected');
    }

    // 设置新的选中状态
    input.classList.add('selected');
    this.selectedCell = input;

    // 显示键盘
    this.showKeypad();
  }

  // 显示键盘
  showKeypad() {
    if (this.keypad) {
      this.keypad.classList.add('visible');
    }
  }

  // 隐藏键盘
  hideKeypad() {
    if (this.keypad) {
      this.keypad.classList.remove('visible');
    }
    if (this.selectedCell) {
      this.selectedCell.classList.remove('selected');
      this.selectedCell = null;
    }
  }

  // 处理键盘按钮点击
  handleKeypadClick(event) {
    const btn = event.target;
    const value = btn.dataset.value;

    if (!this.selectedCell) return;

    const row = parseInt(this.selectedCell.dataset.row);
    const col = parseInt(this.selectedCell.dataset.col);
    const puzzleIndex = parseInt(this.selectedCell.dataset.puzzleIndex);

    // 更新输入框的值
    this.selectedCell.value = value;

    // 更新用户输入数据
    if (!this.userInputs[puzzleIndex]) {
      const size = this.puzzles[puzzleIndex].size;
      this.userInputs[puzzleIndex] = Array(size).fill(null).map(() => Array(size).fill(null));
    }
    this.userInputs[puzzleIndex][row][col] = parseInt(value);

    // 验证数独
    this.validatePuzzle(puzzleIndex);

    // 添加点击反馈动画
    this.selectedCell.style.background = '#e8f0fe';
    setTimeout(() => {
      this.selectedCell.style.background = '';
    }, 200);

    console.log(`Keypad input: ${value} at [${row}, ${col}]`);
  }

  // 处理清除按钮
  handleClear() {
    if (!this.selectedCell) return;

    const row = parseInt(this.selectedCell.dataset.row);
    const col = parseInt(this.selectedCell.dataset.col);
    const puzzleIndex = parseInt(this.selectedCell.dataset.puzzleIndex);

    // 清空输入框
    this.selectedCell.value = '';

    // 更新用户输入数据
    if (this.userInputs[puzzleIndex]) {
      this.userInputs[puzzleIndex][row][col] = null;
    }

    // 移除验证样式
    const grid = this.selectedCell.closest('.sudoku-grid');
    if (grid) {
      grid.classList.remove('validation-correct', 'validation-error');
    }

    console.log(`Cleared cell at [${row}, ${col}]`);
  }

  // 显示胜利画面
  showVictoryScreen() {
    const currentSize = parseInt(this.sizeSelect.value);
    const currentDifficulty = this.difficultySelect.value;

    // 判断是否是最高难度+最大尺寸
    const isMaxLevel = currentSize === 10 && currentDifficulty === 'hard';
    const isMaxSize = currentSize === 10;

    if (isMaxLevel) {
      // 最高难度完成
      this.victoryTitle.textContent = '你已完成了最高难度的挑战，太厉害了';
      this.victoryMessage.textContent = `10x10 数独 - 困难难度\n全部完成！`;
      this.victoryNextBtn.textContent = '再来一次';
      this.victoryNextBtn.dataset.action = 'restart';
    } else if (isMaxSize) {
      // 已是最大尺寸，提高难度
      this.victoryTitle.textContent = '真厉害，还要继续挑战吗';
      const nextDifficulty = this.getNextDifficulty(currentDifficulty);
      this.victoryMessage.textContent = `10x10 数独已完成\n下一级：${this.getDifficultyText(nextDifficulty)}`;
      this.victoryNextBtn.textContent = '提高难度';
      this.victoryNextBtn.dataset.action = 'increase-difficulty';
    } else {
      // 增加尺寸
      const nextSize = currentSize + 1;
      this.victoryTitle.textContent = '真厉害，还要继续挑战吗';
      this.victoryMessage.textContent = `${currentSize}x${currentSize} 数独已完成\n下一级：${nextSize}x${nextSize}`;
      this.victoryNextBtn.textContent = '更高挑战';
      this.victoryNextBtn.dataset.action = 'increase-size';
    }

    this.victoryScreen.classList.add('visible');
    this.hideKeypad();
  }

  // 关闭胜利画面
  handleVictoryEnd() {
    this.victoryScreen.classList.remove('visible');
  }

  // 胜利后的下一步
  handleVictoryNext() {
    const action = this.victoryNextBtn.dataset.action;

    if (action === 'restart') {
      // 重新开始当前难度和尺寸
      this.generateNew();
    } else if (action === 'increase-difficulty') {
      // 提高难度
      const nextDifficulty = this.getNextDifficulty(this.difficultySelect.value);
      this.difficultySelect.value = nextDifficulty;
      this.generateNew();
    } else if (action === 'increase-size') {
      // 增加尺寸
      const nextSize = parseInt(this.sizeSelect.value) + 1;
      this.sizeSelect.value = nextSize.toString();
      this.generateNew();
    }

    this.victoryScreen.classList.remove('visible');
  }

  // 获取下一个难度
  getNextDifficulty(current) {
    const difficulties = ['easy', 'medium', 'hard'];
    const currentIndex = difficulties.indexOf(current);
    if (currentIndex < difficulties.length - 1) {
      return difficulties[currentIndex + 1];
    }
    return current;
  }

  // 获取难度显示文本
  getDifficultyText(difficulty) {
    const map = {
      'easy': '简单',
      'medium': '中等',
      'hard': '困难'
    };
    return map[difficulty] || difficulty;
  }

  toggleSolution() {
    this.solutionVisible = !this.solutionVisible;
    this.updateSolutionButton();

    // 保存当前的验证状态
    const validationStates = [];
    const grids = this.gridElement.querySelectorAll('.sudoku-grid');
    grids.forEach(grid => {
      const puzzleIndex = parseInt(grid.dataset.puzzleIndex);
      const hasCorrect = grid.classList.contains('validation-correct');
      const hasError = grid.classList.contains('validation-error');
      validationStates[puzzleIndex] = { hasCorrect, hasError };
    });

    this.renderPuzzles();

    // 恢复验证状态
    const newGrids = this.gridElement.querySelectorAll('.sudoku-grid');
    newGrids.forEach(grid => {
      const puzzleIndex = parseInt(grid.dataset.puzzleIndex);
      const state = validationStates[puzzleIndex];
      if (state) {
        if (state.hasCorrect) grid.classList.add('validation-correct');
        if (state.hasError) grid.classList.add('validation-error');
      }
    });

    if (this.solutionVisible) {
      console.log('提示：数独可能有多种解法，显示的答案仅供参考。');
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

      // 移动端：生成HTML并使用打印功能
      const htmlContent = this.generatePDFHTML({
        type,
        title,
        size: parseInt(this.sizeSelect.value),
        puzzles: this.puzzles
      });

      // 创建打印窗口
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();

        // 等待内容加载后打印
        setTimeout(() => {
          printWindow.print();
        }, 500);
      } else {
        alert('无法打开打印窗口，请检查浏览器设置');
      }

    } catch (error) {
      alert(`导出出错: ${error.message}`);
    }
  }

  generatePDFHTML(data) {
    const { type, title, size, puzzles } = data;
    const regionSize = this.calculateRegionSizeForPDF(size);

    let content = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
            padding: 15px 20px;
            background: white;
          }
          @media print {
            body { padding: 0; }
            .puzzles-row { page-break-inside: avoid; }
            .no-print { display: none; }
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
          .print-hint {
            text-align: center;
            padding: 20px;
            background: #f0f0f0;
            border-radius: 8px;
            margin-bottom: 20px;
            no-print: true;
          }
        </style>
      </head>
      <body>
        <div class="print-hint no-print">
          <p><strong>打印提示：</strong></p>
          <p>1. 点击"打印"按钮打开打印对话框</p>
          <p>2. 选择"保存为 PDF"或直接打印到纸张</p>
          <p>3. 建议使用 A4 纸张，纵向打印</p>
        </div>
        <div class="title">${title} - ${size}x${size}</div>
    `;

    for (let i = 0; i < puzzles.length; i += 2) {
      const puzzle1 = puzzles[i];
      const puzzle2 = puzzles[i + 1];

      content += `<div class="puzzles-row">`;
      content += this.generatePuzzleHTML(puzzle1, size, regionSize, type);

      if (puzzle2) {
        content += this.generatePuzzleHTML(puzzle2, size, regionSize, type);
      }

      content += `</div>`;
    }

    content += `
      </body>
      </html>
    `;

    return content;
  }

  generatePuzzleHTML(data, size, regionSize, type) {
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

        if ((j + 1) % regionSize.width === 0 && j < size - 1) {
          borderStyle = 'border-right: 2px solid #667eea;';
        }
        if ((i + 1) % regionSize.height === 0 && i < size - 1) {
          borderStyle += 'border-bottom: 2px solid #667eea;';
        }

        if (puzzleValue !== 0) {
          cellClass = 'given';
          displayValue = puzzleValue;
        } else if (type === 'answer' && solutionValue !== 0) {
          cellClass = 'solution-answer';
          displayValue = solutionValue;
        } else {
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

  calculateRegionSizeForPDF(size) {
    if (size === 3) return { width: 3, height: 3 };
    if (size === 4) return { width: 2, height: 2 };
    if (size === 5) return { width: 2, height: 2 };
    if (size === 6) return { width: 3, height: 2 };
    if (size === 7) return { width: 3, height: 2 };
    if (size === 8) return { width: 4, height: 2 };
    if (size === 9) return { width: 3, height: 3 };
    if (size === 10) return { width: 5, height: 2 };
    return { width: Math.ceil(Math.sqrt(size)), height: Math.ceil(Math.sqrt(size)) };
  }
}

// 初始化数量下拉选项（1-50）- 优化性能使用文档片段
function initCountSelect() {
  const countSelect = document.getElementById('count');
  if (!countSelect) {
    console.error('count select element not found!');
    return;
  }

  // 使用文档片段优化DOM操作
  const fragment = document.createDocumentFragment();
  const options = [];

  for (let i = 1; i <= 50; i++) {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = i + '道';
    if (i === 5) option.selected = true;
    options.push(option);
  }

  options.forEach(opt => fragment.appendChild(opt));
  countSelect.innerHTML = '';
  countSelect.appendChild(fragment);
}

// 初始化应用 - 延迟执行以避免阻塞UI渲染
function initApp() {
  console.log('Initializing app...');
  initCountSelect();
  console.log('count select initialized');
  new SudokuUI();
  console.log('SudokuUI created');
}

// 使用requestAnimationFrame确保UI不被阻塞
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(initApp);
  });
} else {
  // DOM已经加载完成
  requestAnimationFrame(initApp);
}
