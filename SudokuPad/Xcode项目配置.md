# Xcode 项目配置指南

## 第一步：创建 Xcode 项目

1. 打开 Xcode（⌘⇧N 或 File > New > Project）
2. 选择平台 **iOS**
3. 选择模板 **App**
4. 点击 **Next**

## 第二步：填写项目信息

| 设置项 | 值 |
|--------|-----|
| Product Name | `SudokuPad` |
| Team | 选择你的 Apple 开发者账号 |
| Organization Identifier | `com.yourcompany` |
| Bundle Identifier | 自动生成 `com.yourcompany.SudokuPad` |
| Interface | **SwiftUI** |
| Language | **Swift** |
| Storage | None |
| 取消勾选 "Include Tests" | - |

点击 **Next**，选择保存位置，点击 **Create**

## 第三步：添加源文件

在 Xcode 项目导航器中：

1. 删除自动生成的 `ContentView.swift`
2. 右键点击项目，选择 **Add Files to "SudokuPad"...**
3. 选择以下文件并添加：
   - `SudokuPadApp.swift`
   - `ContentView.swift`
   - `SudokuGenerator.swift`
   - `SudokuViewModel.swift`
   - `SudokuPuzzleView.swift`
   - `PDFExporter.swift`

确保勾选 **"Copy items if needed"** 和 **"Add to targets: SudokuPad"**

## 第四步：配置 Info.plist

1. 点击项目导航器中的 `SudokuPad` 项目
2. 选择 **Targets > SudokuPad > Info** 标签
3. 添加以下键值：

```
Key: UIFileSharingEnabled
Type: Boolean
Value: YES
```

或者直接编辑 `Info.plist` 文件，添加：

```xml
<key>UIFileSharingEnabled</key>
<true/>
```

## 第五步：配置项目设置

### 1. Deployment Info

在 **Targets > SudokuPad > General** 中：

| 设置项 | 值 |
|--------|-----|
| Deployment Target | iOS 17.0 |
| Devices | iPad |
| Requires full screen | 不勾选 |
| Hide status bar | 不勾选 |

### 2. Supported Orientations

在 **Info** 标签中：

```
Supported interface orientations (iPad):
- Portrait
- Portrait Upside Down
- Landscape Left
- Landscape Right
```

## 第六步：验证项目

1. 选择目标设备为 **iPad Pro (12.9-inch)** 或其他 iPad 模拟器
2. 按 **⌘R** 运行项目
3. 确保应用能正常启动

## 常见问题

### Q1: 编译错误 "Cannot find 'Grid' in scope"
**A:** 确保项目的 Deployment Target 设置为 iOS 16.0 或更高（Grid 需要 iOS 16+）

### Q2: 模拟器显示黑屏
**A:** 检查 `SudokuPadApp.swift` 是否正确设置了 `ContentView` 作为入口视图

### Q3: PDF 导出失败
**A:** 确保 `Info.plist` 中启用了 `UIFileSharingEnabled`

### Q4: 无法在真机上运行
**A:** 需要配置开发者账号和签名证书：
1. Xcode > Preferences > Accounts
2. 添加你的 Apple ID
3. 在项目设置中选择正确的 Team

## 真机调试（可选）

要在真实 iPad 上测试：

1. 用 USB 连接 iPad
2. 在 iPad 上信任此电脑
3. 在 Xcode 顶部工具栏选择你的 iPad
4. 首次运行需要在 iPad 上信任开发者证书：
   - 设置 > 通用 > VPN与设备管理 > 信任应用

## App Store 发布（可选）

1. 在 **Apple Developer** 网站创建 App ID
2. 配置签名证书和 Provisioning Profile
3. 在 Xcode 中归档项目 (Product > Archive)
4. 通过 App Store Connect 提交审核

---

## 项目文件清单

```
SudokuPad/
├── SudokuPad/
│   ├── SudokuPadApp.swift       ✅ 应用入口
│   ├── ContentView.swift         ✅ 主界面
│   ├── SudokuGenerator.swift     ✅ 数独生成算法
│   ├── SudokuViewModel.swift     ✅ 视图模型
│   ├── SudokuPuzzleView.swift    ✅ 单个数独视图
│   └── PDFExporter.swift         ✅ PDF 导出
├── SudokuPad.xcodeproj           ⚠️ Xcode 项目文件
├── Info.plist                    ✅ 应用配置
└── README.md                     ✅ 项目说明
```

✅ = 已创建
⚠️ = 需要在 Xcode 中创建
