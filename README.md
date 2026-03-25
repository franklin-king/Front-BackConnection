# 前后端连接 MVP（纯 HTML/CSS/JS + Express + PostgreSQL）

## 你将看到的“连接”

- 浏览器打开页面（前端）→ 用 fetch 发 HTTP 请求
- Express 监听端口（后端）→ 接收请求 → 查询 PostgreSQL → 返回 JSON

本项目默认让后端托管前端静态文件，所以“同域访问”不需要处理 CORS：

- 页面：`http://localhost:4000/`
- API：`http://localhost:4000/api/todos`

你也可以把前端用任意静态服务器单独跑起来，再体验跨域与 CORS（见下文）。

## 目录结构

- [server](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/server)：Express + PostgreSQL API
- [web](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/web)：纯 HTML/CSS/JS 前端
- PostgreSQL 操作文档：[postgresql-setup.md](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/docs/postgresql-setup.md)

## 1) 准备 PostgreSQL

创建数据库（名字你可以自定义，这里用 `todo_mvp`）：

- 数据库：`todo_mvp`
- 表结构 SQL：见 [init.sql](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/server/sql/init.sql)

把 `init.sql` 执行一次即可建表。

## 2) 配置后端环境变量

复制环境变量示例：

- 从 [server/.env.example](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/server/.env.example) 复制为 `server/.env`

并修改：

- `DATABASE_URL`：改成你本机 PostgreSQL 的用户名/密码/端口/数据库名

## 3) 安装依赖并启动后端

在 `server` 目录执行：

```bash
npm install
npm run dev
```

启动成功会输出：

- `Server running on http://localhost:4000`

打开浏览器：

- 页面：`http://localhost:4000/`
- 健康检查：`http://localhost:4000/api/health`
- Todo 列表：`http://localhost:4000/api/todos`

## 4) 体验“前后端分离 + CORS”（可选，但很推荐）

默认模式是“后端托管前端”（同域）。如果你想体验真实分离：

1. 保持后端在 `http://localhost:4000` 运行
2. 用任意静态服务器跑 `web/`，比如 VS Code 的 Live Server（常见是 `http://localhost:5500`）
3. 后端 `server/.env` 里设置：

```
CORS_ORIGIN=http://localhost:5500
```

4. 前端要请求“完整后端地址”。有两种办法：

- 最简单：在浏览器控制台执行一次：

```js
window.API_BASE_URL = "http://localhost:4000";
location.reload();
```

刷新后页面会用 `http://localhost:4000/api/...` 去请求后端。

## API 合同（前端调用的接口）

Base：`/api`

- `GET /todos`：获取列表
- `POST /todos`：新增 `{ "title": "xxx" }`
- `PATCH /todos/:id`：更新完成 `{ "completed": true }`
- `DELETE /todos/:id`：删除
