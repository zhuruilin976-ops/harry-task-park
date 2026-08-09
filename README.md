# 哈利的任务乐园

一个可以安装到手机和平板主屏幕、断网也能使用的儿童任务与学习 PWA。项目采用 Vite + 原生 JavaScript，所有设备数据保存在本机 IndexedDB，不需要服务器、数据库或账号。

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

## 扩充内置内容

- 新字卡组：在 `content/flashcards/` 新建同结构 JSON，并把 `deckId` 加到 `content/manifest.json` 的 `flashcardDecks`。
- 新原创故事：在 `content/stories/` 新建 JSON，并把 `storyId` 加到内容清单的 `stories`。
- 数学难度：只需编辑 `content/math/config.json`。引擎支持 `allowSubtract`、`allowMultiply` 与 `maxFactor`。
- 描红字集：编辑 `content/trace/targets.json`。

描红目标支持 `type: "character"` 和 `type: "number"`，数字目标会在应用内单独显示为“数字”分组。

游戏引擎不会写死字卡、故事或难度内容。应用内自建内容另存于 IndexedDB，不会被版本更新覆盖，可在家长模式导出或导入 JSON 备份。

## 发布

仓库已包含 GitHub Pages 自动发布流程。推送到 GitHub 后，在仓库 `Settings → Pages` 中将 Source 设为 **GitHub Actions**；后续每次推送 `main` 都会重新构建并发布。也可以把仓库连接到 Cloudflare Pages，构建命令使用 `npm run build`，输出目录为 `dist`。

在 iPhone/iPad Safari 中通过“分享 → 添加到主屏幕”安装；在 Android Chrome 中通过“菜单 → 安装应用”安装。

## 语音朗读

识字卡片和绘本页面提供“听一听/朗读这一页”按钮，调用设备浏览器自带的中文语音引擎。语音无需服务器，具体声音由设备系统决定。每次版本更新记录在根目录的 [更新记录.md](./更新记录.md) 中。
