# SudokuPad iOS - 构建指南

## 项目概述

使用 Capacitor 将现有的 Web 版数独生成工具封装为 iPad 应用。

## 前置要求

1. **Mac 电脑**（必需）
2. **Xcode** 15.0 或更高版本
3. **Node.js** 18.0 或更高版本
4. **Apple 开发者账号**（用于真机调试和发布）

## 项目结构

```
sudoku-printer-ios/
├── www/                          # Web 资源目录
│   ├── index.html                 # 主页面
│   ├── styles.css                # 样式文件
│   └── renderer.js               # 应用逻辑（已适配移动端）
├── ios/                          # iOS 原生项目
│   └── App/App/                  # Xcode 项目
├── capacitor.config.ts            # Capacitor 配置
├── package.json                  # npm 依赖
└── README_BUILD.md               # 本文件
```

## 构建步骤

### 1. 安装依赖（已完成）

```bash
cd ~/sudoku-printer-ios
npm install
```

### 2. 同步 Web 资源到 iOS 项目

```bash
npx cap sync ios
```

### 3. 打开 Xcode 项目

```bash
npx cap open ios
```

或者在 Xcode 中手动打开：
```
~/sudoku-printer-ios/ios/App/App.xcworkspace
```

### 4. 在 Xcode 中配置

#### 4.1 设置 Bundle Identifier

1. 选择项目导航器中的 `App` 项目
2. 选择 `Targets > App > General`
3. 修改 `Bundle Identifier` 为你自己的：
   - 示例：`com.yourcompany.sudokupad`

#### 4.2 设置签名团队

1. 在 `General` 标签中
2. 找到 `Signing & Capabilities`
3. 选择你的 `Team`（Apple 开发者账号）

如果没有开发者账号：
- 可以使用个人 Apple ID 进行免费调试（7天有效期）
- 选择 `Add Account...` 添加你的 Apple ID

#### 4.3 配置设备

| 设置项 | 值 |
|--------|-----|
| Deployment Target | iOS 17.0 |
| Devices | iPad |
| Requires full screen | 不勾选 |
| Supported orientations | 全选 |

#### 4.4 配置 Info.plist

在 `Info` 标签中添加：

```
Key: UIFileSharingEnabled
Type: Boolean
Value: YES
```

这将允许应用导出 PDF 到文件应用。

### 5. 运行应用

#### 模拟器运行

1. 在 Xcode 顶部工具栏选择目标设备（如 iPad Pro 12.9-inch）
2. 按 `⌘R` 运行

#### 真机运行

1. 用 USB 连接 iPad 到 Mac
2. 在 iPad 上信任此电脑
3. 在 Xcode 顶部工具栏选择你的 iPad
4. 按 `⌘R` 运行
5. 首次运行需要在 iPad 上信任开发者证书：
   - iPad 设置 > 通用 > VPN与设备管理 > 信任应用

### 6. 归档和发布（可选）

#### 发布到 App Store

1. Product > Archive
2. 在 Organizer 窗口中点击 `Distribute App`
3. 选择 `App Store Connect`
4. 按照提示上传

#### Ad Hoc 发布

1. Product > Archive
2. 选择 `Distribute App`
3. 选择 `Ad Hoc`
4. 导出 IPA 文件

## 功能说明

### 支持的功能

- ✅ 3x3 到 10x10 网格尺寸
- ✅ 三种难度等级
- ✅ 批量生成数独（1-50 道）
- ✅ 在线填写答案
- ✅ 实时验证
- ✅ 打印/导出 PDF

### 移动端适配说明

#### PDF 导出

由于 iOS 安全限制，PDF 导出使用打印功能：
1. 点击"导出题目"或"导出答案"
2. 打开打印预览页面
3. 选择"保存为 PDF"或直接打印

#### 界面优化

- 支持 iPad 横竖屏自适应
- 触摸优化的输入体验
- 原生滚动和缩放手势

## 常见问题

### Q1: 编译错误 "Cannot find module '@capacitor/core'"

**A:** 运行 `npm install` 重新安装依赖

### Q2: 模拟器显示白屏

**A:**
1. 检查 `capacitor.config.ts` 中的 `webDir` 是否为 `www`
2. 运行 `npx cap sync ios` 重新同步资源

### Q3: 真机无法安装

**A:**
1. 检查 Bundle Identifier 是否唯一
2. 检查签名团队是否正确
3. 在 Xcode > Preferences > Accounts 中添加你的 Apple ID

### Q4: 导出 PDF 功能不工作

**A:**
1. 确保 Info.plist 中启用了 `UIFileSharingEnabled`
2. iOS 使用打印对话框，用户可选择"保存为 PDF"

### Q5: 应用闪退

**A:**
1. 查看 Xcode 控制台日志
2. 检查 iOS 版本是否 >= 17.0
3. 确保所有依赖已正确安装

## 更新 Web 代码

如果修改了 `www/` 目录下的文件：

```bash
# 同步到 iOS
npx cap sync ios

# 如果 Xcode 已打开，需要重启才能看到更新
```

## 清理构建

```bash
# 清理 iOS 构建缓存
cd ~/sudoku-printer-ios/ios/App
rm -rf ~/Library/Developer/Xcode/DerivedData/App-*

# 或在 Xcode 中：Product > Clean Build Folder (⇧⌘K)
```

## 开发工作流

```
1. 编辑 www/ 下的 Web 文件
   ↓
2. npx cap sync ios         # 同步资源
   ↓
3. npx cap open ios         # 打开 Xcode
   ↓
4. 按 ⌘R 运行测试
   ↓
5. 重复上述流程
```

## 技术栈

- **前端**: HTML + CSS + Vanilla JavaScript
- **容器**: Capacitor 8.x
- **原生**: iOS 17+ / iPadOS 17+
- **构建**: Xcode 15+

## 许可证

MIT License
