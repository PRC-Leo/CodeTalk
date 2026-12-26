# CodeTalk

CodeTalk 是一个基于 Node.js + 纯净 Express + MariaDB 的即时通讯网站，采用 HTTPS 协议传输，由 Express 统一承载静态页面、REST API 与 SSE 实时消息推送；非敏感配置外置为 `config.json`，敏感凭证优先从本地 `.env` 读取并在缺失时回退至系统环境变量。

## 依赖列表

### 生产依赖（`dependencies`）

| 包名 | 用途 |
| --- | --- |
| `express` | HTTP Web 框架、静态资源托管、REST 路由与 SSE 实时推送承载层 |
| `mariadb` | MariaDB 官方 Node.js 驱动（支持连接池与 Promise） |
| `dotenv` | 加载项目根目录 `.env` 环境变量 |
| `bcryptjs` | 后端密码哈希与校验（纯 JS 实现） |
| `jsonwebtoken` | JWT 鉴权（REST 接口与 SSE 连接鉴权） |
| `cors` | 跨域请求控制 |
| `helmet` | 基础 HTTP 安全响应头 |
| `express-rate-limit` | 登录、注册与发消息接口限流 |

### 开发依赖（`devDependencies`）

| 包名 | 用途 |
| --- | --- |
| `nodemon` | 开发期监听文件变动自动重启服务 |

## 数据库约定

- 数据库名：`codetalk-data`
- 数据表前缀：`codetalk-`（账号密码与聊天信息均存放在以 `codetalk-` 为前缀的数据表中，SQL 中使用反引号引用表名，如 `` `codetalk-users` ``、`` `codetalk-messages` ``）

## 密码加密逻辑

为避免明文密码在网络传输与服务端内存中暴露，注册与登录采用前后端两阶段哈希：

1. **前端处理**：将明文密码与明文账号按 `密码:账号`（以账号作为盐值）拼接，在浏览器端计算 SHA-256 哈希（小写十六进制字符串），将其作为请求体中的密码字段发送；账号以明文发送。
2. **后端处理**：账号明文入库；对前端传回的哈希值使用 `bcryptjs` 再次加盐计算哈希后存入数据库。登录校验时，用 `bcryptjs.compare` 比对前端传回的哈希值与数据库中存储的二次哈希值。

## 配置与证书

- `config.json`：外置运行配置（端口、HTTPS 证书路径、MariaDB 连接信息、CORS、JWT 有效期）。
- `.env`：本地敏感凭证（`DB_USER`、`DB_PASSWORD`、`JWT_SECRET`），优先于系统环境变量；模板见 `.env.example`。
- `certs/`：存放 HTTPS 公钥（`cert.pem`）与私钥（`key.pem`），已加入 `.gitignore`。

## 启动后端

1. 在仓库根目录运行 `npm install`。
2. 启动 MariaDB，创建 `config.json` 中配置的数据库（默认 `codetalk-data`，使用 `utf8mb4` 和 `utf8mb4_unicode_ci`）。数据库账号须能建表及读写数据；服务启动时会自动建表并初始化 `general`（大厅）。
3. 按 `.env.example` 配置凭证或设置对应系统环境变量。将有效证书和私钥放到 `config.json` 指定的位置，替换占位文件。
4. 运行 `npm start`（或双击 `start.bat`）。默认 HTTPS 端口为 `3443`；REST API 与 SSE 实时推送契约见 `SPEC.md`。
