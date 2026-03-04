# SudokuPad 双平台开发工作流

## 项目架构

SudokuPad 采用 **Web 优先 + 多平台容器** 的架构：

```
┌─────────────────────────────────────────────────────┐
│                   Web 核心层 (www/)                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │index.html│  │styles.css│  │renderer.js│          │
│  └──────────┘  └──────────┘  └──────────┘          │
└─────────────────────────────────────────────────────┘
           │                    │
           ▼                    ▼
┌──────────────────────┐  ┌──────────────────────┐
│   iOS/iPad 版本      │  │   Windows 版本        │
│   (Capacitor)        │  │   (Electron)          │
├──────────────────────┤  ├──────────────────────┤
│ • ios/               │  │ • main.js            │
│ • Xcode 构建         │  │ • preload.js         │
│ • App Store 发布     │  │ • electron-builder   │
└──────────────────────┘  └──────────────────────┘
```

## 核心原则

### 1. 代码共享

- ✅ **Web 代码** (`www/`) 是两个平台的**唯一真相来源**
- ✅ 平台特定代码（main.js, preload.js, iOS 配置）**最小化**
- ✅ 修改功能 = 修改 `www/` 下的文件

### 2. 开发优先级

```
1. 在 Web 核心层开发功能 (www/)
   ↓
2. 在浏览器中测试 (http://localhost:3000)
   ↓
3. 同步到各个平台
   ↓
4. 平台特定测试和调整
```

### 3. 文件同步

| 平台 | 源文件 | 目标位置 | 同步命令 |
|------|--------|----------|----------|
| iPad | `www/` | `ios/App/public/` | `npm run cap:sync:ios` |
| Windows | `www/` | 应用内嵌 | 自动（构建时） |

---

## 开发工作流

### 新功能开发

```bash
# 1. 编辑 Web 代码
# 修改 www/renderer.js 或 www/styles.css

# 2. 本地测试（使用简单的 HTTP 服务器）
npx serve www

# 3. 同步到 iOS（如果需要测试 iPad 版）
npm run cap:sync:ios
npm run cap:open:ios  # 打开 Xcode

# 4. 测试 Windows 版
npm start  # 启动 Electron

# 5. 提交代码
git add www/
git commit -m "feat: 新功能描述"
```

### 热重载开发

#### iPad 版

```bash
# 方式一：使用 Expo DevTools（推荐）
npx cap sync ios
npx cap open ios
# 在 Xcode 中运行，使用 Live Reload

# 方式二：手动同步
# 1. 修改 www/ 下的文件
# 2. 运行 npm run cap:sync:ios
# 3. 在 Xcode 中重新运行
```

#### Windows 版

```bash
# Electron 支持热重载
npm install --save-dev electron-reloader

# 修改 main.js：
# require('electron-reloader')(module);

# 启动后，修改 www/ 下的文件会自动刷新
```

---

## 构建与发布

### iPad 版构建

```bash
# 1. 同步最新代码
npm run cap:sync:ios

# 2. 打开 Xcode
npm run cap:open:ios

# 3. 在 Xcode 中：
#    - 选择设备（模拟器或真机）
#    - Product > Archive
#    - Distribute App
```

详细步骤见：`README_BUILD.md`

### Windows 版构建

```bash
# 使用构建脚本
build-windows.bat

# 或手动构建
npm run build          # 安装版 + 便携版
npm run build:portable # 仅便携版
```

详细步骤见：`BUILD_WINDOWS.md`

---

## 版本管理

### 版本号策略

使用**语义化版本**：`MAJOR.MINOR.PATCH`

- **MAJOR**: 重大功能变更或架构调整
- **MINOR**: 新增功能
- **PATCH**: Bug 修复

### 版本同步

```json
// package.json
{
  "version": "1.2.0"
}

// capacitor.config.ts
{
  "version": "1.2.0"
}

// Xcode 项目中也需同步
```

### 发布检查清单

#### iPad 版

- [ ] 更新版本号（package.json, capacitor.config.ts）
- [ ] 更新 Xcode 版本号
- [ ] 测试所有功能
- [ ] 检查 iOS 兼容性
- [ ] 准备应用商店素材
- [ ] 提交审核

#### Windows 版

- [ ] 更新版本号（package.json）
- [ ] 更新应用名称和描述
- [ ] 测试所有功能
- [ ] 检查 Windows 兼容性
- [ ] 构建安装包
- [ ] 测试安装/卸载流程
- [ ] 发布到下载渠道

---

## 常见场景

### 场景 1: 修复 UI bug

```bash
# 1. 修改 www/styles.css
# 2. 在浏览器中测试
# 3. 测试 Windows: npm start
# 4. 测试 iPad: npm run cap:sync:ios && npm run cap:open:ios
# 5. 提交: git add www/ && git commit -m "fix: 修复UI问题"
```

### 场景 2: 添加新功能

```bash
# 1. 在 www/renderer.js 中添加功能
# 2. 浏览器测试
# 3. 更新两个平台
# 4. 提交
```

### 场景 3: 平台特定功能

```bash
# 如果需要平台特定功能：
# 
# Windows: 在 main.js 中添加 IPC 处理
# iOS: 在 ios/ 目录添加原生代码
#
# 注意：最小化平台特定代码，优先在 Web 层实现
```

### 场景 4: 更新依赖

```bash
# 更新 Web 依赖
npm update

# 更新 iOS 依赖
npm run cap:sync:ios

# 更新 Windows 依赖
npm install --save-dev electron@latest
```

---

## 目录结构

```
sudoku-printer-ios/
├── www/                        # ⭐ 核心 Web 代码（共享）
│   ├── index.html
│   ├── styles.css
│   └── renderer.js
│
├── ios/                        # iOS/iPad 平台代码
│   └── App/
│
├── main.js                     # Windows 主进程
├── preload.js                  # Windows 预加载
│
├── package.json                # 项目配置
├── capacitor.config.ts         # iOS 配置
│
├── README.md                   # 项目说明
├── README_BUILD.md             # iOS 构建指南
├── BUILD_WINDOWS.md            # Windows 构建指南 ⭐
├── MULTI_PLATFORM_WORKFLOW.md  # 本文件 ⭐
│
├── 启动应用.bat                # Windows 开发启动
├── build-windows.bat           # Windows 构建脚本 ⭐
│
└── dist/                       # Windows 构建输出
```

---

## 最佳实践

### ✅ 推荐做法

1. **Web 优先开发**
   - 先在浏览器中开发和测试
   - 确保功能正常后再同步到平台

2. **代码复用**
   - 避免在平台层重复实现功能
   - 使用条件判断处理平台差异

3. **频繁测试**
   - 每次修改后测试两个平台
   - 使用自动化测试（未来）

4. **清晰提交**
   - 每个平台特定改动单独提交
   - Web 代码改动明确标注

### ❌ 避免做法

1. **平台特定代码膨胀**
   - 不要在 main.js 中写大量业务逻辑
   - 保持 main.js 简洁（仅 Electron 特定功能）

2. **直接修改生成的文件**
   - 不要直接编辑 `ios/` 下的生成文件
   - 不要编辑 `dist/` 下的构建输出

3. **忽略同步**
   - 修改 www/ 后记得同步到 iOS
   - 构建前确保代码最新

---

## 故障排查

### 问题：iOS 版没有更新

```bash
# 解决方案
npm run cap:copy ios  # 强制复制
npm run cap:sync:ios  # 完全同步
```

### 问题：Windows 版显示旧代码

```bash
# 解决方案
rm -rf node_modules
npm install
npm start
```

### 问题：平台功能不一致

```bash
# 检查步骤
1. 确认 www/ 代码是最新的
2. 检查是否正确同步
3. 查看平台特定代码是否有冲突
```

---

## 团队协作

### 分支策略

```
main (生产)
  ↑
  └── develop (开发)
        ↑
        ├── feature-ios    (iOS 特定功能)
        ├── feature-win    (Windows 特定功能)
        └── feature-web    (Web 核心功能)
```

### 代码审查

- Web 代码改动需要两个平台测试
- 平台特定代码需要该平台专家审查

---

## 未来扩展

### 计划中的平台

- [ ] Android 版本（Capacitor）
- [ ] macOS 版本（Electron）
- [ ] Web 在线版（Vercel/Netlify）

### 计划中的功能

- [ ] 云端同步
- [ ] 成就系统
- [ ] 多人对战
- [ ] 自定义主题

---

**记住：Web 代码是核心，平台只是容器！** 🎯
