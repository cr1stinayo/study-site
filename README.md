# 土木期末复习站 (`study-site`)

面向手机端与桌面端的简约工程风多课程期末复习网站（纯静态 + PWA 离线支持 + GitHub Pages 自动部署）。

## 本地开发与预览

```bash
npm install
npm run dev      # 本地开发调试（访问 http://localhost:5173/study-site/）
npm run build    # 构建生产版本到 dist/
npm run preview  # 本地预览生产构建
```

## 零代码添加新课程（土力学 / 混凝土 / 日语等）

无需修改 `src/` 下的任何前端代码：
1. 在 `public/content/` 下新建课程目录，例如 `public/content/soil-mechanics/`。
2. 在目录中创建 `course.json`（参考 `public/content/_templates/` 模板）以及各章节子文件夹（含 `notes.md`、`cards.json`、`questions.json` 和可选 `img/`）。
3. 在 `public/content/courses.json` 中追加一行该课程的索引配置即可自动生效。

## GitHub Desktop 一键发布到手机

1. 将本仓库（`study-site`）设为 **Public**，并在 GitHub 仓库的 `Settings → Pages → Source` 中选择 **GitHub Actions**。
2. 每次修改内容或题目后，在 **GitHub Desktop** 中填写更新说明 → 点击 **Commit to main** → **Push origin**。
3. 等待 1–2 分钟 Actions 变为绿色后，用手机打开 `https://你的用户名.github.io/study-site/`，即可在 Safari / Chrome 中「添加到主屏幕」，断网也可刷题。
