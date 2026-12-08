# 学习网站内容扩充与优化任务规范计划书（Agent SOP）

> **适用项目**：`d:\房建作业\study-site`（Vue 3 + Vite + PWA + KaTeX 多课程移动端复习站）  
> **适用对象**：所有执行“新增课程、扩充章节内容、教材/讲义/作业照片数字化入库、题目优化与勘误校对”的 AI Agent 与内容维护者。  
> **执行铁律**：在编写或修改 `public/content/` 下任何文件之前，**必须通读并严格执行本规范**。

---

## 一、核心原则：一站式闭环学习（Self-Contained）

### 1.1 终极验收标准
用户在手机端或桌面端刷题、背卡、看笔记时，应当做到：
> **不翻课本、不看原照片、不查其他资料**，仅凭网站当前页面，即可完整做到：
> 1. **看懂题意**：所有几何尺寸、材料牌号、荷载条件、约束边界、题给常数全部在页面中自洽呈现；
> 2. **看懂图形**：配齐清晰的工程受力/构造示意图（SVG），尺寸、坐标系、受力方向与关键点一目了然；
> 3. **算得出结果**：计算题提供逐步推导过程（公式原型 → 带单位代入 → 中间量 → 结论判定），能跟着一步步推完；
> 4. **避得开坑**：明确易错点、单位换算、规范/教材口径差异及教材印刷勘误。

### 1.2 零代码架构边界
- 本站采用**零代码扩展架构**：课程注册表为 `public/content/courses.json`，每门课内容位于 `public/content/<courseId>/`（`course.json` + 各章节目录 `<chId>/notes.md`、`cards.json`、`questions.json`、`img/*.svg`）。
- 仅扩充或优化学习内容时，**禁止修改 `src/` 下的 `.vue` / `.js` 代码**（除非用户明确要求升级前端功能）。

---

## 二、“题—图—解—注”四位一体硬性要求

任何一道进入题库或讲义的核心题目（尤其是计算题、设计题、复核题、识图题），必须同时满足以下四个维度。

### 反面清单 vs 强制标准

| 维度 | ❌ 严禁出现的缩水反例（一票否决） | ✅ 必须达到的黄金标准 |
| --- | --- | --- |
| **题（题干自洽）** | 只放题号和答案；写“如图所示”“见教材例4-3”却无图无参数；漏掉材料牌号、保护层/环境类别、偏心距或查表常数 | 把结构形式、尺寸、材料、荷载、边界条件、所求目标及考试/题目给定参数完整写入 `stem`；多口径时在题干指明主算口径 |
| **图（工程 SVG）** | 题干说“按图分解”“如截面所示”却不配图；直接贴模糊手机拍图；多道构型完全不同的题混用同一张不匹配的图 | 按需绘制高清白底工程 SVG 存入当前章节 `img/*.svg`，在 `questions.json` 的 `image` 字段与 `notes.md` 中绑定 |
| **解（分步推导）** | `calc` 只有 `"计算过程"` + `"结果"` 两步敷衍了事；只给最后得数不列中间值；`short` 题把内容塞进 `steps` 导致页面不显示 | `calc` 至少 **3 步** `steps`，每步写清“公式 → 带单位代入 → 中间结果 → 判定”；`short` 将分条要点与公式直接写入 `answer` |
| **注（易错与勘误）** | `explanation` 只是把 `answer` 换句话抄一遍；发现教材印刷错误或手改数字却不说明，导致用户对答案发懵 | 点明物理/力学本质、高频踩坑点；教材笔误/口径差异必须用 `【教材勘误提醒】`/`【口径对照】` 写清错印值与正解 |

### 2.1 【题】完整题干编写细则
1. **关键已知条件零遗漏**：
   - 结构/钢结构类：构件型号（如 `2L125×10`、`HW250×250×9×14`）、钢号与强屈值（如 Q235B，$f=215\text{ N/mm}^2$、$f_f^w=160\text{ N/mm}^2$）、焊条型号、焊脚尺寸 $h_f$、起落弧是否连续、螺栓等级/直径/行列布置/摩擦面数 $n_f$/抗滑移系数 $\mu$/预拉力 $P$、静力还是动力荷载（$\beta_f$ 取值）、计算长度 $l_{0x}, l_{0y}$、截面对强弱轴所属类别（`a`/`b`/`c` 类）。
   - 混凝土类：截面尺寸（$b, h, b_f', h_f'$）、环境类别（一类 / 二类 a / 二类 b）、混凝土等级（尤其 C60 时 $\alpha_1=0.98, \beta_1=0.78$）、钢筋牌号（HRB400 等）、弯矩/剪力/轴力设计值、已知配筋面积或直径根数。
   - 土力学/结构力学类：土层分层厚度与重度（天然/饱和/浮重度）、地下水位深度、排水条件（CD/CU/UU）、结构跨度/支座类型/刚度比/自由度与质量分布。
2. **多口径处理**：若教材近似取值与现行规范或课堂课件不同（如教材例 4-3 取 $\alpha_1=2/3$ vs 规范表 $0.70$；单排 $a_s=36\text{ mm}$ vs 常规取 $40\text{ mm}$），须在 `stem` 明确主算取值，并在 `explanation` 补充对照结果。

### 2.2 【图】工程 SVG 示意图强制规范
1. **何时必须配 SVG（满足任一条即触发）**：
   - 题干出现“如图所示”“按图”“如下截面/支座/布置”或需要空间想象才能建立坐标系；
   - 涉及截面尺寸与配筋/焊脚定位（单/双筋截面、T 形两类截面、三面围焊、板件拼接）；
   - 涉及偏心荷载与力学简图（牛腿偏心受剪、螺栓群形心坐标系、端板旋转轴、影响线、多自由度动力体系、土压力与渗流流网）；
   - 原教材或手写作业照片自带附图，或同一章节知识点包含必须靠图形建立直觉的核心机理。
2. **SVG 绘图技术标准**：
   - **画布与底色**：默认统一 `viewBox="0 0 640 320"`（横向紧凑图允许适当微调高度如 `270`–`360`），**必须在首行放置纯白背景矩形** `<rect width="640" height="320" fill="#FFFFFF"/>`，确保日间/夜间主题及灯箱放大下均清晰无透底。
   - **安全与字体**：禁用 `<script>`、外部 `<image>` 和外链字体；统一 `font-family="sans-serif"`；标题 `13–14px bold`，副标题 `12px bold`，尺寸与公式 `10–12px`；避免文字叠压或超出画布边缘。
   - **XML 合法性**：属性值或文本节点中的 `<`、`>`、`&` 需写为 `&lt;`、`&gt;`、`&amp;`，推荐优先使用 Unicode 工程符号（`≤`、`≥`、`×`、`±`、`∑`、`√`、`²`、`³`、`°`、`⇒`）。
   - **全站工程配色板**：
     - 主轮廓/正文：`#13202C`；浅灰构件底色：`#F8FAFC` / `#F1F5F9` / `#E2E8F0`
     - 尺寸线/虚线/次要文字：`#475569` / `#4E6072` / `#64748B` / `#CBD5E1`
     - 主受力/受拉强调（工程蓝）：`#1B4FD8`（填充 `#DCE6FF` / `#DBEAFE`）
     - 控制点/焊缝/偏心/超限警示（工程橙）：`#B85D19`（填充 `#FEEBC8`）
     - 对比项/中性线/安全标记（青绿）：`#0F766E`（填充 `#CCFBF1` / `#ECFDF5`）
   - **图面必标要素**：顶部居中或左对齐图标题、核心几何尺寸与偏心距、荷载箭头与符号、形心 `O` / 中和轴虚线 / 最不利点编号（如 `1(最不利)`）、底角或右侧简明公式摘要。
3. **绑定位置与复用原则**：
   - 存储在 `public/content/<courseId>/<chId>/img/<name>.svg`；
   - `questions.json` 中设置 `"image": "img/<name>.svg"`（UI 自动支持白底框与点击灯箱放大，`ExamView.vue` 答题时同样自动渲染）；
   - `notes.md` 中在章节开篇或对应小节嵌入 `![图解说明](img/<name>.svg)`（同样支持点击灯箱放大）。
   - **路径红线**：一律使用**相对路径** `"img/..."`，禁止使用 `/img/...` 或 `public/content/...`（因线上部署路径带 `/study-site/` 基础前缀）。
   - **复用边界**：同章多个典型母题可共用同一张原理对比图（前提是图中标示与题干构型一致）；一旦某道题的几何形状、荷载位置或连接形式与现有图不一致，**必须单独绘制新 SVG**，严禁凑合挂错图！

### 2.3 缺页 / 缺图 / 缺参数处理红线（严禁编造！）
当用户提供的教材照片、PDF 或笔记出现以下情况时：
- 原图被裁切、模糊不可辨认，或缺少某道题的附图页；
- 关键尺寸、荷载值、材料等级或表格参数缺失且无法从已有页面唯一推导。

**处理流程**：
1. **绝对禁止**自行编造“看似合理”的数字或随手画错构型凑数；
2. 优先完成资料完整的问题，并在汇报中**明确列出缺哪一页、哪张图或哪个参数**，请用户补拍/补充后再入库；
3. 若仅对行业通用构造做合理假定（如一类环境单排筋取 $a_s=40\text{ mm}$），必须在题干或步骤中显式写明假定依据；
4. 凡属 AI 根据考纲自行编写、改编或尚未与原题/标准答案逐项核对的题目，`source` 字段**必须包含 `"AI"` 或 `"待核对"`**（前端 `QuestionCard.vue` 会自动渲染黄色提醒标签 `tag-warn`），严禁冒充教材/作业原题。

### 2.4 【解】与【注】编写细则
1. **`calc` 计算题**：
   - `steps` 数组 **不少于 3 步**（常见 3–4 步）：
     - 第 ① 步：明确参数查表值、有效高度/长度扣减、破坏形态或内力分配模型判别；
     - 第 ② 步：计算截面几何特征（$A_w, W_w, I_p, \sum y_i^2, \lambda, x$）并代入核心设计/复核公式；
     - 第 ③ 步：联合验算 / 构造校核 / 选配钢筋或尺寸调整，与规范限值作不等式对比得出结论。
   - 每步 `content` 必须给出 **公式 → 带单位数值代入 → 计算中间值 → 判定结果**。
   - `answer` 给出简洁完整的最终数值、单位及结论（例：`折算应力 $117.93\\text{ N/mm}^2 \\le f_f^w = 160\\text{ N/mm}^2$，满足要求。`）。
2. **`short` 简答题**：
   - **重要前端机制**：`QuestionCard.vue` 对 `short` 题型**只渲染 `question.answer`（不渲染 `steps`）**！因此切勿把简答题答案放进 `steps`。
   - `answer` 需用编号（`1.` `2.`）或项目符号分条作答，核心结论**加粗**，附带必背公式或构造限值；`explanation` 写明评分采分点与记忆口诀。
3. **`explanation` 易错点与教材勘误**：
   - 重点写清：单位换算陷阱（如 $M$ 乘 $10^6$、$V$ 乘 $10^3$）、易混淆公式对比（如抗剪 $S$ vs 折算应力 $S_1$、摩擦型线性叠加 vs 承压型平方和）、以及原书印刷勘误。
   - 发现教材印刷错误或作业手改参数时，须用 `【教材勘误提醒】` 标明“教材原文错印为 X，按题干条件正确计算应为 Y”。

---

## 三、前端渲染底层机制与防踩坑清单

以下规则直接对应 `src/` 实际代码逻辑，违反任何一条都将导致渲染异常、判分失败或进度串题：

1. **全局 ID 唯一性（`src/lib/storage.js`）**：
   - 刷题记录、错题本、收藏状态、闪卡记忆进度均以全局唯一的 `id` 作为字典键（未按课程隔离）。
   - **命名规范**：
     - 题目 ID：`<课程缩写>-<章节>-<三位序号或短slug>`，如 `steel-ch04-016`、`rc-ch04-013`、`soil-ch03-001`；
     - 闪卡 ID：`<课程缩写>-c<序号>` 或 `<课程缩写>-<章节>-c<序号>`，如 `steel-c51`、`rc-c27`；
     - **全站不可重名**！优化已有题目时**必须保留原 `id`**，避免清空用户已有错题和学习进度。
2. **HTML 标签禁用（`src/lib/markdown.js`）**：
   - `markdown-it` 配置为 `html: false, breaks: true`。
   - **严禁**在 `notes.md`、`cards.json`、`questions.json` 中使用 `<br>`、`<sup>`、`<sub>`、`<table>`、`<span>`、`<div>` 等 HTML 标签（会被直接原样转义显示！），请全部改用标准 Markdown 与 KaTeX `$...$` / `$$...$$`。
3. **JSON 内 LaTeX 双写反斜杠与控制字符红线**：
   - 在 JSON 字符串中，**所有 LaTeX 命令的反斜杠必须双写**（`\\frac`、`\\text`、`\\beta`、`\\tau`、`\\rho`、`\\nu`、`\\times`、`\\le`、`\\ge`、`\\sum`、`\\sqrt`）。
   - 若误写为单反斜杠，`\t`（`\text`, `\tau`, `\times`）、`\b`（`\beta`）、`\f`（`\frac`）、`\r`（`\rho`, `\right`）、`\n`（`\nu`, `\neq`）会被 JSON 解析为制表符、退格符、换页符、回车符或换行符，导致公式乱码甚至 `JSON.parse` 崩溃！
4. **客观题格式约束（`src/components/QuestionCard.vue` & `src/views/ExamView.vue`）**：
   - `single` / `multi`：前端用正则 `/^\s*([A-Z])[\.、\s]/` 提取选项字母，因此 `options` 每项必须以 `"A. "`、`"B. "` 等大写字母加英文点开头；`single.answer` 为单字母字符串（如 `"B"`），`multi.answer` 为字母数组（如 `["A", "C"]`）。注：目前 `ExamView.vue` 自测组卷模式未单独适配 `multi` 复选框（仅在章节/随机刷题 `QuestionCard.vue` 中完美支持），章节核心客观题如供模拟抽卷使用，宜以 `single` / `judge` / `blank` 为主。
   - `judge`：`answer` **必须是布尔值 `true` 或 `false`**，严禁写 `"true"`、`"√"` 或 `"对"`。
   - `blank`：题干空位固定用四个下划线 `____`，数量必须与 `answer` 数组长度一致；**注意 `QuestionCard.vue` 将填空参考答案按纯文本渲染（不经 KaTeX），判分逻辑 `normalizeBlank` 会去空格、转英文括号逗号并转小写**。因此 `blank.answer` 应使用清晰可输入的纯文本或 Unicode 符号（如 `["0.7hf", "0.7 h_f"]`、`["2", "2.0"]`、`["ξ_b", "ξb"]`），切勿将生硬的 `\\frac{...}` 作为唯一或首选展示答案。
5. **`source` 警告触发机制（`QuestionCard.vue`）**：
   - 当 `source` 字段包含 `"AI"` 或 `"待核对"` 时，UI 自动以黄色警示标签（`tag-warn`）呈现，用于提醒用户核对非原题来源或待确认口径。
6. **`notes.md` 目录速跳提取规则（`src/views/ChapterView.vue`）**：
   - 仅提取顶层 `## ` 二级标题（匹配正则 `/^##\s+(.+)$/`）生成页内快速目录按钮。二级标题应简明扼要（建议 8–22 字，避免塞入复杂长公式）。

---

## 四、分文件质量标准与黄金范例

### 4.1 课程注册与清单（`courses.json` & `course.json`）
- `public/content/courses.json` 追加或维护课程索引：
  ```json
  { "id": "concrete-structure", "name": "混凝土结构原理", "color": "#475569", "icon": "🧱", "examDate": "2027-01-16" }
  ```
- `public/content/<courseId>/course.json`：
  - `examInfo` 须清晰写明**教材版本、依据规范、考试题型分值（如有）、已整理入库的老师必做题/作业题范围及特殊口径说明**。
  - `chapters[]` 必填字段：`id`、`title`、`subtitle`、`priority`（`3` 核心重点 / `2` 常规 / `1` 绪论备查；模拟自测优先抽取 `priority >= 2` 章节），选修拓展章节可设 `"supplementary": true`。

### 4.2 章节笔记（`notes.md`）标准骨架
每章 `notes.md` 应包含以下完整模块（参考 `steel-structure/ch04/notes.md`、`concrete-structure/ch04/notes.md`）：
1. **一级标题 + `> 考情定位` 引用块**：点明客观题/简答高频词、计算母题清单、老师点名例题/作业题号；
2. **全景工程图解**：紧随考情定位嵌入本章核心原理对比 SVG（`![...](img/chXX-xxx.svg)`）；
3. **老师点名例题/作业速览（如有）**：按题号简要梳理审题抓手、关键中间结果与最终答案对照；
4. **核心概念与对比表格**：用 Markdown 表格对比易混工况（如摩擦型 vs 承压型、适筋 vs 超筋 vs 少筋、流土 vs 管涌）；
5. **标准化 `【解题流程卡】`**：给出按步编号的解题 SOP、公式、适用条件与单位；
6. **高频易错点与教材勘误对照**。

### 4.3 闪卡（`cards.json`）标准与黄金范例
- 聚焦**高频记忆点、核心公式与系数、构造限值、物理机理辨析、解题口诀、勘误对照**，严禁堆砌无意义“水卡”。
- 重点章节（`priority: 3`）建议 8–18 张高密度卡；正面提问具体可测，背面分点加粗并解释“为什么”。

```json
[
  {
    "id": "steel-c53",
    "tags": ["第4章", "承压型高强螺栓", "教材重点"],
    "front": "承压型高强度螺栓在拉剪共同作用时，除了栓杆的拉剪平方和公式，还必须补充哪项孔壁承压验算？",
    "back": "必须补充验算孔壁承压（教材 p.92 划线重点）：\n$$N_v \\le \\frac{N_c^b}{1.2}$$\n其中 $1.2$ 为**承压强度设计值降低系数**；另外承压型高强螺栓允许板件滑移，**不得用于直接承受动力荷载的结构**。"
  }
]
```

### 4.4 题库（`questions.json`）黄金范例

#### ① 计算题黄金范例（完整题干 + 配图 + ≥3步推导 + 易错注记）
```json
{
  "id": "steel-ch04-016",
  "type": "calc",
  "tags": ["第4章", "三面围焊", "教材例4-3", "★★★重点"],
  "outlineRef": "老师通知必做：教材例4-3（角钢与节点板三面围焊）",
  "difficulty": 2,
  "source": "教材例4-3（老师通知必做·★★★重点）",
  "image": "img/ch04-angle-bracket.svg",
  "stem": "钢桁架中双角钢腹杆 $2\\text{L}125\\times 10$ 与厚度为 $8\\text{ mm}$ 的节点板采用三面围焊连接（绕角连续施焊），承受静力轴心力 $N$。已知搭接长度（肢背焊缝长度）$l_1 = 300\\text{ mm}$，角钢肢宽 $b = 125\\text{ mm}$，焊脚尺寸均取 $h_f = 8\\text{ mm}$，钢材为 Q235B，手工焊，焊条为 E43 型（$f_f^w = 160\\text{ N/mm}^2$，静力正面角焊缝 $\\beta_f = 1.22$）。按教材近似取等边角钢内力分配系数 $\\alpha_1 = 2/3$、$\\alpha_2 = 1/3$，试确定该连接的轴心受拉承载力 $N$ 及肢尖焊缝所需实际长度 $l_2$。",
  "steps": [
    {
      "title": "① 计算正面角焊缝分担的轴心拉力 $N_3$",
      "content": "端角绕角连续施焊，正面角焊缝计算长度取角钢肢宽 $l_{w3} = b = 125\\text{ mm}$（**不扣除起落弧**），双角钢共两条正面角焊缝：\n$$N_3 = 2 \\times 0.7 h_{f3} l_{w3} \\beta_f f_f^w = 2 \\times 0.7 \\times 8 \\times 125 \\times 1.22 \\times 160 = 273.28\\times 10^3\\text{ N} = 273.28\\text{ kN}$$"
    },
    {
      "title": "② 由肢背侧焊缝承载力反算总设计拉力 $N$",
      "content": "肢背侧面角焊缝仅一端为自由端（另一端绕角连续），故计算长度扣除 $1 h_f$：\n$$l_{w1} = l_1 - h_f = 300 - 8 = 292\\text{ mm}$$\n满足构造要求 $8h_f = 64\\text{ mm} \\le 292\\text{ mm} \\le 60h_f = 480\\text{ mm}$。\n肢背两条侧焊缝能承受的最大拉力：\n$$N_1 = 2 \\times 0.7 h_f l_{w1} f_f^w = 2 \\times 0.7 \\times 8 \\times 292 \\times 160 = 523.26\\times 10^3\\text{ N} = 523.26\\text{ kN}$$\n代入内力分配公式 $N_1 = \\alpha_1 N - \\dfrac{N_3}{2}$（取教材近似 $\\alpha_1 = 2/3$）：\n$$N = \\frac{N_1 + N_3 / 2}{\\alpha_1} = \\frac{523.26 + 273.28 / 2}{2/3} = 989.86\\text{ kN} \\approx 990\\text{ kN}$$"
    },
    {
      "title": "③ 求肢尖侧焊缝分担拉力 $N_2$ 与所需长度 $l_2$",
      "content": "肢尖焊缝分担的轴心力（$\\alpha_2 = 1/3$）：\n$$N_2 = \\alpha_2 N - \\frac{N_3}{2} = \\frac{1}{3} \\times 989.86 - 136.64 = 193.31\\text{ kN}$$\n所需肢尖焊缝计算长度：\n$$l_{w2} = \\frac{N_2}{2 \\times 0.7 h_f f_f^w} = \\frac{193.31 \\times 10^3}{2 \\times 0.7 \\times 8 \\times 160} = 107.9\\text{ mm} > 8h_f = 64\\text{ mm}$$\n加上自由端起落弧 $1 h_f = 8\\text{ mm}$，实际施焊长度 $l_2 = 107.9 + 8 = 115.9\\text{ mm}$，**取 $l_2 = 120\\text{ mm}$**。"
    }
  ],
  "answer": "连接承载力 $N = 989.86\\text{ kN}$（约 $990\\text{ kN}$），肢尖焊缝计算长度 $l_{w2} = 107.9\\text{ mm}$，实际取 $l_2 = 120\\text{ mm}$。",
  "explanation": "【教材与规范口径对比】教材 p.54 手写重点标注取 $\\alpha_1 = 2/3$；若按规范表对等边角钢查 $\\alpha_1 = 0.70, \\alpha_2 = 0.30$，则算得 $N = 942.7\\text{ kN}, l_{w2} = 81.6\\text{ mm}$（$l_2 = 90\\text{ mm}$）；若按两端均扣 $2h_f$ 则 $l_{w1}=284\\text{ mm}, N=968.4\\text{ kN}$。考场务必看清题目给定的 $\\alpha_1$ 值及扣减口径。"
}
```

#### ② 客观题与简答题黄金范例
```json
[
  {
    "id": "rc-ch04-003",
    "type": "single",
    "tags": ["第4章", "界限受压区", "高频"],
    "outlineRef": "4.4.4 界限相对受压区高度",
    "difficulty": 1,
    "source": "刘立新《混凝土结构原理》第4版 核心考点",
    "stem": "当混凝土强度等级为 C30、纵向受拉钢筋采用 HRB400 时，单筋受弯构件的界限相对受压区高度 $\\xi_b$ 与最大截面抵抗矩系数 $\\alpha_{s,\\max}$ 分别为（ ）。",
    "options": [
      "A. $\\xi_b = 0.550,\\; \\alpha_{s,\\max} = 0.399$",
      "B. $\\xi_b = 0.518,\\; \\alpha_{s,\\max} = 0.384$",
      "C. $\\xi_b = 0.482,\\; \\alpha_{s,\\max} = 0.366$",
      "D. $\\xi_b = 0.499,\\; \\alpha_{s,\\max} = 0.375$"
    ],
    "answer": "B",
    "explanation": "C50 及以下配 HRB400 钢筋时 ξ_b = 0.518，α_s,max = ξ_b(1 - 0.5ξ_b) = 0.384（HRB500 时 ξ_b = 0.482；C60 配 HRB400 时 ξ_b = 0.499）。"
  },
  {
    "id": "rc-ch04-007",
    "type": "judge",
    "tags": ["第4章", "双筋截面"],
    "outlineRef": "4.6 双筋矩形截面",
    "difficulty": 2,
    "source": "刘立新《混凝土结构原理》第4版 核心考点",
    "stem": "在双筋矩形截面受弯构件承载力计算中，只要保证 $\\xi \\le \\xi_b$，受压钢筋 $A_s'$ 就一定能达到抗压屈服强度 $f_y'$。（ ）",
    "answer": false,
    "explanation": "错误。受压钢筋能否屈服取决于 x ≥ 2a_s'（中和轴距受压边缘不能太浅）；若 x < 2a_s'，受压钢筋处于低应变区不能屈服。"
  },
  {
    "id": "steel-ch04-008",
    "type": "blank",
    "tags": ["第4章", "螺栓构造"],
    "outlineRef": "考试说明第4章：螺栓连接构造要求",
    "difficulty": 1,
    "source": "2026考试说明考点·标准原理",
    "stem": "钢结构螺栓排列中，螺栓中心至构件边缘的最小端距不应小于____$d_0$，相邻两螺栓的最小中心距不应小于____$d_0$（$d_0$ 为孔径）。",
    "answer": [
      ["2", "2.0"],
      ["3", "3.0"]
    ],
    "explanation": "螺栓构造间距关键数字：顺内力端距 ≥ 2.0d_0，中距 ≥ 3.0d_0，垂直内力切边边距 ≥ 1.5d_0（轧制边 ≥ 1.2d_0）。"
  },
  {
    "id": "rc-ch04-011",
    "type": "short",
    "tags": ["第4章", "简答"],
    "outlineRef": "4.3 破坏形态对比",
    "difficulty": 2,
    "source": "刘立新《混凝土结构原理》第4版 核心考点",
    "stem": "为什么工程上严禁设计“少筋梁”和“超筋梁”？如果某工地梁截面高度受到净空限制导致单筋计算超筋，该如何处理？",
    "answer": "1. **严禁原因**：少筋梁受拉区一开裂立即脆断（$M_u < M_{\\text{cr}}$），超筋梁受拉筋未屈服受压区混凝土突然压碎，**两者均属无明显变形预兆的脆性破坏**；\n2. **净空受限时的处理**：若截面高度 $h$ 不能增加，可优先采用**双筋截面**（在受压区配置抗压纵筋 $A_s'$），也可适当加宽截面 $b$ 或提高混凝土强度等级 $f_c$。",
    "explanation": "先答为什么禁止（脆性、无预兆），再答受限截面解法（双筋为主、加宽、提混凝土等级）。"
  }
]
```

### 4.5 工程 SVG 标准骨架模板
```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320" width="640" height="320">
  <rect width="640" height="320" fill="#FFFFFF"/>
  <defs>
    <marker id="arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B4FD8"/>
    </marker>
    <marker id="arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#B85D19"/>
    </marker>
  </defs>

  <text x="20" y="24" font-size="14" font-weight="bold" fill="#13202C" font-family="sans-serif">第X章 图解：简明标题（标明对应母题/概念）</text>
  <line x1="20" y1="34" x2="620" y2="34" stroke="#E2E8F0" stroke-width="1"/>

  <!-- 1. 构件/截面轮廓（#13202C 描边 + #F8FAFC 填充） -->
  <!-- 2. 关键尺寸线与数值标注（#475569） -->
  <!-- 3. 荷载箭头与形心/中和轴/最不利点（#1B4FD8 / #B85D19 / #0F766E） -->
  <!-- 4. 底部或右侧公式与结论提示框（#F8FAFC 背景 + #E2E8F0 边框） -->
</svg>
```

---

## 五、工程化质检与交付清单（执行完才算完工）

每次修改或新增课程内容，必须按顺序通过以下 **4 道质量门禁**：

### Gate 1：计算数值脚本先行验算（写入 JSON 前执行）
- 在写入任何计算题步骤前，先运行 Node.js 计算脚本（在 `d:\房建作业\study-site` 执行 `node --input-type=module -e "..."` 或临时验算命令，**勿在项目目录遗留临时脚本**）逐项验算：
  - 所有单位换算（$\text{kN}\cdot\text{m} \leftrightarrow \text{N}\cdot\text{mm}$、$\text{cm}^2 \leftrightarrow \text{mm}^2$）；
  - 查表插值（如轴压稳定系数 $\varphi$ 线性插值）、界限判别、适用条件（如 $x \ge 2a_s'$、$\rho \ge \rho_{\min}$、$8h_f \le l_w \le 60h_f$）；
  - 确认 `steps` 中每个中间数字与最终 `answer` 严格一致。

### Gate 2：运行全站数据、转义与资产完整性校验脚本
在 `d:\房建作业\study-site` 目录下的 PowerShell 中执行以下一键质检脚本（注意 `package.json` 为 `"type": "module"`）：

```powershell
@'
import fs from 'node:fs'
import path from 'node:path'

const contentDir = 'public/content'
const courses = JSON.parse(fs.readFileSync(path.join(contentDir, 'courses.json'), 'utf8'))
const qIds = new Set(), cIds = new Set(), errors = [], warnings = []

function scanStrings(val, ctx, fn) {
  if (typeof val === 'string') fn(val, ctx)
  else if (Array.isArray(val)) val.forEach((v, i) => scanStrings(v, `${ctx}[${i}]`, fn))
  else if (val && typeof val === 'object') Object.entries(val).forEach(([k, v]) => scanStrings(v, `${ctx}.${k}`, fn))
}

function checkMdImages(text, chDir, ctx) {
  const re = /!\[[^\]]*\]\(([^)]+)\)/g
  let m
  while ((m = re.exec(text)) !== null) {
    const src = m[1].trim()
    if (/^(https?:|data:|\/)/.test(src)) warnings.push(`${ctx}: 非相对图片路径 "${src}"`)
    else if (!fs.existsSync(path.resolve(chDir, src))) errors.push(`${ctx}: 缺失图片文件 "${src}"`)
  }
}

for (const meta of courses) {
  const cDir = path.join(contentDir, meta.id)
  const coursePath = path.join(cDir, 'course.json')
  if (!fs.existsSync(coursePath)) { errors.push(`缺失 ${coursePath}`); continue }
  const course = JSON.parse(fs.readFileSync(coursePath, 'utf8'))

  for (const ch of course.chapters || []) {
    const chDir = path.join(cDir, ch.id)
    const notesPath = path.join(chDir, 'notes.md')
    const cardsPath = path.join(chDir, 'cards.json')
    const qPath = path.join(chDir, 'questions.json')

    if (!fs.existsSync(notesPath)) errors.push(`缺失 ${notesPath}`)
    else checkMdImages(fs.readFileSync(notesPath, 'utf8'), chDir, `${meta.id}/${ch.id}/notes.md`)

    if (!fs.existsSync(cardsPath)) errors.push(`缺失 ${cardsPath}`)
    else {
      const cards = JSON.parse(fs.readFileSync(cardsPath, 'utf8'))
      cards.forEach((c, i) => {
        const ctx = `${meta.id}/${ch.id}/cards[${i}](${c.id})`
        if (!c.id) errors.push(`${ctx}: 缺少 id`)
        else if (cIds.has(c.id)) errors.push(`${ctx}: 卡片 id 重复 "${c.id}"`)
        else cIds.add(c.id)
        if (!c.front || !c.back) errors.push(`${ctx}: front/back 不能为空`)
        scanStrings(c, ctx, (s, p) => {
          if (/[\x00-\x09\x0B\x0C\x0E-\x1F]/.test(s) || /\r/.test(s)) errors.push(`${p}: 含控制字符(疑似单写\\t/\\b/\\f/\\r)`)
          if (/<(br|sup|sub|table|div|span|img)\b/i.test(s)) warnings.push(`${p}: 含HTML标签(站内html:false不渲染)`)
        })
        checkMdImages(`${c.front || ''}\n${c.back || ''}`, chDir, ctx)
      })
    }

    if (!fs.existsSync(qPath)) errors.push(`缺失 ${qPath}`)
    else {
      const qs = JSON.parse(fs.readFileSync(qPath, 'utf8'))
      qs.forEach((q, i) => {
        const ctx = `${meta.id}/${ch.id}/questions[${i}](${q.id})`
        if (!q.id) errors.push(`${ctx}: 缺少 id`)
        else if (qIds.has(q.id)) errors.push(`${ctx}: 题目 id 重复 "${q.id}"`)
        else qIds.add(q.id)
        if (!q.stem) errors.push(`${ctx}: stem 不能为空`)
        if (q.image) {
          if (/^(https?:|data:|\/)/.test(q.image)) warnings.push(`${ctx}: image 非相对路径 "${q.image}"`)
          else if (!fs.existsSync(path.resolve(chDir, q.image))) errors.push(`${ctx}: 缺失配图 "${q.image}"`)
        }
        if (q.type === 'single') {
          if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${ctx}: single 选项不足`)
          if (typeof q.answer !== 'string' || !/^[A-Z]$/.test(q.answer)) errors.push(`${ctx}: single answer 必须为单字母`)
        } else if (q.type === 'multi') {
          if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${ctx}: multi 选项不足`)
          if (!Array.isArray(q.answer) || q.answer.length < 1) errors.push(`${ctx}: multi answer 必须为字母数组`)
        } else if (q.type === 'judge') {
          if (typeof q.answer !== 'boolean') errors.push(`${ctx}: judge answer 必须为布尔值 true/false`)
        } else if (q.type === 'blank') {
          if (!Array.isArray(q.answer) || q.answer.length < 1) errors.push(`${ctx}: blank answer 必须为数组`)
          const blanks = (String(q.stem).match(/____/g) || []).length
          if (blanks !== (q.answer || []).length) errors.push(`${ctx}: 题干 ____ 数量(${blanks})与 answer 数量不一致`)
        } else if (q.type === 'short') {
          if (typeof q.answer !== 'string' || !q.answer.trim()) errors.push(`${ctx}: short answer 不能为空`)
        } else if (q.type === 'calc') {
          if (!Array.isArray(q.steps) || q.steps.length < 3) warnings.push(`${ctx}: calc steps 少于 3 步 (${(q.steps || []).length})`)
          if (!q.answer) errors.push(`${ctx}: calc answer 不能为空`)
        } else {
          errors.push(`${ctx}: 未知题型 "${q.type}"`)
        }
        scanStrings(q, ctx, (s, p) => {
          if (/[\x00-\x09\x0B\x0C\x0E-\x1F]/.test(s) || /\r/.test(s)) errors.push(`${p}: 含控制字符(疑似单写\\t/\\b/\\f/\\r)`)
          if (/<(br|sup|sub|table|div|span|img)\b/i.test(s)) warnings.push(`${p}: 含HTML标签(站内html:false不渲染)`)
        })
        checkMdImages(JSON.stringify(q), chDir, ctx)
      })
    }

    const imgDir = path.join(chDir, 'img')
    if (fs.existsSync(imgDir)) {
      for (const f of fs.readdirSync(imgDir)) {
        if (!f.endsWith('.svg')) continue
        const svg = fs.readFileSync(path.join(imgDir, f), 'utf8')
        if (!svg.includes('<svg') || !svg.includes('viewBox')) errors.push(`${meta.id}/${ch.id}/img/${f}: 缺少 <svg> 或 viewBox`)
        if (!/fill="#(?:FFFFFF|fff(?:fff)?|white)"/i.test(svg)) warnings.push(`${meta.id}/${ch.id}/img/${f}: 建议添加白底 <rect fill="#FFFFFF"/>`)
        if (/<script|<foreignObject/i.test(svg)) errors.push(`${meta.id}/${ch.id}/img/${f}: 禁止包含 script/foreignObject`)
      }
    }
  }
}

console.log(`校验完成：${courses.length} 门课，${cIds.size} 张闪卡，${qIds.size} 道题目`)
console.log(`Errors (${errors.length}):`, errors)
console.log(`Warnings (${warnings.length}) [前20条]:`, warnings.slice(0, 20))
if (errors.length > 0) process.exit(1)
'@ | node --input-type=module -
```

- **强制放行标准**：
  1. `Errors` 必须为 **`0`**；
  2. **本次新增或修改的所有章节**中，`calc steps < 3`、HTML 标签、图片路径或 SVG 白底相关 `Warnings` 必须为 **`0`**。

### Gate 3：全站生产构建验证
在 `d:\房建作业\study-site` 执行：
```powershell
npm run build
```
必须以退出码 `0` 完成，无 Vite / PWA / JSON 报错。

### Gate 4：最终交付汇报与部署提醒
完成交付时，Agent 必须向用户提供：
1. **改动文件清单**：明确新增/修改了哪些课程与章节的 `notes.md`、`cards.json`、`questions.json`、`img/*.svg`；
2. **数据与验算核对**：本次新增/修改的卡片数、题目数、SVG 配图数，数值验算脚本关键结果，是否有教材勘误或 AI 补充标注；
3. **缺项声明（如有）**：明确指出未提供的缺失附图页或参数；
4. **验证结果**：Gate 2 质检输出（0 Error、本轮改动章节 0 Warning）及 `npm run build` 成功状态；
5. **发布提醒**：明确提醒用户打开 **GitHub Desktop → 填写更新说明 → Commit to main → Push origin**，等待 1–2 分钟 GitHub Actions 变绿后再在手机端刷新（PWA 会自动拉取更新）。
