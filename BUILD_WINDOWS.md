# SudokuPad Windows - 构建指南

## 项目概述

SudokuPad 的 Windows 桌面版，使用 Electron 将 Web 版数独生成工具封装为 Windows 应用。

## 功能特性

- ✅ 3x3 到 10x10 网格尺寸
- ✅ 三种难度等级
- ✅ 批量生成数独（1-50 道）
- ✅ 在线填写答案
- ✅ 实时验证
- ✅ 导出 PDF（直接保存到本地）

## 前置要求

1. **Node.js** 18.0 或更高版本
2. **Windows 10/11** （64位）
3. **npm** 或 **yarn**

## 快速开始

### 方式一：开发模式运行

```bash
# 1. 安装依赖
npm install

# 2. 启动开发模式
npm start

# 或使用启动脚本
启动应用.bat
```

### 方式二：构建可执行文件

```bash
# 使用构建脚本（推荐）
build-windows.bat

# 或手动构建
npm install
npm run build
```

构建完成后，安装包位于 `dist/` 目录：
- `SudokuPad Setup x.x.x.exe` - 安装版
- `SudokuPad x.x.x.exe` - 便携版（免安装）

## 项目结构

```
sudoku-printer-ios/
├── www/                          # Web 资源（核心代码）
│   ├── index.html                 # 主页面
│   ├── styles.css                # 样式文件
│   └── renderer.js               # 应用逻辑
├── main.js                       # Electron 主进程
├── preload.js                    # 预加载脚本
├── package.json                  # 项目配置
├── 启动应用.bat                   # 开发启动脚本
├── build-windows.bat             # Windows 构建脚本
└── dist/                         # 构建输出目录
```

## 开发工作流

```
1. 编辑 www/ 下的 Web 文件
   ↓
2. npm start                      # 测试运行
   ↓
3. 修改和调试
   ↓
4. npm run build                  # 构建发布版本
```

## 核心功能说明

### PDF 导出

Windows 版本使用 Electron 的 `printToPDF` API：
1. 点击"导出题目"或"导出答案"
2. 选择保存位置
3. 自动生成并保存 PDF 文件

### 与 iPad 版本的区别

| 功能 | iPad 版 | Windows 版 |
|------|---------|------------|
| PDF 导出 | 打印预览 → 保存 PDF | 直接保存到本地 |
| 触摸操作 | 触摸优化 | 鼠标/触摸板 |
| 窗口控制 | iOS 原生 | Electron 窗口 |
| 文件访问 | 沙盒限制 | 完整文件系统 |

## 常见问题

### Q1: npm install 失败

**A:** 尝试以下解决方案：
```bash
# 清除缓存
npm cache clean --force

# 删除 node_modules
rmdir /s node_modules

# 重新安装
npm install
```

### Q2: 构建时提示 "electron not found"

**A:** 重新安装依赖：
```bash
npm install --save-dev electron
```

### Q3: 启动后显示白屏

**A:** 检查 `main.js` 中的文件路径：
```javascript
mainWindow.loadFile('index.html');  // 确保路径正确
```

### Q4: PDF 导出失败

**A:** 
1. 确保选择的路径有写入权限
2. 检查临时目录权限
3. 查看控制台错误信息

### Q5: 应用无法启动（缺少 dll）

**A:** 
1. 使用 `npm run build:portable` 构建便携版
2. 或安装 VC++ 运行库

## 构建选项

### 安装版（推荐）

```bash
npm run build
```

生成带安装程序的 exe 文件，会：
- 创建开始菜单快捷方式
- 创建桌面快捷方式
- 支持卸载

### 便携版

```bash
npm run build:portable
```

生成单个可执行文件，无需安装。

## 更新日志

### v1.0.0
- ✅ 初始版本
- ✅ 支持 3x3 到 10x10 数独
- ✅ PDF 导出功能
- ✅ 批量生成

## 技术栈

- **框架**: Electron 33+
- **前端**: HTML + CSS + Vanilla JavaScript
- **打包**: electron-builder 25+
- **目标平台**: Windows 10/11 (x64)

## 许可证

MIT License
