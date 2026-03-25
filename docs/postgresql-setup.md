# PostgreSQL 具体操作流程（Windows）

这份文档解决 3 件事：

- 安装并确认 PostgreSQL 正常运行
- 创建本项目需要的数据库与表
- 正确填写 `DATABASE_URL`，让后端能连上数据库

## 0) 你需要准备的信息

- 你的 PostgreSQL 安装方式：PostgreSQL 官方安装包（带 pgAdmin）或 Docker（可选）
- 你设置的超级用户（常见是 `postgres`）密码
- 端口（默认 `5432`）

## 1) 安装 PostgreSQL（官方安装包）

如果你已经装好了，可以直接跳到第 2 节。

1. 安装时请勾选：
   - PostgreSQL Server
   - pgAdmin 4（图形界面）
2. 记住你设置的 `postgres` 用户密码
3. 安装完成后通常会自动注册成 Windows 服务并自启

验证方式（任选其一）：

- 打开 pgAdmin，能连上本机数据库
- 或用 `psql` 连接成功（见第 3 节）

## 2) 用 pgAdmin 创建数据库与表（推荐新手）

### 2.1 连接本机服务器

1. 打开 pgAdmin 4
2. 左侧 `Servers` → 右键 `Register` → `Server...`
3. `Connection` 页填写：
   - Host name/address：`localhost`
   - Port：`5432`
   - Maintenance database：`postgres`
   - Username：`postgres`
   - Password：你安装时设置的密码

### 2.2 创建数据库 `todo_mvp`

1. 左侧展开 `Servers` → 你的服务器 → `Databases`
2. 右键 `Databases` → `Create` → `Database...`
3. Database：`todo_mvp`
4. Owner：`postgres`
5. 保存

### 2.3 执行建表 SQL

建表 SQL 在这里：

- [server/sql/init.sql](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/server/sql/init.sql)

执行步骤：

1. 选中 `todo_mvp` 数据库
2. 右键 `Query Tool`
3. 把 `init.sql` 内容粘贴进去并执行

执行成功后，你会看到：

- Schemas → public → Tables → `todos`

### 2.4 验证表是否可用

在 Query Tool 执行：

```sql
SELECT * FROM todos ORDER BY id DESC;
```

初次一般返回 0 行，这是正常的。

## 3) 用 psql 创建数据库与表（命令行方式）

如果你更喜欢命令行，走这条。

### 3.1 连接到本机 PostgreSQL

打开 PowerShell，执行：

```bash
psql -h localhost -p 5432 -U postgres
```

输入密码后进入 `psql` 提示符。

### 3.2 创建数据库

在 `psql` 里执行：

```sql
CREATE DATABASE todo_mvp;
```

切换到数据库：

```sql
\c todo_mvp
```

### 3.3 建表

把 [init.sql](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/server/sql/init.sql) 的内容复制进来执行即可。

验证：

```sql
\dt
SELECT * FROM todos;
```

退出：

```sql
\q
```

## 4) 正确填写 DATABASE_URL（让后端连库）

你需要在 `server/.env` 里配置 `DATABASE_URL`。

模板：

```
postgres://用户名:密码@主机:端口/数据库名
```

本机最常见示例：

```
DATABASE_URL=postgres://postgres:你的密码@localhost:5432/todo_mvp
```

对应本项目示例文件：

- [server/.env.example](file:///c:/Users/LENOVO/Desktop/项目/前后端连接/server/.env.example)

## 5) 常见报错与定位

### 5.1 后端返回 DATABASE_NOT_CONFIGURED

说明：后端没有读到 `DATABASE_URL`。

检查：

- `server/.env` 是否存在（不是 `.env.example`）
- `server/.env` 里是否有 `DATABASE_URL=...`
- 你启动命令是否在 `server` 目录运行

### 5.2 password authentication failed for user "postgres"

说明：用户名或密码不对。

检查：

- `DATABASE_URL` 里的密码是否正确（注意特殊字符）
- 是否用的是正确用户（不一定必须是 postgres）

### 5.3 connect ECONNREFUSED 127.0.0.1:5432

说明：PostgreSQL 没在跑，或端口不对。

检查：

- Windows 服务里 PostgreSQL 是否正在运行
- 端口是否为 5432（或你改过）

## 6) 跑通后的验证（最直观）

1. 启动后端后，访问：
   - `http://localhost:4000/api/health` 应返回 `{"ok":true}`
2. 再访问：
   - `http://localhost:4000/api/todos` 应返回 `[]`（空数组）
3. 打开页面：
   - `http://localhost:4000/` 添加一条 Todo 后
4. 回到 pgAdmin/psql 执行：

```sql
SELECT * FROM todos ORDER BY id DESC;
```

你会看到新增的数据，这就是“前端 → 后端 → 数据库”的完整闭环。

