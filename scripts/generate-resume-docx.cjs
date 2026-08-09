const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle,
  WidthType, ShadingType, LevelFormat, ExternalHyperlink, PageNumber,
  TabStopType, TabStopPosition,
} = require("docx");

// ---- helpers ----

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 200 },
    children: [new TextRun({ text, font: "Arial", size: 32, bold: true, color: "1A1A1A" })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 140 },
    children: [new TextRun({ text, font: "Arial", size: 26, bold: true, color: "255FC9" })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text, font: "Arial", size: 22, bold: true, color: "1A1A1A" })],
  });
}

function para(text, opts = {}) {
  const runs = [];
  if (typeof text === "string") {
    runs.push(new TextRun({ text, font: "Arial", size: 21, color: "333333", ...opts }));
  } else {
    // array of segments: [{text, ...opts}]
    for (const seg of text) {
      runs.push(new TextRun({ font: "Arial", size: 21, color: "333333", ...seg }));
    }
  }
  return new Paragraph({
    spacing: { after: 80 },
    children: runs,
  });
}

function boldLabel(label) {
  return new TextRun({ text: label, font: "Arial", size: 21, bold: true, color: "1A1A1A" });
}

function skillPara(label, value) {
  return new Paragraph({
    spacing: { after: 60 },
    children: [boldLabel(label + "："), new TextRun({ text: value, font: "Arial", size: 21, color: "1A1A1A" })],
  });
}

function externalLink(text, url) {
  return new ExternalHyperlink({
    children: [new TextRun({ text, style: "Hyperlink", font: "Arial", size: 21 })],
    link: url,
  });
}

function listItem(label, value) {
  return new Paragraph({
    spacing: { after: 60 },
    indent: { left: 360 },
    children: [
      boldLabel(label + "："),
      new TextRun({ text: value, font: "Arial", size: 21, color: "333333" }),
    ],
  });
}

function subtlePara(text) {
  return new Paragraph({
    spacing: { after: 80 },
    children: [new TextRun({ text, font: "Arial", size: 19, color: "888888" })],
  });
}

function divider() {
  return new Paragraph({
    spacing: { before: 120, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC", space: 1 } },
    children: [],
  });
}

function pageBreak() {
  return new Paragraph({ children: [] }); // page break handled via pageBreakBefore
}

// ---- table builder ----

const tableBorder = { style: BorderStyle.SINGLE, size: 1, color: "D0D0D0" };
const tableBorders = { top: tableBorder, bottom: tableBorder, left: tableBorder, right: tableBorder };
const cellMargins = { top: 60, bottom: 60, left: 120, right: 120 };

function infoTable(rows) {
  const colWidths = [2200, 7160];
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: rows.map(([label, value], i) => {
      const fill = i % 2 === 0 ? "F5F8FC" : "FFFFFF";
      return new TableRow({
        children: [
          new TableCell({
            borders: tableBorders,
            width: { size: colWidths[0], type: WidthType.DXA },
            shading: { fill, type: ShadingType.CLEAR },
            margins: cellMargins,
            children: [new Paragraph({ children: [boldLabel(label)] })],
          }),
          new TableCell({
            borders: tableBorders,
            width: { size: colWidths[1], type: WidthType.DXA },
            shading: { fill, type: ShadingType.CLEAR },
            margins: cellMargins,
            children: [
              new Paragraph({
                children: [
                  typeof value === "string"
                    ? new TextRun({ text: value, font: "Arial", size: 21, color: "333333" })
                    : value,
                ],
              }),
            ],
          }),
        ],
      });
    }),
  });
}

// ---- content ----

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 21 } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial", color: "1A1A1A" },
        paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 },
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: "255FC9" },
        paragraph: { spacing: { before: 280, after: 140 }, outlineLevel: 1 },
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: "Arial", color: "1A1A1A" },
        paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 2 },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
    ],
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1200, right: 1200, bottom: 1200, left: 1200 },
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({ text: "王睆 · 个人简历", font: "Arial", size: 17, color: "AAAAAA" })],
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "Page ", font: "Arial", size: 17, color: "AAAAAA" }),
                new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 17, color: "AAAAAA" }),
              ],
            }),
          ],
        }),
      },
      children: [
        // ====== TITLE ======
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 60 },
          children: [new TextRun({ text: "王睆 · 个人简历", font: "Arial", size: 44, bold: true, color: "1A1A1A" })],
        }),

        // ====== CALL TO ACTION ======
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 80 },
          children: [
            new TextRun({ text: "查看完整在线档案：", font: "Arial", size: 21, color: "555555" }),
            externalLink("wasxhm.github.io/resume", "https://wasxhm.github.io/resume/"),
          ],
        }),
        subtlePara("以下为精简摘要，详细项目介绍、技术架构、工作亮点请访问线上版。"),

        divider(),

        // ====== BASIC INFO ======
        h2("基本信息"),
        infoTable([
          ["姓名", "王睆"],
          ["方向", "资深应用端工程师 · 全栈开发"],
          ["GitHub", externalLink("@WasXHM", "https://github.com/WasXHM")],
          ["技术覆盖", "Web · 移动端 · 服务端 · Vibecoding"],
          ["核心关注", "清晰度、可靠性、可维护性"],
        ]),

        divider(),

        // ====== WORK EXPERIENCE ======
        h2("工作经历"),

        // ChiefClouds
        h3("上海驰骛信息科技有限公司 · ChiefClouds"),
        new Paragraph({
          spacing: { after: 120 },
          children: [new TextRun({ text: "资深应用端工程师 | 上海", font: "Arial", size: 21, bold: true, color: "555555" })],
        }),

        // Auto Replier
        h3("Auto Replier"),
        para("多租户 AI 私信与线索运营平台，覆盖抖音、小红书、哔哩哔哩、知乎等主流社媒。"),
        listItem("业务背景", "面向品牌运营，在社交媒体上自动识别高价值私信并生成 AI 回复，实现线索挖掘与转化闭环。"),
        listItem("技术亮点", "Koa 2 多插件实例体系实现租户隔离；PostgreSQL 消息队列消除轮询，结合 Socket.IO 实时推送；每条消息关联流式 AI 回复与多维度元数据；ClickHouse 存储海量舆情分析数据；React 19 构建配置化运营后台。"),
        listItem("技术栈", "Node.js · Koa 2 · PostgreSQL · React 19 · Socket.IO · ClickHouse"),

        // QuickPush
        h3("QuickPush（即推）"),
        para("多平台视频分发与任务结算系统，支持抖音、小红书、B 站、视频号。"),
        listItem("业务背景", "面向视频主和创作者，将视频一键分发至多平台，完成任务后自动结算积分奖励。"),
        listItem("技术亮点", "Android 端由 AI 辅助生成（Vibecoding），WebView / Native 混合方案对接 4 个平台授权与投稿；SHA-256 内容寻址的不可变素材版本管线；Foreground Service 承载长耗时发布并支持进程恢复；PostgreSQL 事务 + 乐观锁保证积分结算幂等；Android Keystore + AES-GCM 本地加密凭据。"),
        listItem("技术栈", "Kotlin · Jetpack Compose · Node.js · React 19 · FFmpeg · OSS"),

        // CDP
        h3("CDP 智能人群运营平台"),
        para("面向品牌客户的 ToB 营销数据运营控制台。"),
        listItem("业务背景", "帮助品牌方基于用户画像进行圈人、分群、营销触达，实现精准化营销运营。"),
        listItem("技术亮点", "React 17 + Ant Design 组件体系；Koa 2 服务端支持 Docker / Kubernetes 容器化部署；引入 LLM 辅助数据查询与运营决策。"),
        listItem("技术栈", "React 17 · Koa 2 · MySQL · LLM · Docker · Kubernetes"),

        h3("其他项目"),
        para("3+1 KPI 填报系统、ReportCrawler 报表爬虫、PowerBI Report 嵌入等内部工具。"),

        // ZTE
        h3("中兴通讯 · ZTE"),
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: "高级前端开发工程师 | 2017.05—2017.07", font: "Arial", size: 21, bold: true, color: "555555" })],
        }),
        listItem("项目", "开发者社区文档云系统，实现富文本在线协作编辑与版本管理。"),
        listItem("技术栈", "Vue · Draft.js · Redux"),

        // 中腾信
        h3("中腾信"),
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: "前端开发负责人 | 2016.09—2017.05", font: "Arial", size: 21, bold: true, color: "555555" })],
        }),
        listItem("钞市", "跨平台快捷贷款应用（iOS / Android 双端）。React Native 跨端架构，HOC 模式实现可复用数据逻辑层，将授权、状态管理与页面解耦。"),
        listItem("技术栈", "React Native · Redux"),

        // SINA
        h3("新浪 · SINA"),
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: "前端开发负责人 | 2015.06—2016.09", font: "Arial", size: 21, bold: true, color: "555555" })],
        }),
        listItem("UMS 微博广告投放平台", "面向广告主的素材管理与投放控制系统。前后端分离的定制化广告创意编辑器，基于数据驱动的素材投放流程管理。"),
        listItem("技术栈", "Backbone.js · jQuery · Grunt"),

        // GrapeCity
        h3("上海葡萄城信息技术有限公司 · GrapeCity"),
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: "控件开发工程师 | 2012.08—2015.06", font: "Arial", size: 21, bold: true, color: "555555" })],
        }),
        listItem("Wijmo 5", "新一代纯 JavaScript 企业级控件库，从 jQuery 体系迁移至原生 ES5 架构。Raphael.js + SVG 实现跨浏览器图表渲染；AngularJS 指令封装让控件以声明式方式在 Angular 应用中使用。"),
        listItem("技术栈", "ES5 · AngularJS · TypeScript · Raphael.js · SVG"),
        listItem("ComponentOne Wijmo 3", "ASP.NET 企业级控件套件，服务端与前端双端封装。jQuery Widget Factory 规范构建可复用控件组件；为控件封装 ASP.NET WebControl 与 MVC HTML Helper 服务端适配层。"),
        listItem("技术栈", "jQuery · jQuery UI · Widget Factory · ASP.NET MVC · SVG"),

        divider(),

        // ====== PUBLIC PROJECTS ======
        h2("公开项目"),

        h3("XHM UI"),
        para("React UI 组件库，覆盖表单、导航、表格与树等常用场景，自研设计体系 + Webpack 构建 + Jest 单元测试。"),
        new Paragraph({
          spacing: { after: 120 },
          children: [externalLink("github.com/WasXHM/xhm-ui", "https://github.com/WasXHM/xhm-ui")],
        }),

        h3("Momo"),
        para("macOS 桌面数字宠物（Vibecoding 项目）。SwiftUI 绘制桌面形象、SpriteKit 驱动动画系统、AppKit 实现窗口层级控制，配套 Fastify 图像生成服务与本地离线回退。"),
        new Paragraph({
          spacing: { after: 120 },
          children: [externalLink("github.com/WasXHM/Momo", "https://github.com/WasXHM/Momo")],
        }),

        h3("Request Hook Recorder"),
        para("Chrome 浏览器插件，实时拦截并归档网络请求数据，适用于调试、接口文档自动生成等场景。基于 Chrome MV3 + Chrome DevTools Protocol。"),
        new Paragraph({
          spacing: { after: 120 },
          children: [externalLink("github.com/WasXHM/request-hook-extension", "https://github.com/WasXHM/request-hook-extension")],
        }),

        h3("Resume Workspace"),
        para("本在线简历的工程源码，React + Vite 构建，GitHub Pages 自动部署。"),
        new Paragraph({
          spacing: { after: 120 },
          children: [externalLink("github.com/WasXHM/resume", "https://github.com/WasXHM/resume")],
        }),

        divider(),

        // ====== CORE SKILLS ======
        h2("核心能力"),
        skillPara("应用前端", "React 17 / 19 · Ant Design · ECharts · Webpack"),
        skillPara("移动端与 Vibecoding", "Kotlin · Jetpack Compose · Swift / SwiftUI · React Native"),
        skillPara("服务端与数据", "Node.js · Koa 2 · Sequelize · PostgreSQL / MySQL · Socket.IO"),
        skillPara("可靠性与交付", "PostgreSQL Queue · PM2 · Docker · Nginx · CI / CD"),

        divider(),

        // ====== FOOTER CTA ======
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 200, after: 80 },
          children: [new TextRun({ text: "了解更多", font: "Arial", size: 24, bold: true, color: "255FC9" })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 60 },
          children: [
            new TextRun({ text: "以上仅为精简摘要，完整版包含每个项目的业务背景、架构设计、技术栈详情及具体工程亮点。", font: "Arial", size: 21, color: "555555" }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 60 },
          children: [
            new TextRun({ text: "访问完整在线档案：", font: "Arial", size: 22, bold: true, color: "1A1A1A" }),
            externalLink("wasxhm.github.io/resume", "https://wasxhm.github.io/resume/"),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120 },
          children: [
            new TextRun({ text: "更新日期：2026.08 · ", font: "Arial", size: 18, color: "AAAAAA" }),
            externalLink("工程源码", "https://github.com/WasXHM/resume"),
          ],
        }),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  const outPath = "/Users/xhm/Documents/WasGitHub/resume/RESUME.docx";
  fs.writeFileSync(outPath, buffer);
  console.log("Generated: " + outPath);
});
