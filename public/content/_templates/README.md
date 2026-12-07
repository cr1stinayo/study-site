# 零代码新增课程模板说明

后续拿到《土力学》《混凝土结构》资料或需要添加《日语》课程时，按下面 3 步操作即可：

1. 在 `public/content/` 下新建目录，例如 `soil-mechanics/`（或 `japanese/`）。
2. 在新建目录中创建 `course.json`，格式如下：
```json
{
  "id": "soil-mechanics",
  "name": "土力学",
  "examInfo": "题型与分值说明...",
  "chapters": [
    { "id": "ch01", "title": "第1章 土的物理性质及工程分类", "subtitle": "三相指标换算与击实试验", "priority": 3 }
  ]
}
```
3. 在每个章节目录（如 `ch01/`）中放入 `notes.md`、`cards.json`、`questions.json`（及可选 `img/` 文件夹），最后在 `public/content/courses.json` 追加一行：
```json
{ "id": "soil-mechanics", "name": "土力学", "color": "#0F766E", "icon": "🪨", "examDate": "2027-01-14" }
```
保存后无需修改任何 `.vue` 或 `.js` 代码，刷新页面即自动识别新课程。
