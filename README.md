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

构建产物位于 `dist/`，不依赖后端 API。

## 更新个人内容

个人资料、工作经历、项目、能力与工作方法集中在：

```text
src/data/resume.js
```

页面结构位于 `src/App.jsx`，设计令牌与响应式样式位于 `src/styles.css`。

公开项目与技术栈尽量以 GitHub 仓库为依据，工作经历使用本人提供的公司、职责与项目材料。当前尚未填写公司任职年月及项目年月；补齐日期、真实姓名、教育经历或联系方式时，只需修改数据文件。

## GitHub Pages 部署

推送到 `main` 后，`.github/workflows/deploy-pages.yml` 会构建并发布 `dist/`。首次使用时，在仓库 **Settings → Pages → Build and deployment** 中把 Source 设为 **GitHub Actions**。

Vite 使用相对资源基址 `./`，因此同一份产物可以挂载在 `/WasXHM/resume/`，也兼容本仓库标准的 GitHub Project Pages 地址：

```text
https://wasxhm.github.io/resume/
```

标准 GitHub Pages 项目站点的原生路径是 `/resume/`；如果必须对外使用精确的 `/WasXHM/resume/`，需要由自定义域名、上层静态服务器或反向代理把该路径映射到 `dist/`。
