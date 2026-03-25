# web 目录前端文件如何连接（HTML/CSS/JavaScript）

对应目录：

- HTML：[web/index.html](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/web/index.html)
- CSS：[web/styles.css](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/web/styles.css)
- JS：[web/app.js](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/web/app.js)

## 1) 三个文件是怎么“连”起来的

### 1.1 HTML 引入 CSS

HTML 的 `<head>` 里有：

```html
<link rel="stylesheet" href="./styles.css" />
```

这表示：浏览器加载页面时，会同时下载并应用 `styles.css`，CSS 里写的 `.container`、`.list` 等规则会作用到 HTML 里对应 class 的元素上。

### 1.2 HTML 引入 JS

HTML 的最底部有：

```html
<script src="./app.js"></script>
```

这表示：浏览器解析完页面结构后，会执行 `app.js`。`app.js` 通过 DOM API（例如 `document.getElementById`）拿到 HTML 元素，然后：

- 给元素绑定事件（提交表单、点击按钮）
- 发起网络请求（fetch 调后端 API）
- 根据数据动态生成列表 DOM
- 修改某些元素的文本/显示隐藏

## 2) HTML：id 和 class 分别给谁用

你可以把 HTML 里的两个属性理解为：

- `id="xxx"`：更像“唯一身份证”，通常给 JS 用来精确找到某一个元素
- `class="xxx"`：更像“样式标签”，通常给 CSS 用来批量套样式（JS 也会用 class 做状态切换）

在本项目里：

- JS 主要用 `id` 找元素（例如 `todo-form`、`todo-list`）
- CSS 主要用 `class` 定义样式（例如 `.list`、`.empty`、`.status`）

## 3) els 是干什么的（JS 与 HTML 的“连接表”）

在 [app.js](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/web/app.js) 里：

```js
const els = {
  form: document.getElementById("todo-form"),
  title: document.getElementById("todo-title"),
  list: document.getElementById("todo-list"),
  empty: document.getElementById("empty"),
  status: document.getElementById("status"),
  reload: document.getElementById("reload"),
  apiBase: document.getElementById("api-base"),
  healthLink: document.getElementById("health-link"),
  todosLink: document.getElementById("todos-link")
};
```

`els` 的作用：把页面上常用的 DOM 元素“集中缓存”起来，后面写代码就不用反复 `document.getElementById(...)`。

你可以把它理解成“页面控件的引用集合”。

### 3.1 els 每个字段对应哪个 HTML 元素

对应关系都在 [index.html](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/web/index.html)：

- `els.form` ↔ `<form id="todo-form">`：提交新增 Todo
- `els.title` ↔ `<input id="todo-title">`：输入框
- `els.list` ↔ `<ul id="todo-list" class="list"></ul>`：Todo 列表容器
- `els.empty` ↔ `<div id="empty" class="empty">暂无数据</div>`：空状态提示
- `els.status` ↔ `<span id="status" class="status"></span>`：操作提示（加载中/失败原因）
- `els.reload` ↔ `<button id="reload" class="link">刷新</button>`：手动刷新按钮
- `els.apiBase` ↔ `<code id="api-base"></code>`：显示当前 API_BASE 信息
- `els.healthLink` ↔ `<a id="health-link">/api/health</a>`：可点击的健康检查链接
- `els.todosLink` ↔ `<a id="todos-link">/api/todos</a>`：可点击的 todos 链接

## 4) CSS 里的 .status / .empty / .list 等是什么

这些是 CSS 的“类选择器”。意思是：

- `.status { ... }`：匹配所有 `class="status"` 的元素
- `.empty { ... }`：匹配所有 `class="empty"` 的元素
- `.list { ... }`：匹配所有 `class="list"` 的元素

它们主要负责页面显示效果，不直接负责业务逻辑。

### 4.1 `.status`（对应操作提示区域）

HTML：

```html
<span id="status" class="status"></span>
```

CSS（简化理解）：

- 字体更小、颜色更灰，作为提示文本

JS 如何使用它：

- `setStatus("加载中...")` 会改 `els.status.textContent`

也就是“JS 控制文字内容，CSS 控制文字样式”。

### 4.2 `.empty`（空列表提示）

HTML：

```html
<div id="empty" class="empty">暂无数据</div>
```

CSS：

- `display: none;`（默认隐藏）

JS 如何控制显示/隐藏：

```js
function showEmpty(show) {
  els.empty.style.display = show ? "block" : "none";
}
```

当后端返回的 `todos` 是空数组时，JS 会 `showEmpty(true)` 显示它；有数据时 `showEmpty(false)` 隐藏它。

### 4.3 `.list`（列表容器）

HTML：

```html
<ul id="todo-list" class="list"></ul>
```

CSS：

- 去掉 `<ul>` 的默认圆点与间距
- 用 flex column 纵向排列，并设置每一项间距

JS 如何往 `.list` 里塞内容：

`renderTodos(todos)` 会循环创建 `<li>` 并 `els.list.appendChild(li)`。

### 4.4 `.item / .left / .actions`（每一行 Todo 的布局）

这些 class 都是 JS 在创建 DOM 时加上的：

```js
li.className = "item";
left.className = "left";
actions.className = "actions";
```

CSS 负责把一行排成“左边复选框+标题，右边按钮”的布局。

### 4.5 `.title.done`（完成状态的样式）

JS 会根据 `todo.completed` 决定 class：

```js
title.className = `title${todo.completed ? " done" : ""}`;
```

当加上 `done` 时，CSS 规则 `.title.done` 生效：

- 显示删除线
- 颜色变灰

这就是“状态 class + CSS”的经典搭配。

## 5) JS 里的整体数据流（从加载到更新）

你可以把 [app.js](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/web/app.js) 理解为 4 个层次：

### 5.1 配置层：API_BASE 与 apiUrl

```js
const API_BASE = window.API_BASE_URL || "";
```

默认 `API_BASE` 为空，表示“同源请求”，例如请求 `/api/todos`。

如果你把前端单独用 Live Server 跑（例如 5500），你可以临时在控制台设置：

```js
window.API_BASE_URL = "http://localhost:4000";
location.reload();
```

这样 `apiUrl("/api/todos")` 就会变成 `http://localhost:4000/api/todos`。

### 5.2 网络层：requestJson

`requestJson` 统一封装了 fetch：

- 默认带 `Content-Type: application/json`
- 自动解析 JSON
- 非 2xx 状态码时抛出错误，方便上层用 `try/catch` 显示错误信息

### 5.3 渲染层：renderTodos

`renderTodos(todos)` 做 3 件事：

- 清空旧列表：`els.list.innerHTML = ""`
- 如果为空：显示 `.empty`
- 如果有数据：循环创建 `<li class="item">...</li>` 并插入到 `<ul class="list">`

### 5.4 业务动作层：load/add/toggle/delete

这些函数是“前端对后端 API 的直接调用”：

- `loadTodos()` → `GET /api/todos`
- `addTodo(title)` → `POST /api/todos`
- `toggleTodo(id, completed)` → `PATCH /api/todos/:id`
- `deleteTodo(id)` → `DELETE /api/todos/:id`

它们共同特点：

- 先 `setStatus("xxx中...")`
- 调用 API
- 成功后再 `loadTodos()` 刷新 UI（简单可靠）

## 6) 事件是怎么绑定的（用户操作如何触发 API）

### 6.1 提交表单触发新增

```js
els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const value = String(els.title.value || "").trim();
  if (!value) {
    setStatus("请输入内容");
    return;
  }
  els.title.value = "";
  await addTodo(value);
});
```

重点：

- `e.preventDefault()` 阻止表单默认刷新页面
- 读取输入框内容 → 调 `addTodo` → 后端写库 → 再刷新列表

### 6.2 点击复选框触发完成/取消完成

复选框是渲染时绑定的：

```js
checkbox.addEventListener("change", () => toggleTodo(todo.id, checkbox.checked));
```

也就是用户点击复选框 → 触发 `PATCH` → 刷新列表。

### 6.3 点击删除按钮触发删除

```js
delBtn.addEventListener("click", () => deleteTodo(todo.id));
```

## 7) 最小心法：三种“连接”分别是谁

- HTML ↔ CSS：通过 `class="..."` 连接（CSS 选择器 `.xxx`）
- HTML ↔ JS：通过 `id="..."` 连接（JS 的 `getElementById`）
- JS ↔ 后端 API：通过 `fetch("/api/...")` 连接（HTTP + JSON）

