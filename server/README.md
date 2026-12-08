# 最小访问记录服务

使用 Node.js 内置模块，无第三方依赖，无数据库，无编译步骤。前端继续部署到 GitHub Pages，这个目录单独放到能够运行 Node.js 的服务器上。要求 Node.js 22.9+（与项目 CI 的 Node 22 对齐）。

## 为什么需要独立服务

GitHub Pages 是静态托管，不能运行接收请求、写入日志的服务端程序。[GitHub 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)。仓库 **Insights → Traffic** 提供的是仓库访问统计，不能用于本网站的逐次访问日志。[Traffic 官方说明](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-traffic-to-a-repository)。

GitHub 自身会因安全目的保存 Pages 访客 IP，但这不代表站点作者拥有可查询的访问日志接口。[Pages 数据收集说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection)。

因此仅依赖当前 GitHub Pages 部署环境，无法实现这里要求的访问次数和时间、IP 明细。外接统计平台也是可选方向，但同样需要 GitHub 以外的服务。本实现直接使用一个 Node 进程和一个日志文件。

## 本地启动

在仓库根目录执行：

```bash
cp server/.env.example server/.env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

将生成的随机值填入 `server/.env` 的 `ADMIN_TOKEN`，然后启动：

```bash
npm run analytics:start
```

无需为该服务运行 `npm install`。默认监听 `http://127.0.0.1:8787`。健康检查：

```bash
curl http://127.0.0.1:8787/health
```

另开终端，为前端创建 `.env.local`：

```dotenv
VITE_ANALYTICS_URL=http://127.0.0.1:8787/api/visit
```

运行 `npm run dev`，访问 `http://localhost:5173/resume/`。每次完整加载或刷新页面发送一次上报；React StrictMode 不会重复上报，页内锚点切换不增加次数。开发服务器如果换了端口或使用 `127.0.0.1`，需将实际 Origin 加入 `ALLOWED_ORIGINS` 并重启服务。

## 查看次数和日志

`ADMIN_TOKEN` 只保存在服务端环境和管理员终端，不能放入任何 `VITE_` 变量、前端代码或 URL。

```bash
# 在管理员终端中设置为 server/.env 内同一个密钥。
export ADMIN_TOKEN='替换为你的随机密钥'
curl -H "Authorization: Bearer ${ADMIN_TOKEN}" http://127.0.0.1:8787/api/stats
curl -H "Authorization: Bearer ${ADMIN_TOKEN}" 'http://127.0.0.1:8787/api/visits?limit=20'
```

| 接口 | 用途 | 权限 |
| --- | --- | --- |
| `POST /api/visit` | JSON 请求体，如 `{"path":"/resume/","referrer":""}`；成功返回 204 | 必须带允许的 `Origin` |
| `GET /api/stats` | 累计次数、当日次数、最近访问时间 | Bearer 密钥 |
| `GET /api/visits?limit=20` | 最近日志，最新在前；`limit` 为 1–100 | Bearer 密钥 |
| `GET /health` | 服务存活检查 | 无需密钥 |

次数返回示例：

```json
{
  "totalVisits": 42,
  "todayVisits": 6,
  "timeZone": "UTC",
  "lastVisitAt": "2026-12-04T03:45:12.000Z"
}
```

日志按行存放在 `server/data/visits.jsonl`，每行都是一个 JSON 对象：

```json
{"timestamp":"2026-12-04T03:45:12.000Z","ip":"203.0.113.10","origin":"https://wasxhm.github.io","path":"/resume/","referrer":"https://example.com","userAgent":"Mozilla/5.0 ..."}
```

时间、IP、User-Agent 由服务端获取，忽略请求体中自报的 IP 和时间。页面路径不保存查询参数、hash；来源只保存 Origin。所有时间和“当日”边界使用 UTC，北京时间为 UTC+8。

服务启动时扫描文件恢复次数，只在内存保留最近 100 条日志；更早的日志直接查看文件。并发写入依次执行，写入成功后才计数。重启时遇到损坏的日志行会打印警告并跳过，保留原文件用于检查。

## 远程部署与 GitHub Pages 接入

1. 远程服务器安装 Node.js 22.9+，复制 `server/` 目录即可；正式环境可省略测试文件。不需要上传前端依赖，也无需安装数据库。
2. 复制 `.env.example` 为 `.env`，填写随机 `ADMIN_TOKEN`；生产 `ALLOWED_ORIGINS` 使用 `https://wasxhm.github.io`，自定义域名另行添加，多个 Origin 用逗号分隔。Origin 不包含 `/resume/` 或末尾 `/`。
3. 为 `DATA_DIR` 设置持久化绝对路径，例如 `/var/lib/resume-analytics`，让运行用户有读写权限，并定期备份。默认 `server/data/` 也能使用，但重新发布代码时必须保留它。
4. 使用进程管理器运行服务。若只上传了 `server/` 的内容，在该目录执行 `node --env-file=.env index.mjs`；完整仓库中可执行 `npm run analytics:start`。
5. 为统计接口配置公网 HTTPS。GitHub Pages 使用 HTTPS，正式统计地址也必须使用 HTTPS。建议在同机反向代理后运行，Node 只监听 `127.0.0.1:8787`。
6. 在 GitHub 仓库 **Settings → Secrets and variables → Actions → Variables** 添加 **Repository variable**：`VITE_ANALYTICS_URL=https://你的统计域名/api/visit`。现有构建工作流已经读取这个变量。它是公开地址，不是密钥；不要只设置到 `github-pages` Environment，因为当前 build job 不属于该 Environment。
7. 重新运行 Pages 部署工作流，让 Vite 把地址写入静态产物。仅修改变量不会更新已经发布的页面。

下面是单层、同机 Nginx 反向代理的 `location` 片段，放入已配置证书的 HTTPS `server` 块：

```nginx
location / {
    proxy_pass http://127.0.0.1:8787;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    client_max_body_size 4k;
}
```

此时将服务端 `TRUST_PROXY=true`，服务仅信任来自回环地址的代理，并读取 `X-Forwarded-For` 最后一跳。代理覆盖该头，避免外部请求伪造客户端 IP。默认 `false` 时仅记录 socket IP；反向代理下会得到代理 IP。若远程环境使用容器、CDN 或多层代理，需要根据实际链路调整，不能直接照搬此单层配置。

## 配置项与边界

| 配置 | 默认值 | 说明 |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | 监听地址 |
| `PORT` | `8787` | 监听端口 |
| `ADMIN_TOKEN` | 无 | 必填，至少 32 字符，建议随机生成 |
| `ALLOWED_ORIGINS` | `https://wasxhm.github.io` | 精确的浏览器来源白名单 |
| `DATA_DIR` | 服务目录下的 `data/` | 日志目录；相对配置值以进程工作目录为基准 |
| `TRUST_PROXY` | `false` | 是否信任同机代理传递的最后一跳 IP |
| `VITE_ANALYTICS_URL` | 空 | 仅供前端构建使用，完整上报 URL |

- 这里统计的是成功上报的页面访问次数（PV），刷新会新增一次，不统计独立访客 UV。它是前端上报记录，无法补回启用之前的访问，也不会记录每个静态资源请求。
- 拦截脚本、断网或服务不可达会漏记；公开上报接口可能被脚本伪造请求，Origin 白名单不能当作反刷认证。本实现适合低流量个人站点，未增加队列、自动重试或反刷系统。
- 前端不等待统计请求完成；未配置地址时完全停用，服务异常不影响页面。无需 Cookie 或浏览器指纹。日志含完整 IP，仅通过管理员接口读取；上线时应在网站隐私说明中说明收集用途。
- 只运行一个服务实例写入同一个数据目录。文件持续追加，尚未实现自动轮转和保留期限；删除旧日志会改变重启后恢复的累计次数。不要在运行中替换日志文件。
- 日志和环境文件已被 Git 忽略，不会进入 `dist/`。服务器日志目录也不能作为静态文件公开。

验证命令（仓库根目录）：

```bash
npm run analytics:test
npm run build
```
