# 王睆 · 个人简历

> **[在线档案 → https://wasxhm.github.io/resume/](https://wasxhm.github.io/resume/)**      
> 手机号： 18221309578           
> 邮箱： wasxhm@gmail.com

---

## 基本信息

| 项目 | 内容 |
|------|------|
| **姓名** | 王睆 |
| **学历** | 本科 |
| **院校** | 西安电子科技大学 - 计算机学院   2008.08 ~ 2012.08 |
| **方向** | 资深应用端工程师 · 全栈开发 |
| **GitHub** | [@WasXHM](https://github.com/WasXHM) |
| **技术覆盖** | Web · 移动端 · 服务端 · Vibecoding |
| **核心关注** | 清晰度、可靠性、可维护性 |

---

## 核心能力
- **AI** — LLM · MCP · SKILL · Agent · Vibecoding
- **应用前端** — React 17 / 19 · Angular · Vue · ECharts · Webpack · React Native · Backbone
- **服务端与数据** — Node.js · Koa 2 · Sequelize · PostgreSQL / MySQL · Socket.IO
- **可靠性与交付** — PostgreSQL Queue · PM2 · Docker · Nginx · CI / CD
- **移动端与 Vibecoding** — Kotlin · Jetpack Compose · Swift / SwiftUI · React Native

---

## 工作经历

### 上海驰骛信息科技有限公司 · ChiefClouds
**资深应用端工程师** | 上海

#### Auto Replier
多租户 AI 私信与线索运营平台，覆盖抖音、小红书、哔哩哔哩、知乎等主流社媒。

- **业务背景**：面向品牌运营，在社交媒体上自动识别高价值私信并生成 AI 回复，实现线索挖掘与转化闭环。
- **技术亮点**：Koa 2 多插件实例体系实现租户隔离；PostgreSQL 消息队列消除轮询，结合 Socket.IO 实时推送；每条消息关联流式 AI 回复与多维度元数据；ClickHouse 存储海量舆情分析数据；React 19 构建配置化运营后台。
- **技术栈**：Node.js · Koa 2 · PostgreSQL · React 19 · Socket.IO · ClickHouse

#### QuickPush（即推）
多平台视频分发与任务结算系统，支持抖音、小红书、B 站、视频号。

- **业务背景**：面向视频主和创作者，将视频一键分发至多平台，完成任务后自动结算积分奖励。
- **技术亮点**：Android 端由 AI 辅助生成（Vibecoding），WebView / Native 混合方案对接 4 个平台授权与投稿；SHA-256 内容寻址的不可变素材版本管线；Foreground Service 承载长耗时发布并支持进程恢复；PostgreSQL 事务 + 乐观锁保证积分结算幂等；Android Keystore + AES-GCM 本地加密凭据。
- **技术栈**：Kotlin · Jetpack Compose · Node.js · React 19 · FFmpeg · OSS

#### CDP 智能人群运营平台
面向品牌客户的 ToB 营销数据运营控制台。

- **业务背景**：帮助品牌方基于用户画像进行圈人、分群、营销触达，实现精准化营销运营。
- **技术亮点**：React 17 + Ant Design 组件体系；Koa 2 服务端支持 Docker / Kubernetes 容器化部署；引入 LLM 辅助数据查询与运营决策。
- **技术栈**：React 17 · Koa 2 · MySQL · LLM · Docker · Kubernetes

#### 其他项目
3+1 KPI 填报系统、ReportCrawler 报表爬虫、PowerBI Report 嵌入等内部工具。

### 中兴通讯 · ZTE
**高级前端开发工程师** | 2017.05—2017.07

- 开发者社区文档云系统，实现富文本在线协作编辑与版本管理。
- 技术栈：Vue · Draft.js · Redux

### 中腾信
**前端开发负责人** | 2016.09—2017.05

- **钞市** — 跨平台快捷贷款应用（iOS / Android 双端）
- **技术亮点**：React Native 跨端架构，HOC 模式实现可复用数据逻辑层，将授权、状态管理与页面解耦。
- 技术栈：React Native · Redux

### 新浪 · SINA
**前端开发负责人** | 2015.06—2016.09

- **UMS 微博广告投放平台** — 面向广告主的素材管理与投放控制系统
- **技术亮点**：前后端分离的定制化广告创意编辑器，基于数据驱动的素材投放流程管理。
- 技术栈：Backbone.js · jQuery · Grunt

### 上海葡萄城信息技术有限公司 · GrapeCity
**控件开发工程师** | 2012.08—2015.06

- **Wijmo 5** — 新一代纯 JavaScript 企业级控件库，从 jQuery 体系迁移至原生 ES5 架构，覆盖图表、网格等核心场景。
- **技术亮点**：Raphael.js + SVG 实现跨浏览器图表渲染；AngularJS 指令封装让控件以声明式方式在 Angular 应用中使用。
- 技术栈：ES5 · AngularJS · TypeScript · Raphael.js · SVG

- **ComponentOne Wijmo 3** — ASP.NET 企业级控件套件，服务端与前端双端封装。
- **技术亮点**：jQuery Widget Factory 规范构建可复用控件组件；为控件封装 ASP.NET WebControl 与 MVC HTML Helper 服务端适配层。
- 技术栈：jQuery · jQuery UI · Widget Factory · ASP.NET MVC · SVG

---

## 公开项目

### [XHM UI](https://github.com/WasXHM/xhm-ui)
React UI 组件库，覆盖表单、导航、表格与树等常用场景，自研设计体系 + Webpack 构建 + Jest 单元测试。

### [Momo](https://github.com/WasXHM/Momo)
macOS 桌面数字宠物（Vibecoding 项目）。SwiftUI 绘制桌面形象、SpriteKit 驱动动画系统、AppKit 实现窗口层级控制，配套 Fastify 图像生成服务与本地离线回退。

### [Request Hook Recorder](https://github.com/WasXHM/request-hook-extension)
Chrome 浏览器插件，实时拦截并归档网络请求数据，适用于调试、接口文档自动生成等场景。基于 Chrome MV3 + Chrome DevTools Protocol。

### [Resume Workspace](https://github.com/WasXHM/resume)
本在线简历的工程源码，React + Vite 构建，GitHub Pages 自动部署。

---

> ### 📋 了解更多
>
>
> **→ [在线档案 wasxhm.github.io/resume](https://wasxhm.github.io/resume/)**
>
> 更新日期：2026.08 · [工程源码](https://github.com/WasXHM/resume)
