<p align="center"><img src="images/tripwise/icon.svg" alt="Tripwise 途序品牌图标" width="72"></p>

# Tripwise 途序｜AI 旅行路线、地图与行中 Plan B App

<strong>Tripwise（途序）</strong> 是一个面向自由行用户的可安装旅行规划 App（PWA）。项目结合收藏地点优先级、旅行偏好、DeepSeek V4.1 Flash 路线 Agent、按天连接的地图路线和行中 Plan B，帮助用户生成符合节奏的路线，并在变化发生时比较保留、替换或减少一站的取舍。

<strong>English:</strong> Tripwise is an installable AI travel-planning PWA with DeepSeek V4.1 Flash route generation, optional AMap integration, day-by-day route polylines, user-confirmed Plan B changes, offline fallbacks, and browser-local persistence. Live maps require a user-provided AMap Web JS API key; simulated events are not real-time traffic or weather reports.

<strong>[直接体验 Tripwise](https://yyyyskbfxx.github.io/Tripwise/)</strong> · <strong>[阅读产品案例](https://yyyyskbfxx.github.io/AI-Demo/travel-project.html)</strong> · <strong>[查看路线与 Plan B 代码](travel.js)</strong>

> 项目状态：规则与 DeepSeek Agent 双路线生成的旅行规划 App 原型，不是实时旅行服务平台。README 更新于 2026-12-18。

## 项目概览

| 项目 | 说明 |
| --- | --- |
| 目标用户 | 收藏了许多地点、但难以安排路线和应对行中变化的自由行用户 |
| 示例城市 | 西安、成都 |
| 核心功能 | DeepSeek 路线 Agent、规则路线、地图连线、行中进度、Plan B、PWA 安装 |
| 技术栈 | 原生 HTML、CSS、JavaScript、Node.js 18+、Three.js、PWA |
| 路线逻辑 | 规则排程或 DeepSeek V4.1 Flash 生成，服务端校验地点与时间 |
| 地图 | 高德 JS API 交互地图；无 Key 时使用真实经纬度 SVG 降级图 |
| 调整方式 | 保留顺延、相近替换、减少一站，用户确认后才应用 |
| 数据范围 | 西安与成都的维护坐标、估算时间及模拟天气/人流/交通事件 |
| 本地保存 | 当前浏览器 `localStorage`，刷新后保留，可一键重置 |

## Three.js 动态路线场景

首页使用本地打包的 Three.js 0.187.0 绘制 3D 旅行曲线、站点、脉冲圆环和沿线移动的旅行者。场景支持指针视差，离开首页时释放渲染器，避免在路线编辑和 Plan B 页面持续占用资源。

场景遵循 `prefers-reduced-motion`，WebGL 或 ES Module 不可用时自动隐藏，路线生成和本地保存仍可独立运行。Three.js MIT 许可证见 [`vendor/THREE-LICENSE.txt`](vendor/THREE-LICENSE.txt)。

界面同时使用暖白、鼠尾草绿和橙色视觉系统，加入页面转场、卡片悬浮、按钮反馈、Agent 加载、地图标记入场和 SVG 路线绘制动效。同页编辑不会重复播放页面转场，减少动态效果设置会同时关闭这些 CSS 动画。

## Tripwise 解决什么问题

旅行规划不只是把地点按距离连接起来。用户还需要决定哪些地点必须保留、每天安排多少站，以及延误或天气变化后愿意牺牲什么。Tripwise 将这些判断拆成两个连续阶段：

1. <strong>旅行前：</strong>从收藏地点中标记“必去、想去、顺路”，设置天数、开始时间、交通方式、旅行节奏和主题偏好，再生成按天排列的路线。
2. <strong>旅行中：</strong>记录当前站完成状态或延长停留，模拟天气、人流、交通和延误事件，比较不同 Plan B 保留了什么、牺牲了什么，再由用户确认调整。

## 核心功能与规则

### 地点优先级与旅行偏好

- 选择西安或成都的预置地点，并标记“必去 / 想去 / 顺路”。
- 设置 1–5 天行程、每天开始时间、步行与公共交通或打车偏好。
- 选择松弛、适中或充实的节奏，以及美食、经典景点或兼顾体验的主题。
- 设置变化发生时“尽量保留、灵活替换、每次再选”的默认倾向。

### 规则与 Agent 双路线生成

<strong>规则路线：</strong>`travel.js` 优先保留高优先级地点，让主题偏好参与同等级排序，尽量串联邻近地点，并按每日节奏控制站点数量。即使不配置任何 API，也能完整使用。

<strong>DeepSeek Agent 路线：</strong>本地 Node 服务将城市、天数、节奏、主题、交通方式和候选地点发送给 DeepSeek V4.1 Flash（官方模型 ID：`deepseek-flash`）。Agent 只能从候选地点中选择，服务端随后检查天数、每日站点数、未知或重复 ID，并根据经纬度重新计算站点顺序时间。模型不可用时自动回退到规则路线。

用户可以查看每日站点、预计到达时间、停留和路程，也可以锁定地点、移出地点或重新生成。Agent 的路线策略和每日主题会显示在路线页。

### 行中进度与 Plan B

- 记录当前站是否完成并查看后续安排。
- 延长停留可选择 15、30、60、90 分钟，或在 10–180 分钟内自定义。
- 模拟下午降雨、热门景点排队、跨区道路拥堵或当前地点延误。
- 比较保留原地点、换相近体验和减少一站的影响。
- 必去或已锁定地点会优先提示保留方案，但任何调整都需用户确认。

### 本地保存与重置

收藏修改、城市与偏好、当前路线、行中进度和历史路线会保存到当前浏览器的 `localStorage`。刷新后可以继续上次状态；首页“重置本地记录”会在确认后删除这些本机数据并恢复初始演示。

### 高德地图与按天连线

西安和成都的候选地点维护 `lng`、`lat` 经纬度。路线页按 Day 1、Day 2 等分组，用不同颜色连接当天站点，编号表示当天顺序。配置高德 Web 端 JS API 后显示可缩放地图、站点信息窗和路线方向；未配置或加载失败时显示同坐标的 SVG 示意图，路线编辑不受影响。

地图坐标用于原型展示，部分餐饮和备选地点为近似位置，正式使用前应通过高德 POI 数据复核。地图连线表示游览顺序，不等于实时导航路径。

### 可安装 App 与离线模式

`manifest.webmanifest` 提供 Tripwise 名称、独立窗口、主题色和 192/512 像素图标。支持的浏览器可将 Tripwise 添加到主屏幕。Service Worker 缓存应用壳和 Three.js 资源，断网时仍可打开 App、编辑路线、查看历史和使用坐标降级图。

DeepSeek Agent 和高德在线地图需要网络及相应配置，离线时不会伪造模型或地图结果。

## 原生 iOS App

`ios/` 提供 iOS 17+ 原生 SwiftUI 工程，包含城市与偏好选择、候选地点、规则路线、DeepSeek Agent、MapKit 按天连线、每日行程和 UserDefaults 本地保存。iOS 版当前使用系统 MapKit，不等同于已经接入高德 iOS SDK。

- <strong>Bundle ID：</strong>`com.yyyyskbfxx.tripwise`
- <strong>Apple Team ID：</strong>`MUYF8YR5QR`（沿用本机现有 iOS 项目签名配置）
- <strong>项目文件：</strong>`ios/Tripwise.xcodeproj`
- <strong>生成配置：</strong>`ios/project.yml`（可使用 XcodeGen 重新生成）

先在仓库根目录按 DeepSeek 配置启动 `npm start`，再用 Xcode 打开 `ios/Tripwise.xcodeproj` 运行到模拟器。模拟器通过 `http://127.0.0.1:8000/api/travel-agent` 调用同一套 Node Agent；真机调试时需改为电脑的局域网地址，并同步调整 `RouteViewModel.swift` 与 `Info.plist` 的本地网络配置。

也可以使用命令行构建：

```bash
cd ios
xcodegen generate
xcodebuild -project Tripwise.xcodeproj -scheme Tripwise -destination 'generic/platform=iOS Simulator' -configuration Debug CODE_SIGNING_ALLOWED=NO build
```

Bundle ID 不是安全码。高德 iOS SDK 的 Key 或安全密钥需要在高德账号中创建；Apple 签名证书、Provisioning Profile 和 App Store Connect 凭证也需要由对应 Apple 开发者账号生成，不能从 Bundle ID 推导。

## 页面展示

以下为同尺寸手机视口截图，点击图片可查看完整页面。

### 开始规划与选择地点

<p align="center">
<a href="images/tripwise/home.png"><img src="images/tripwise/previews/home.png" alt="Tripwise 途序首页提供新旅行规划和本地历史路线入口" width="270"></a>&nbsp;&nbsp;
<a href="images/tripwise/places.png"><img src="images/tripwise/previews/places.png" alt="Tripwise 途序地点页用于选择城市、收藏地点和想去优先级" width="270"></a>
</p>

### 设置偏好与生成路线

<p align="center">
<a href="images/tripwise/preferences.png"><img src="images/tripwise/previews/preferences.png" alt="Tripwise 途序偏好页用于设置旅行天数、节奏、主题和交通方式" width="270"></a>&nbsp;&nbsp;
<a href="images/tripwise/route.png"><img src="images/tripwise/previews/route.png" alt="Tripwise 途序路线页展示每日站点、预计时间和地点调整操作" width="270"></a>
</p>

### 行中进度与延长停留

<p align="center">
<a href="images/tripwise/journey.png"><img src="images/tripwise/previews/journey.png" alt="Tripwise 途序行中助手显示当前站点、完成进度和后续安排" width="270"></a>&nbsp;&nbsp;
<a href="images/tripwise/delay.png"><img src="images/tripwise/previews/delay.png" alt="Tripwise 途序延长停留面板支持选择或自定义延误时长" width="270"></a>
</p>

### 比较并确认 Plan B

<p align="center"><a href="images/tripwise/planb.png"><img src="images/tripwise/previews/planb.png" alt="Tripwise 途序 Plan B 页面比较保留顺延、相近替换和减少一站的取舍" width="270"></a></p>

## 本地运行与在线体验

- <strong>在线体验：</strong>打开 [Tripwise GitHub Pages](https://yyyyskbfxx.github.io/Tripwise/)。静态托管提供规则路线、坐标降级图和 PWA；DeepSeek Agent 需要另行部署 Node 服务。
- <strong>本地体验：</strong>使用 Node.js 18 或更高版本，无需执行 `npm install`。

```bash
git clone https://github.com/YYYYskbfxx/Tripwise.git
cd Tripwise
cp .env.example .env
npm start
```

打开 `http://127.0.0.1:8000`。Windows 用户可手动复制 `.env.example` 为 `.env`。

### 配置 DeepSeek Agent

在本地 `.env` 中填写：

```dotenv
DEEPSEEK_API_KEY=你的_DeepSeek_API_Key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-flash
PORT=8000
HOST=127.0.0.1
```

`.env` 已被 `.gitignore` 排除。不要把 Key 写入前端文件、提交到 GitHub 或放入公开消息。公开部署 Node 服务时还应设置访问控制、请求限流和模型用量上限。

### 配置高德地图

GitHub Pages 公开演示默认保持 [`amap-config.js`](amap-config.js) 为空，无需申请或填写密钥，使用真实经纬度 SVG 示意图；路线和 Plan B 功能不受影响。

```js
export default {
  key: '',
  securityJsCode: ''
};
```

如需在本地开发环境测试高德交互地图，可在高德控制台创建 Web 端（JS API）Key，设置域名白名单，并仅在本地临时配置；不要提交包含真实安全密钥的文件。部署真实地图时，参考[高德官方安全密钥文档](https://lbs.amap.com/api/javascript-api-v2/guide/abc/jscode)，将安全密钥保存在服务端，通过代理转发并相应调整地图加载配置。纯静态 GitHub Pages 不提供服务端代理。

如果旧密钥曾被公开，请在高德控制台检查使用情况并更换或停用旧密钥；仅清空仓库文件不会使旧密钥失效。

核心文件：

- [`travel.js`](travel.js)：地点、规则路线、Agent 前端、行中状态与本地持久化。
- [`server.mjs`](server.mjs)：静态服务和 Agent API。
- [`travel-agent.mjs`](travel-agent.mjs)：DeepSeek 调用、结果校验与时间计算。
- [`route-map.mjs`](route-map.mjs)：高德地图、按天连线和 SVG 降级图。
- [`travel-scene.mjs`](travel-scene.mjs)：首页 Three.js 动态路线。
- [`manifest.webmanifest`](manifest.webmanifest) 与 [`sw.js`](sw.js)：PWA 安装和离线应用壳。

## 数据与能力边界

- 地点使用维护的经纬度，部分餐饮与备选地点为近似坐标，需通过高德 POI 数据进一步复核。
- 地图连线表示游览顺序，不是实时导航；路程、到达时间和停留时间仍为估算值。
- 天气、人流、交通和延误为模拟事件，未接入实时天气、路况、开放时间或预订服务。
- Agent 输出会经过服务端结构与地点校验，但路线未经过真实出行验证，不应作为实际旅行安全或可达性的唯一依据。
- 收藏、路线和历史只保存在当前浏览器，不上传服务器；没有账号、云同步或多人协作。清除站点数据或使用“重置本地记录”会删除本机演示数据。

## 常见问题 FAQ

### Tripwise 是 AI 旅行规划助手吗？

是，但采用双模式。配置 DeepSeek 后可由 V4.1 Flash Agent 生成路线，服务端会校验结果；没有模型配置时仍可使用可检查的 JavaScript 规则路线，不会伪造 AI 输出。

### Tripwise 使用真实地图、天气或路况吗？

配置高德 JS API 后显示真实交互地图，未配置时显示经纬度坐标图。天气、人流、交通和延误仍是模拟事件，路线连线也不等于实时导航。

### Tripwise 可以安装到手机主屏幕吗？

可以。通过 HTTPS 或本地服务打开后，支持的浏览器会提供“安装 App”或“添加到主屏幕”。安装后可独立窗口运行，离线时使用本地路线与坐标降级图。

### 修改 Plan B 后会自动覆盖整个行程吗？

不会。用户先比较保留、替换或减少一站的取舍，确认后才应用调整；系统尽量只修改受影响的后续安排。

### 刷新页面后历史路线还在吗？

在。收藏修改、当前路线和历史记录会保存在当前浏览器中，刷新后可继续。若需恢复初始状态，可在首页确认“重置本地记录”。

## 相关项目

- [AI-Demo 产品原型作品集](https://github.com/YYYYskbfxx/AI-Demo)
- [MindMirror：CBT 社交媒体反思 Agent](https://github.com/YYYYskbfxx/MindMirror-Web-Agent)
- [Research Copilot：证据可追溯的用户研究工作台](https://github.com/YYYYskbfxx/Research-Copilot)
