好的，这里是完整的题库文件格式说明文档。你可以把它保存下来，以后每次新增题库时参照这个规范编写即可。

---

## 📚 题库文件格式规范（JSON）

### 一、文件存放位置

所有题库文件必须放置在 `backend/exams/` 文件夹下，文件名必须以 `.json` 结尾，例如：

```
backend/exams/
├── javascript_basics.json
├── python_basics.json
└── math_midterm.json
```

系统会自动扫描该目录下所有 `.json` 文件，读取其 `title` 字段作为首页显示的题库名称。

---

### 二、JSON 整体结构

```json
{
  "title": "题库名称（显示在首页按钮上）",
  "description": "题库简介（可选，建议填写）",
  "questions": [
    { ... },  // 题目1
    { ... },  // 题目2
    ...
  ]
}
```

| 字段            | 类型  | 必填  | 说明                  |
|:------------- |:--- |:--- |:------------------- |
| `title`       | 字符串 | ✅ 是 | 题库名称，将显示在首页按钮上      |
| `description` | 字符串 | 可选  | 题库描述，目前仅作备注，后续可用于展示 |
| `questions`   | 数组  | ✅ 是 | 题目列表，至少包含 1 道题      |

---

### 三、单个题目对象结构

```json
{
  "id": 1,
  "type": "single",
  "question": "题目内容",
  "options": ["A. 选项1", "B. 选项2", "C. 选项3", "D. 选项4"],
  "answer": ["A"],
  "explanation": "题目解析（提交后显示）"
}
```

| 字段            | 类型     | 必填   | 说明                                            |
|:------------- |:------ |:---- |:--------------------------------------------- |
| `id`          | 数字/字符串 | ✅ 是  | 题目唯一标识，同一题库内不可重复                              |
| `type`        | 字符串    | ✅ 是  | 题型，只能取：`single`、`multiple`、`judge`、`fill`     |
| `question`    | 字符串    | ✅ 是  | 题干内容                                          |
| `options`     | 字符串数组  | ✅ 是  | 选项列表。**判断题也需提供 `["正确", "错误"]`；填空题可留空数组 `[]`** |
| `answer`      | 字符串数组  | ✅ 是  | 正确答案，**即使单选题也必须是数组**（如 `["A"]`）               |
| `explanation` | 字符串    | 推荐填写 | 题目解析，提交后展示给用户，帮助理解知识点                         |

---

### 四、各题型详细说明

#### 1. 单选题 `"type": "single"`

- `options` 必须包含所有可选项，建议以 `A. `、`B. ` 开头。
- `answer` 数组包含一个正确选项（如 `["A"]`）。

```json
{
  "id": 1,
  "type": "single",
  "question": "以下哪个关键字用于声明变量？",
  "options": ["A. var", "B. int", "C. string", "D. bool"],
  "answer": ["A"],
  "explanation": "var 是 JavaScript 中传统的变量声明关键字。"
}
```

#### 2. 多选题 `"type": "multiple"`

- `options` 同上。
- `answer` 数组包含所有正确选项，**顺序无关**，判分时会自动转为集合比较。

```json
{
  "id": 2,
  "type": "multiple",
  "question": "以下哪些是 JavaScript 的基本数据类型？",
  "options": ["A. Number", "B. String", "C. Object", "D. Boolean"],
  "answer": ["A", "B", "D"],
  "explanation": "基本数据类型包括 Number、String、Boolean、Null、Undefined、Symbol。"
}
```

#### 3. 判断题 `"type": "judge"`

- `options` 固定为 `["正确", "错误"]`。
- `answer` 数组包含一个元素，即 `["正确"]` 或 `["错误"]`。

```json
{
  "id": 3,
  "type": "judge",
  "question": "JavaScript 是弱类型语言。",
  "options": ["正确", "错误"],
  "answer": ["正确"],
  "explanation": "JavaScript 变量声明时无需指定类型，且可以在运行时改变类型。"
}
```

#### 4. 填空题 `"type": "fill"`

- `options` 应为空数组 `[]`。
- `answer` 数组包含一个或多个可接受的正确答案（如 `["console.log"]` 或 `["console.log", "console.info"]`）。  
  判分时会将用户输入去除首尾空格后与数组中的每一项进行**完全匹配**，匹配任一即算正确。

```json
{
  "id": 4,
  "type": "fill",
  "question": "在控制台输出内容的方法是 ______。",
  "options": [],
  "answer": ["console.log"],
  "explanation": "console.log() 是最常用的控制台输出方法。"
}
```

> 💡 填空题如果允许多种答案，可以在 `answer` 数组中列出所有等价答案，例如：  
> `"answer": ["parseInt", "parseInt()", "Number.parseInt"]`

---

### 五、完整示例（`javascript_basics.json`）

```json
{
  "title": "JavaScript 基础",
  "description": "变量、数据类型与基本语法",
  "questions": [
    {
      "id": 1,
      "type": "single",
      "question": "以下哪个关键字用于声明变量？",
      "options": ["A. var", "B. int", "C. string", "D. bool"],
      "answer": ["A"],
      "explanation": "var 是 JavaScript 中传统的变量声明关键字。"
    },
    {
      "id": 2,
      "type": "multiple",
      "question": "以下哪些是 JavaScript 的基本数据类型？",
      "options": ["A. Number", "B. String", "C. Object", "D. Boolean"],
      "answer": ["A", "B", "D"],
      "explanation": "基本数据类型包括 Number、String、Boolean、Null、Undefined、Symbol。"
    },
    {
      "id": 3,
      "type": "judge",
      "question": "JavaScript 是弱类型语言。",
      "options": ["正确", "错误"],
      "answer": ["正确"],
      "explanation": "JavaScript 变量声明时无需指定类型，且可以在运行时改变类型。"
    },
    {
      "id": 4,
      "type": "fill",
      "question": "在控制台输出内容的方法是 ______。",
      "options": [],
      "answer": ["console.log"],
      "explanation": "console.log() 是最常用的控制台输出方法。"
    }
  ]
}
```

---

### 六、常见问题与注意事项

| 问题                   | 正确做法                                          |
|:-------------------- |:--------------------------------------------- |
| **JSON 格式错误**        | 使用在线 JSON 校验工具（如 json.cn）检查，确保没有多余逗号、注释或中文引号。 |
| **答案数组未使用**          | 即使单选题，答案也必须写成数组 `["A"]`，而不是字符串 `"A"`。         |
| **判断题选项未填写**         | 必须提供 `"options": ["正确", "错误"]`，否则前端渲染异常。      |
| **文件名与 `title` 不一致** | 文件名可以任意（如 `js.json`），但首页显示的是 `title` 字段内容。    |
| **添加新题库后未刷新**        | 后端会自动扫描，前端刷新页面即可看到新按钮。                        |

---

按照这个规范，你只需写好 JSON 文件放入 `exams/` 目录，系统就会自动识别并展示，真正做到零配置添加题库。如果还有其他疑问，随时问我～
