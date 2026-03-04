# SudokuPad - 数独生成工具

> **多平台数独生成和打印工具**
> 
> 支持 3x3 到 10x10 网格，批量生成，在线填写，导出 PDF

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[ platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20Windows-blue)

## 📱 平台支持

| 平台 | 技术栈 | 状态 | 下载 |
|------|--------|------|------|
| **iPad/iOS** | Capacitor + Web | ✅ 可用 | [App Store](链接) |
| **Windows 10/11** | Electron + Web | ✅ 可用 | [下载](链接) |

## ✨ 功能特性

- 🎯 **多尺寸支持**: 3x3 到 10x10 网格
- 📊 **三种难度**: 简单、中等、困难
- 📦 **批量生成**: 一次生成 1-50 道数独
- ✏️ **在线填写**: 直接在应用中填写答案
- ✔️ **实时验证**: 自动检查答案正确性
- 📄 **PDF 导出**: 导出题目和答案为 PDF

## 🚀 快速开始

### iPad 版

详细构建步骤见：[README_BUILD.md](README_BUILD.md)

```bash
npm install
npm run cap:sync:ios
npm run cap:open:ios
```

### Windows 版

详细构建步骤见：[BUILD_WINDOWS.md](BUILD_WINDOWS.md)

```bash
# 开发模式
npm start
# 或使用启动脚本
启动应用.bat

# 构建可执行文件
build-windows.bat
```

## 📖 项目结构

```
sudoku-printer-ios/
├── www/                        # ⭐ 核心 Web 代码（共享）
│   ├── index.html              # 主页面
│   ├── styles.css              # 样式文件
│   └── renderer.js             # 应用逻辑
│
├── ios/                        # iOS/iPad 平台
├── main.js                     # Windows 主进程
├── preload.js                  # Windows 预加载
│
├── README.md                   # 本文件
├── README_BUILD.md             # iOS 构建指南
├── BUILD_WINDOWS.md            # Windows 构建指南
├── MULTI_PLATFORM_WORKFLOW.md  # 双平台开发工作流
│
└── package.json                # 项目配置
```

## 🔧 开发工作流

SudokuPad 采用 **Web 优先 + 多平台容器** 架构：

```
Web 核心层 (www/) 
    │
    ├──→ iOS/iPad (Capacitor)
    └──→ Windows (Electron)
```

**重要**: 所有功能开发都在 `www/` 目录完成，平台代码仅做容器。

详细工作流见：[MULTI_PLATFORM_WORKFLOW.md](MULTI_PLATFORM_WORKFLOW.md)

## 📦 技术栈

### 核心层

- **前端**: HTML5 + CSS3 + Vanilla JavaScript
- **架构**: Web 优先 + 容器化

### iOS 版

- **框架**: Capacitor 8.x
- **构建**: Xcode 15+
- **目标**: iOS 17+ / iPadOS 17+

### Windows 版

- **框架**: Electron 33+
- **构建**: electron-builder 25+
- **目标**: Windows 10/11 (x64)

## 🎨 界面预览

### iPad 版

- 支持 iPad 横竖屏自适应
- 触摸优化的输入体验
- 原生滚动和缩放手势

### Windows 版

- 桌面窗口化界面
- 支持键盘和鼠标操作
- 直接 PDF 导出

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

- GitHub Issues: [提交问题](https://github.com/Mao111R/sudoku-printer-ios/issues)

## 🙏 致谢

感谢所有为这个项目做出贡献的人！

---

**⭐ 如果这个项目对你有帮助，请给个 Star！**
