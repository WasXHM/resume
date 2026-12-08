# WasXHM · Resume Workspace

一份完全静态的 React 个人档案网站。界面采用 Calm Evidence Workspace 设计语言：白色画布、炭黑正文、单一蓝色强调、细边框、小圆角与编辑式信息层级。

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`，页面展示不依赖后端 API。可选的访问记录服务独立运行，未配置时默认停用。

## 更新个人内容

个人资料、工作经历、项目、能力与工作方法集中在：

```text
src/data/resume.js
```

页面结构位于 `src/App.jsx`，设计令牌与响应式样式位于 `src/styles.css`。

公开项目与技术栈尽量以 GitHub 仓库为依据，工作经历使用本人提供的公司、职责与项目材料。当前尚未填写公司任职年月及项目年月；补齐日期、真实姓名、教育经历或联系方式时，只需修改数据文件。

## GitHub Pages 部署

推送到 `main` 后，`.github/workflows/deploy-pages.yml` 会构建并发布 `dist/`。首次使用时，在仓库 **Settings → Pages → Build and deployment** 中把 Source 设为 **GitHub Actions**。

Vite 的资源基址为 `/resume/`，对应本仓库标准的 GitHub Project Pages 地址：

```text
https://wasxhm.github.io/resume/
```

标准 GitHub Pages 项目站点的原生路径是 `/resume/`；如果必须对外使用精确的 `/WasXHM/resume/`，需要由自定义域名、上层静态服务器或反向代理把该路径映射到 `dist/`。

## 访问次数与访问日志

GitHub Pages 本身不能运行服务端程序；项目提供独立的零依赖 Node 服务，记录访问次数，以及服务端时间、IP、页面路径、来源站点和 User-Agent。日志存入服务器本地 JSONL 文件，查询接口需要管理员密钥。

服务代码位于 `server/index.mjs`，启动命令为 `npm run analytics:start`。本地、远程部署、IP 代理配置及查询示例见 [访问记录服务说明](server/README.md)。

前端通过 `VITE_ANALYTICS_URL` 配置完整上报地址（如 `https://analytics.example.com/api/visit`）。GitHub Actions 从同名仓库 Variable 读取，配置后重新构建生效；留空时不发送任何统计请求。管理员密钥只保存在服务端，不能放入 `VITE_` 变量。
