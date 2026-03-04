# SudokuPad - iPadOS 数独生成打印工具

原 Windows 版数独打印工具的 iPadOS 原生移植版本。

## 功能特性

- ✅ 支持 3x3 到 10x10 多种尺寸的数独网格
- ✅ 三种难度等级：简单、中等、困难
- ✅ 批量生成数独题目（1-50 道）
- ✅ 在线填写答案，实时验证
- ✅ 一键显示/隐藏答案
- ✅ 导出题目 PDF（A4 格式）
- ✅ 导出答案 PDF（A4 格式）
- ✅ 支持 iPad 横竖屏自适应
- ✅ 原生 Swift/SwiftUI 实现，性能优秀

## 系统要求

- iOS 17.0+
- iPadOS 17.0+
- Xcode 15.0+

## 项目结构

```
SudokuPad/
├── SudokuPadApp.swift       # 应用入口
├── ContentView.swift         # 主界面
├── SudokuGenerator.swift     # 数独生成算法
├── SudokuViewModel.swift     # 视图模型
├── SudokuPuzzleView.swift    # 单个数独视图
└── PDFExporter.swift         # PDF 导出功能
```

## 在 Xcode 中打开

1. 在 Mac 上打开 Xcode
2. 创建新项目：iOS > App
3. 选择 SwiftUI 界面
4. 项目设置：
   - Product Name: `SudokuPad`
   - Bundle Identifier: `com.yourcompany.sudokupad`
   - Language: `Swift`
   - Interface: `SwiftUI`
5. 将上述 Swift 文件复制到项目中
6. 在 Info.plist 中启用文件共享（`UIFileSharingEnabled = true`）
7. 选择目标设备为 iPad
8. 运行项目（⌘R）

## 使用说明

1. **生成题目**
   - 选择网格尺寸（3x3 - 10x10）
   - 选择难度（简单/中等/困难）
   - 选择生成数量
   - 点击「生成新题目」

2. **填写答案**
   - 点击空白格子输入数字
   - 支持键盘输入
   - 自动验证答案
   - 正确答案显示绿色，错误显示红色

3. **查看答案**
   - 点击底部「显示答案」按钮
   - 再次点击可隐藏答案

4. **导出 PDF**
   - 点击「导出题目」导出题目 PDF
   - 点击「导出答案」导出答案 PDF
   - PDF 保存到「文件」应用

## 技术栈

- **SwiftUI** - 声明式 UI 框架
- **UIKit** - PDF 生成和文件导出
- **Combine** - 响应式数据流
- **Grand Central Dispatch** - 并发处理

## 与原版对比

| 功能 | Windows 版 (Electron) | iPadOS 版 (SwiftUI) |
|------|----------------------|---------------------|
| 网格尺寸 | 3x3 - 10x10 | 3x3 - 10x10 |
| 难度选择 | ✅ | ✅ |
| 批量生成 | ✅ | ✅ |
| 在线填写 | ✅ | ✅ |
| 缩放功能 | ✅ | ❌ (iPad 原生手势) |
| PDF 导出 | ✅ | ✅ |
| 跨平台 | Windows | iPadOS |

## 后续改进计划

- [ ] 添加游戏计时功能
- [ ] 添加撤销/重做功能
- [ ] 支持自定义主题颜色
- [ ] 添加解题提示功能
- [ ] 支持 Apple Pencil 手写输入
- [ ] 添加打印功能
- [ ] iCloud 同步进度

## 许可证

MIT License
