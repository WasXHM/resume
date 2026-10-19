export const profile = {
  displayName: '王睆',
  initials: 'WH',
  role: '资深应用端工程师 · 全栈开发',
  location: 'UTC+8',
  status: '开放技术交流',
  statusEn: 'OPEN TO CONVERSATION',
  eyebrow: 'PRODUCT ENGINEERING PORTFOLIO',
  headline: '你好，我是王睆，一名热爱代码的应用端工程师。',
  introduction:
    '从 2012 年开始写代码，一路从前端控件做到企业级全栈应用。我喜欢把复杂的业务问题拆解清楚，再用合适的工具把它做出来——无论是 React、Node.js，还是最近在尝试的移动端 Vibecoding。这里记录了我做过的事、踩过的坑，以及正在维护的小项目。',
  github: 'https://github.com/WasXHM',
  repository: 'https://github.com/WasXHM/resume',
  updatedAt: '2026.08',
}

export const navigation = [
  { id: 'profile', label: '个人概览', index: '01' },
  { id: 'experience', label: '工作经历', index: '02' },
  { id: 'projects', label: '公开项目', index: '03' },
  { id: 'capabilities', label: '能力边界', index: '04' },
  { id: 'approach', label: '工作方法', index: '05' },
  { id: 'contact', label: '公开链接', index: '06' },
]

export const facts = [
  {
    label: '主要方向',
    value: '应用端与全栈',
    note: '从业务建模到工程交付',
  },
  {
    label: '技术覆盖',
    value: 'Web · 移动端',
    note: '前端、服务端与 Vibecoding',
  },
  {
    label: '工作时区',
    value: 'UTC+8',
    note: '东八区',
  },
]

export const profileIndex = [
  { label: '工作方向', value: '企业应用 / 产品工程' },
  { label: '核心关注', value: '清晰度、可靠性、可维护性' },
  { label: '公开身份', value: '@WasXHM' },
  { label: '档案版本', value: '2026.08' },
]

export const workExperiences = [
  {
    company: '上海驰骛信息科技有限公司',
    brand: 'ChiefClouds',
    location: '上海',
    website: 'https://www.chiefclouds.com/index.html',
    position: '资深应用端工程师',
    period: null,
    status: '最近任职',
    projects: [
      {
        id: 'auto-replier',
        name: 'Auto Replier',
        subtitle: '多租户 AI 私信与线索运营平台',
        stage: '近期项目',
        period: null,
        role: '全栈开发',
        description:
          '面向抖音私信运营场景的 AI 自动回复与销售线索管理平台，形成"消息接入—AI 回复—留资识别—CRM 推送—用户唤醒—效果分析"业务闭环，包含运营后台、租户管理后台及配套 Chrome 自动化工具。',
        architecture: '模块化单体 API + 独立 Worker + PostgreSQL 持久化队列',
        stack: [
          'Node.js',
          'Koa 2',
          'PostgreSQL',
          'Sequelize',
          'React 19',
          'Socket.IO',
          'ClickHouse',
          'ECharts',
          'Docker',
          'Nginx',
          'PM2',
        ],
        highlights: [
          '设计 PostgreSQL 持久化回复队列，将 Webhook 接收与 AI 处理解耦；结合事务、FOR UPDATE SKIP LOCKED、会话级串行、超时锁回收、失败重试和唯一索引，实现默认 10 路 Worker 并发消费，降低重复回复与消息乱序风险。',
          '实现上下文感知的 AI 回复链路，拼装最近 10 条历史消息，并根据用户留资状态及员工账号动态选择 Prompt；完整记录模型参数、响应、耗时与错误，支持 Prompt 版本管理和在线测试。',
          '针对高并发开关竞态，在消息入库时通过 Channel 行锁固化回复资格，并在 AI 调用后再次校验开关；结合消息状态机、无意向识别和高频消息 Bot 循环检测，避免关闭期间补发及机器人互相回复。',
          '基于 AsyncLocalStorage 与 Sequelize Hooks 实现 API、关联查询和异步 Worker 的全链路租户隔离；支持 JWT、三角色权限控制、TOTP 动态码登录，并通过 Socket.IO 完成租户维度的消息与会话实时刷新。',
          '打通私信留资与 CRM 推送链路，完成手机号、微信号识别、号码归属地补全、历史及批次内去重、黑名单过滤和状态审计；为 AION 业务实现地区、车型、经销商及员工渠道路由，并以 RSA + AES 混合加密对接厂商接口。',
          '实现基于最新用户消息的动态多轮唤醒任务，支持任意轮次、多文案轮换、24 小时触达窗口及重新开口后重算计划，并通过复合唯一键保证任务幂等；前端提供候选用户预演、实际/预测触达时间轴与逐条执行日志。',
          '使用 React、Ant Design 与 ECharts 搭建运营端和租户管理端，覆盖实时会话、人工接管、漏斗指标、渠道授权、Prompt 配置、线索导出及日志排障；封装 Axios 请求合并、短时缓存、统一鉴权和登录回跳机制。',
          '以 PM2 拆分 API、AI 回复、CRM 推送、唤醒及用户映射共 5 个进程，并通过多阶段 Docker、Nginx 和 GitLab CI 完成一体化构建部署。',
        ],
        extensions: [
          '打通 PostgreSQL 与 ClickHouse，基于昵称和稳定头像特征构建 user_id—sec_uid 增量映射，支持游标续跑、置信度分级、批量 Upsert 与定时汇总直播行为数据。',
          '开发 Manifest V3 批量会话截图工具，通过 SHA-256 固定任务清单、O(1) 会话索引、资源就绪检测、持久断点和幂等下载，实现大批量会话的可恢复采集。',
        ],
      },
      {
        id: 'quick-push',
        name: 'QuickPush（即推）',
        subtitle: '多平台视频分发与任务结算系统',
        stage: '阶段项目',
        period: null,
        role: '全栈开发（Android 端为 Vibecoding 项目）',
        description:
          '面向视频主、内容创作者和运营管理员的多平台视频分发系统，支持抖音、小红书、哔哩哔哩和微信视频号，打通"素材上传—活动配置—申请审核—账号授权—渠道发布—结果核验—积分结算"完整闭环。Android 端由 AI 辅助生成（Vibecoding），负责真实平台授权与投稿；服务端负责业务规则、任务裁决和结算；React 后台负责运营管理与发布诊断。',
        architecture: 'Android 执行端（Vibecoding） + 模块化服务端 + React 运营后台',
        stack: [
          'Kotlin（Vibecoding）',
          'Jetpack Compose（Vibecoding）',
          'Android WebView',
          'OkHttp',
          'Foreground Service',
          'Android Keystore',
          'Node.js',
          'Koa 2',
          'Sequelize',
          'PostgreSQL',
          'React 19',
          'Webpack 5',
          '阿里云 OSS',
          'FFmpeg',
        ],
        highlights: [
          '设计"素材—不可变素材版本—发布活动—申请—渠道任务—发布记录—积分流水"领域模型；活动固定绑定素材版本及奖励快照，避免素材替换或奖励调整影响历史活动与执行任务。',
          '将 4 个平台的异构授权和投稿流程收敛为统一 Channel / Task / Result 契约，采用 WebView 与 Native / OkHttp 混合方案，实现二维码或 App Scheme 授权、AWS SigV4 / WBI 签名、视频分片上传、封面处理及真实平台结果核验。',
          '使用 Foreground Service 与持久化 RunState 承载长耗时发布任务，支持通知栏进度、取消、有限重试、进程恢复和结果补同步；针对不可安全重放的最终写操作设计"结果未知—人工确认"机制，避免重复投稿。',
          '基于 Sequelize / PostgreSQL 事务、行锁、乐观锁和部分唯一索引处理活动名额竞争及同渠道任务冲突；成功结果在单事务内原子生成 PublishRecord、PointRecord 并增加积分，保证重复回调不重复结算。',
          '构建不可变素材版本与私有 OSS 媒体管线，采用 SHA-256 内容寻址、FFmpeg / FFprobe 元数据提取与兼容转码；实现本地 TTL 缓存、同对象并发下载合并、原子落盘和写后失效，保证版本可追溯与缓存一致性。',
          '建立管理员、视频主、创作者三类身份及资源级 RBAC；对 B 站、视频号浏览器凭据使用 Android Keystore + AES-GCM 本地加密（Vibecoding 辅助实现），服务端仅保存身份摘要，并通过字段级日志脱敏、审计记录及 traceId / runId 时间线提升安全性与故障定位效率。',
        ],
      },
      {
        id: 'cdp-audience',
        name: 'CDP 智能人群运营平台',
        subtitle: '面向企业营销与数据运营的 ToB 控制平台',
        stage: '入职起持续负责',
        period: null,
        role: '项目负责人 / 核心全栈开发',
        description:
          '围绕用户属性、标签及行为元数据，提供可视化圈选、实时/离线人群计算、人群洞察、拆分下载、审批分发和 SLA 监控，并引入自然语言生成人群规则能力。整体链路覆盖"业务元数据—规则圈选—DSL 转换—异步计算—洞察交付—审批分发—SLA 追踪"。',
        architecture: '模块化 Koa 单体 + 独立后台 Worker + 外部计算服务',
        scale: '5 个工程 · 31 个后端领域模块 · 531 条路由 · 70+ 数据模型 · 14 类规则编辑器 · 17 类分发实现 · 6 类存储适配 · 三语国际化',
        stack: [
          'React 17',
          'Webpack 5',
          'Ant Design',
          'ECharts',
          'Node.js',
          'Koa 2',
          'Sequelize',
          'MySQL',
          'Socket.IO',
          'PM2',
          'OpenAI-compatible LLM',
          'Docker',
          'Jenkins',
          'Helm',
          'Kubernetes',
        ],
        highlights: [
          '主导主站前端、核心 Web API、AI 管理端、AI API 和双运行时 SDK 等 5 个工程建设，覆盖人群创建、计算、洞察、拆分、下载、分发、审批和监控等 31 个领域模块。',
          '设计元数据驱动的人群规则 DSL 与可视化编辑器，以"外层 OR、组内 AND"统一包含、排除及嵌套条件，沉淀 14 类规则编辑器，支持属性/标签、行为统计、行为时序、已有群体交并差和关联对象等复杂圈选场景。',
          '构建基于 MySQL 任务表的异步计算与状态跟踪机制，统一管理周期调度、立即执行、暂停、重试、结果版本和执行轨迹；实现元数据依赖健康检查及任务失败补偿，增强长任务链路的可追踪性与可恢复性。',
          '抽象人群分发模板和渠道策略层，沉淀版本防重、失败重试、文件 Hash / 大小校验及步骤日志等通用能力，扩展 17 类分发实现，并统一适配 S3、Azure Blob、OSS、OBS、COS 和 HDFS 等存储环境。',
          '主导自然语言圈人能力建设，通过运行时注入租户业务元数据，将自然语言转换为通用 AND / OR 规则 DSL，再适配 CDP 与旧版 Audience 两套异构协议；支持缺失元数据识别、相对/绝对时间转换、规则预览及人工确认后一键回填。',
          '建设 ToB 工程化交付能力，支持 micro-app 微前端嵌入、多运营单位上下文、UPM 功能与数据权限、三语国际化、路由懒加载及请求缓存，并沉淀 Trace / Span 日志和 Docker / Jenkins / Helm / Kubernetes 标准化部署配置。',
        ],
      },
      {
        id: 'unilever-kpi',
        name: '3+1 KPI 填报与追踪系统',
        subtitle: '业务 KPI 集中维护平台',
        client: '联合利华',
        stage: '独立功能应用',
        period: null,
        role: '全栈开发',
        description:
          '面向联合利华业务团队建设的 KPI 集中填报与追踪平台，统一承载多维筛选、目标值与实际值在线维护、Excel 导入预览与导出、批量提交及变更查询，将分散的数据维护动作收敛到同一工作流。',
        architecture: 'React 管理端 + Koa 2 API + MySQL 数据存储',
        stack: ['React', 'Ant Design', 'Koa 2', 'Sequelize', 'MySQL', 'SheetJS'],
        highlights: [
          '基于字段配置动态生成分组表头与编辑状态，支持格式校验、字段级差异标识、单行或批量提交及编辑回退；结合 React.memo、useMemo 和分段加载优化宽表格渲染。',
          '实现 Excel 表头映射、业务数据匹配和字段级差异预览，使导入内容可在提交前核对，并支持业务数据批量导出。',
          '后端按负责人分组限定数据范围，为关键更新记录操作人、trackingId 及更新前后快照，支持变更查询与问题追踪。',
        ],
      },
      {
        id: 'report-crawler',
        name: 'ReportCrawler',
        subtitle: '电商报表批量采集 Chrome 插件',
        client: '联合利华',
        stage: '独立功能应用',
        period: null,
        role: '浏览器插件开发',
        description:
          '面向联合利华电商报表采集场景开发的 Chrome 扩展，覆盖京东慧眼与阿里生意参谋，将依赖人工逐项操作的报表获取流程整理为批量 API 请求、结果汇总与统一下载。',
        architecture: 'Chrome Extension 采集端 + Node.js 数据整理',
        stack: ['Chrome Extension', 'Node.js'],
        highlights: [
          '围绕京东慧眼与阿里生意参谋的报表获取流程，梳理采集入口与请求参数，以批量任务替代重复的逐项人工操作。',
          '批量执行 API 请求，对返回数据进行归并整理并生成统一下载结果，便于周期性报表的集中获取与后续使用。',
        ],
      },
      {
        id: 'power-bi-report',
        name: 'PowerBIReport',
        subtitle: 'Power BI 报表企微发布平台',
        client: '联合利华',
        stage: '独立功能应用',
        period: null,
        role: '应用开发',
        description:
          '面向联合利华报表分发场景建设的 Power BI 报表门户，统一注册、管理与嵌入展示多个报表；对接企业微信员工及消息体系，完成访问权限控制，并按计划将目标报表以企微图文消息发送给指定负责人。',
        architecture: 'React 报表门户 + Node.js 权限与定时消息服务',
        stack: ['Power BI SDK', 'React', 'Node.js'],
        highlights: [
          '通过 Power BI SDK 统一注册与嵌入多个报表，集中管理报表信息、展示入口及访问权限。',
          '对接企业微信员工系统与消息系统，将员工范围、目标负责人和报表权限关联到统一发布流程。',
          '实现面向指定负责人的定时发布能力，以企业微信图文消息承载报表入口，减少人工逐一分发操作。',
        ],
      },
    ],
  },
  {
    company: '中兴通讯',
    brand: 'ZTE',
    location: null,
    website: null,
    position: '高级前端开发工程师',
    period: '2017.05—2017.07',
    status: '任职经历',
    projects: [
      {
        id: 'zte-developer-doc-cloud',
        name: '开发者社区文档云系统',
        subtitle: '内部文档与 Blog 协作平台',
        stage: '负责项目',
        period: '2017.05—2017.07',
        role: '前端开发',
        description:
          '面向内部开发者建设的文档与 Blog 协作系统，支持文档编辑、上传与管理，以及评论、转发等社区互动能力，为技术内容沉淀和内部传播提供统一入口。',
        architecture: 'Vue 业务应用 + Draft.js 编辑器适配层 + Redux 状态关联层',
        stack: ['Vue', 'Draft.js', 'React', 'Redux'],
        highlights: [
          '面向原本基于 React 的 Draft.js 封装 Vue 兼容组件容器，将编辑器状态与交互事件适配为 Vue Options API 的使用方式，使业务组件可以按 Vue 的组件模型接入富文本编辑能力。',
          '在当时 Vue 状态管理方案选择有限的背景下，以 Redux 为基础构造 vue-redux 关联工具，建立 Redux store 与 Vue 组件之间的状态订阅和更新映射，为项目提供统一的数据状态管理入口。',
        ],
      },
    ],
  },
  {
    company: '中腾信',
    brand: '中腾信',
    location: null,
    website: null,
    position: '前端开发负责人',
    period: '2016.09—2017.05',
    status: '任职经历',
    summary:
      '负责前端架构设计、通用组件支持及 Web 业务页面开发，以 React、Redux、Webpack 建立项目工程基础；同时基于 React Native 开发兼容 iOS 与 Android 的移动应用。',
    projects: [
      {
        id: 'chaoshi-app',
        name: '钞市',
        subtitle: '跨平台快捷贷款应用',
        stage: '核心移动端项目',
        period: '2016.09—2017.05',
        role: '前端开发负责人',
        description:
          '面向快捷贷款场景开发的 iOS 与 Android 双端应用。围绕统一数据访问和可复用业务逻辑建设跨平台前端架构，将授权、数据获取与状态管理从页面展示中解耦，为不同界面皮肤和页面组织方式提供共享逻辑基础。',
        architecture: 'React Native 跨端视图 + Redux 通用数据层 + 高阶组件（HOC）逻辑复用层',
        stack: ['React Native', 'Redux'],
        highlights: [
          '封装基于 Redux 的通用数据层架构与扩展入口，统一上游 API 取数、状态管理和下游页面组件属性映射方式，降低页面组件对接口结构及业务逻辑的直接依赖。',
          '基于通用数据层沉淀授权、数据获取和状态订阅等高阶组件，使纯展示组件通过组合包装即可接入通用逻辑，减少业务页面中的重复实现。',
          '在 Hooks 出现前，以细粒度高阶组件作为逻辑复用单元；在保持数据与授权逻辑不变的前提下，支持不同皮肤、布局与页面结构独立开发。',
        ],
      },
    ],
  },
  {
    company: '新浪',
    brand: 'SINA',
    department: '新浪新媒体',
    location: null,
    website: null,
    position: '前端开发负责人',
    period: '2015.06—2016.09',
    status: '任职经历',
    summary: '负责 UMS 微博广告投放平台的前端架构设计、核心业务页面与构建流程。',
    projects: [
      {
        id: 'sina-weibo-ums',
        name: 'UMS 微博广告投放平台',
        subtitle: '广告活动管理与投放效果分析系统',
        stage: '核心项目',
        period: '2015.06—2016.09',
        role: '前端开发负责人',
        description:
          '面向新浪微博广告投放的操作平台，支持广告活动、投放计划等任务的创建与管理，覆盖开销预算控制，并集中展示发布量、曝光量等投放效果数据。',
        architecture: 'Backbone MVC + Underscore Templates + jQuery / Lodash ViewModel 适配 + Grunt 构建',
        stack: ['Backbone.js', 'Underscore.js', 'jQuery', 'Lodash', 'Grunt'],
        highlights: [
          '以 Backbone 构建前端 MVC 骨架，围绕广告活动、投放计划、预算与效果统计划分模型、集合和视图，组织复杂后台页面的状态与交互边界。',
          '使用 Underscore 模板，结合 jQuery 与 Lodash 封装数据到视图的映射和更新流程；在项目未采用 React、AngularJS 等框架的条件下，建立可复用的 ViewModel 交互方式。',
          '使用 Grunt 管理前端资源打包与构建任务，统一项目的构建流程。',
        ],
      },
    ],
  },
  {
    company: '上海葡萄城信息技术有限公司',
    brand: 'GrapeCity',
    website: 'https://www.grapecity.com.cn/',
    position: '控件开发工程师',
    period: '2012.08—2015.06',
    status: '任职经历',
    summary:
      '负责 ComponentOne 控件套件中 Web 端控件与前端 JS 插件的开发，主攻数据可视化方向，主导多种图表控件的设计、实现与持续迭代，技术栈横跨 .NET 服务端组件与前端 JS 生态。',
    projects: [
      {
        id: 'wijmo5',
        name: 'Wijmo 5',
        subtitle: '新一代 JavaScript 企业级控件库',
        stage: '核心产品',
        role: '控件开发',
        description:
          '基于纯 JavaScript 与 HTML5 构建的新一代企业级控件库，覆盖图表、网格、输入等核心场景，以无第三方依赖的原生实现替代旧版 jQuery 体系。',
        architecture: '纯 JavaScript 控件核心 + AngularJS 指令封装 + Raphael.js / SVG 图表渲染',
        stack: ['JavaScript ES5', 'AngularJS', 'TypeScript', 'Raphael.js', 'SVG'],
        highlights: [
          '参与控件库从 jQuery 体系向纯 JavaScript 架构的迁移，以无第三方依赖的方式实现核心控件，降低宿主项目的框架耦合度。',
          '基于 Raphael.js 与 SVG 开发多种图表控件，覆盖折线图、柱状图、饼图等常用类型，支持数据动态更新与交互动效。',
          '封装 AngularJS 指令适配层，使 Wijmo 控件以声明式指令形式在 Angular 应用中直接使用，对齐 Angular 开发者的组件消费习惯。',
          '编写控件 API 文档与交互示例，为外部开发者提供一致的使用入口与参考实现。',
        ],
      },
      {
        id: 'componentone-wijmo3',
        name: 'ComponentOne Wijmo 3',
        subtitle: 'ASP.NET 企业级控件套件',
        stage: '核心产品',
        role: '控件开发',
        description:
          '面向 ASP.NET Web Forms 与 MVC 的企业级控件套件，以 jQuery 体系驱动前端交互并封装服务端控件，为 .NET 技术栈提供开箱即用的 UI 组件方案。',
        architecture: 'jQuery Widget Factory 前端控件 + ASP.NET WebControl / MVC HTML Helper 服务端封装',
        stack: [
          'jQuery',
          'jQuery UI',
          'jQuery Mobile',
          'Widget Factory',
          'SVG',
          'TypeScript',
          'ASP.NET MVC',
          'ASP.NET Web Forms',
        ],
        highlights: [
          '基于 jQuery Widget Factory 构建可复用的前端控件组件，遵循 jQuery UI 插件规范，统一控件生命周期、事件体系与选项管理。',
          '开发图表类控件，利用 SVG 实现数据可视化渲染，兼顾 IE 等旧版浏览器的兼容性要求。',
          '为控件封装 ASP.NET WebControl 与 MVC HTML Helper 服务端适配层，使 .NET 开发者可通过服务端标签和强类型 API 配置前端控件行为。',
          '适配 jQuery Mobile 场景下的控件交互，确保移动端 WebView 中保持可用性与一致的视觉表现。',
        ],
      },
    ],
  },
]

export const projects = [
  {
    name: 'Think Stack',
    type: 'MY KNOWLEDGE STATION',
    year: '2025—2026',
    description:
      '个人技术思考工作台， 留下话题记录， 保存外部参考， 让理解和思维继续生长',
    contribution: '^.^ 哇啦哇啦哇啦 ^.^',
    stack: ['React', 'JavaScript', 'Next.js'],
    href: 'https://github.com/WasXHM/think-stack',
    demoHref: 'http://101.37.105.190/think-stack',
  },
  {
    name: 'XHM UI',
    type: 'UI COMPONENT LIBRARY',
    year: '2024—2026',
    description:
      '面向通用 Web 与复杂表单、数据交互场景的 React UI 组件库，覆盖表单、导航、反馈、日期时间、表格与树等能力，并提供 ESM、CommonJS 与 UMD 构建。配套 Overview 展示文档、示例与 API，以及契约测试、发布包烟测和 CI 验证流程。',
    contribution: '项目覆盖：组件 API · 多格式构建 · 契约测试 · 文档展示',
    stack: ['React', 'JavaScript', 'SCSS', 'Webpack', 'Jest'],
    href: 'https://github.com/WasXHM/xhm-ui',
    demoHref: 'https://wasxhm.github.io/xhm-ui-overview/',
  },
  {
    name: 'Momo',
    type: 'NATIVE PRODUCT',
    year: '2026',
    description:
      '处于 MVP 阶段的 macOS 桌面数字宠物，Swift 原生编码由 AI 辅助生成（Vibecoding）。用 SwiftUI、AppKit 与 SpriteKit 组合桌面交互，并配套 Fastify 图像生成服务与可离线运行的本地回退体验。',
    contribution: '项目覆盖：原生交互 · 动画系统 · 服务集成 · Vibecoding',
    stack: ['Swift（Vibecoding）', 'SwiftUI（Vibecoding）', 'SpriteKit', 'TypeScript', 'Fastify'],
    href: 'https://github.com/WasXHM/Momo',
  },
  {
    name: 'Request Hook Recorder',
    type: 'BROWSER TOOLING',
    year: '2026',
    description:
      '面向 Chrome 的网络请求归档工具。基于 Manifest V3 与 DevTools Protocol 捕获当前标签页流量，处理并发、重定向和失败状态，并导出结构化 JSON 档案。',
    contribution: '项目覆盖：协议接入 · 数据建模 · 并发可靠性 · 回归测试',
    stack: ['JavaScript', 'Chrome MV3', 'CDP', 'Web APIs'],
    href: 'https://github.com/WasXHM/request-hook-extension',
  },
  {
    name: 'Resume Workspace',
    type: 'WEB EXPERIENCE',
    year: '2026',
    description:
      '这份个人档案本身也是一次前端交付：用静态 React 组件组织信息，以语义令牌建立视觉系统，覆盖窄屏、键盘与打印场景，并配置 GitHub Pages 部署流程。',
    contribution: '项目覆盖：信息架构 · 视觉系统 · 响应式 · 静态交付',
    stack: ['React', 'Vite', 'CSS', 'GitHub Actions'],
    href: 'https://github.com/WasXHM/resume',
  },
]

export const capabilities = [
  {
    title: '应用前端',
    description:
      '把复杂业务规则、实时状态和诊断信息组织成可维护的产品界面，兼顾信息密度、交互反馈与长期演进。',
    skills: ['React 17 / 19', 'JavaScript', 'Ant Design', 'ECharts', 'Webpack'],
  },
  {
    title: '移动端与 Vibecoding',
    description:
      '具备 AI 辅助编码（Vibecoding）驱动 Android / iOS / macOS 原生项目交付的实践经验，围绕真实平台授权、长耗时链路的 WebView / Native 协作、进程恢复与安全存储，快速产出可运行的移动端产品。',
    skills: ['Kotlin（Vibecoding）', 'Jetpack Compose（Vibecoding）', 'Swift / SwiftUI（Vibecoding）', 'React Native', 'Android WebView', 'OkHttp', 'Keystore'],
  },
  {
    title: '服务端与数据',
    description:
      '以清晰领域边界组织 API、异步任务和多租户数据链路，重视并发控制、幂等、审计与可恢复性。',
    skills: ['Node.js', 'Koa 2', 'Sequelize', 'PostgreSQL / MySQL', 'Socket.IO'],
  },
  {
    title: '可靠性与交付',
    description:
      '通过持久化队列、独立 Worker、链路追踪和标准化部署，让长任务、外部渠道与多环境交付保持可验证。',
    skills: ['PostgreSQL Queue', 'PM2', 'Docker', 'Nginx', 'CI / CD'],
  },
]

export const workflow = [
  {
    index: '01',
    title: '先定义问题',
    description: '确认真正需要被解决的任务、信息优先级与不可妥协的约束。',
  },
  {
    index: '02',
    title: '建立结构',
    description: '把视觉、数据与交互边界整理成可解释、可复用的系统。',
  },
  {
    index: '03',
    title: '实现并验证',
    description: '围绕关键路径补齐响应式、可访问性、异常和真实使用状态。',
  },
  {
    index: '04',
    title: '交付可维护成品',
    description: '让构建、部署和后续内容更新都有明确入口，而不是停在演示画面。',
  },
]

export const principles = [
  '用结构建立信任，不用装饰掩盖问题。',
  '把错误、空白与边界当作产品的一部分。',
  '优先交付可以持续演进的最小完整系统。',
]
