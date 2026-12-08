# 零代码新增与扩充课程说明（Agent 必读入口）

> **⚠️ 强制前置阅读（所有 AI Agent 与内容编辑必看）**：  
> 在向 `public/content/` 新增或修改任何课程、章节笔记、闪卡、题目或配图前，**必须先完整阅读并严格遵守根目录规范文档**：  
> 👉 [`AGENT_CONTENT_SPEC.md`](../../AGENT_CONTENT_SPEC.md)（路径：`d:\房建作业\study-site\AGENT_CONTENT_SPEC.md`）

---

## 一、四条不可妥协的质量红线（详见 `AGENT_CONTENT_SPEC.md`）

1. **一站式闭环与“题—图—解—注”四位一体**：
   - 严禁只放答案不写题干、严禁写“见教材例题/如图所示”却缺少条件或配图、严禁 `calc` 题少于 3 步推导。
   - 凡涉及几何截面、配筋、焊缝/螺栓布置、偏心受力、力学简图或原题附图，必须绘制标准白底工程 SVG（默认 `viewBox="0 0 640 320"`，首行 `<rect width="640" height="320" fill="#FFFFFF"/>`）存入当前章节 `img/*.svg` 并绑定到 `questions.json` 的 `image` 字段与 `notes.md`。
2. **缺页/缺图红线**：资料缺少关键附图、尺寸或口径时，**严禁自行臆造数值**，应立即向用户指出缺哪一页/哪张图；AI 自编或未核对题须在 `source` 包含 `"AI"` 或 `"待核对"`。
3. **前端渲染铁律**：
   - 全站 `id` 必须全局唯一（禁止跨课重名，优化旧题须保留原 `id`）；
   - Markdown 禁用任何 HTML 标签（`html: false`）；JSON 中 LaTeX 反斜杠必须双写（`\\frac`, `\\text`, `\\beta`）；`judge` 必须为布尔值 `true`/`false`；`short` 题答案写进 `answer`（不渲染 `steps`）；`blank` 答案按纯文本显示与比对。
4. **工程化质检四门禁**：计算题先跑 Node.js 数值验算脚本 → 运行 `AGENT_CONTENT_SPEC.md` 第五节全站质检脚本（0 Error，本轮改动章节 0 Warning） → 执行 `npm run build` 零报错 → 提醒用户通过 **GitHub Desktop Commit & Push** 发布。

---

## 二、零代码新增课程 3 步操作

1. **新建课程目录**：在 `public/content/` 下新建目录（kebab-case），例如 `public/content/new-course/`。
2. **编写 `course.json` 与各章节内容**：
   在新建目录中创建 `course.json`，格式如下（`priority`: `3` 重点 / `2` 常规 / `1` 备查；可选 `"supplementary": true` 标记选修章节）：
   ```json
   {
     "id": "new-course",
     "name": "课程名称",
     "examInfo": "教材版本、依据规范、考试题型分值与收录题源说明...",
     "chapters": [
       {
         "id": "ch01",
         "title": "第1章 章节标题",
         "subtitle": "核心考点与题型一句话概括",
         "priority": 3
       }
     ]
   }
   ```
   并在每个章节目录（如 `ch01/`）中严格按 [`AGENT_CONTENT_SPEC.md`](../../AGENT_CONTENT_SPEC.md) 规范放入：
   - `notes.md`（考情定位 + 概念对比表 + 公式 + 解题流程卡 + 易错勘误）
   - `cards.json`（高频记忆点/辨析/勘误，拒绝无意义水卡）
   - `questions.json`（`single` / `multi` / `judge` / `blank` / `short` / `calc`）
   - `img/*.svg`（工程示意图，通过相对路径 `"img/xxx.svg"` 引用）
3. **注册课程索引**：在 `public/content/courses.json` 追加一条配置：
   ```json
   { "id": "new-course", "name": "课程名称", "color": "#0F766E", "icon": "📐", "examDate": "2027-01-14" }
   ```

保存后无需修改任何 `.vue` 或 `.js` 代码，通过质检与 `npm run build` 验证后即可上线。
