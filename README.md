<p align="center"><img src="images/tripwise/icon.svg" alt="Tripwise 途序品牌图标" width="72"></p>

# Tripwise 途序｜旅行路线规划与行中 Plan B 交互原型

<strong>Tripwise（途序）</strong> 是一个面向自由行用户的旅行路线规划与行中调整交互原型。项目把收藏地点优先级、旅行偏好、每日路线排程和突发变化后的 Plan B 放进同一条流程，帮助用户比较“保留原地点、替换相近体验、减少一站”三种选择的取舍。

<strong>English:</strong> Tripwise is an interactive travel itinerary planning and in-trip Plan B prototype. It combines saved-place priorities, travel preferences, rule-based daily routes, user-confirmed itinerary changes, and browser-local persistence. The current demo uses simulated places and events, not live maps, traffic, weather, or booking data.

<strong>[直接体验 Tripwise](https://yyyyskbfxx.github.io/Tripwise/)</strong> · <strong>[阅读产品案例](https://yyyyskbfxx.github.io/AI-Demo/travel-project.html)</strong> · <strong>[查看路线与 Plan B 代码](travel.js)</strong>

> 项目状态：规则驱动的旅行产品交互原型，不是实时旅行服务平台。README 更新于 2026-12-17。

## 项目概览

| 项目 | 说明 |
| --- | --- |
| 目标用户 | 收藏了许多地点、但难以安排路线和应对行中变化的自由行用户 |
| 示例城市 | 西安、成都 |
| 核心功能 | 地点优先级、偏好设置、每日路线、行中进度、Plan B 对比 |
| 技术栈 | 原生 HTML、CSS、JavaScript，无需构建或模型 API |
| 路线逻辑 | 根据地点优先级、主题偏好、示意区域距离、交通偏好和每日节奏进行规则排程 |
| 调整方式 | 保留顺延、相近替换、减少一站，用户确认后才应用 |
| 数据范围 | 预置地点、示意位置、估算时间及模拟天气/人流/交通事件 |
| 本地保存 | 当前浏览器 `localStorage`，刷新后保留，可一键重置 |

## Three.js 动态路线场景

首页使用本地打包的 Three.js 0.187.0 绘制 3D 旅行曲线、站点、脉冲圆环和沿线移动的旅行者。场景支持指针视差，离开首页时释放渲染器，避免在路线编辑和 Plan B 页面持续占用资源。

场景遵循 `prefers-reduced-motion`，WebGL 或 ES Module 不可用时自动隐藏，路线生成和本地保存仍可独立运行。Three.js MIT 许可证见 [`vendor/THREE-LICENSE.txt`](vendor/THREE-LICENSE.txt)。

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

### 规则驱动的每日路线

当前版本<strong>不调用大模型</strong>。`travel.js` 使用明确的 JavaScript 规则：优先保留高优先级地点，让主题偏好参与同等级排序，尽量串联示意距离较近的地点，并按每日节奏控制站点数量。餐厅会尽量安排在较合适的顺序位置，时间和路程均为演示估算。

用户可以查看每日站点、预计到达时间、停留和路程，也可以锁定地点、移出地点或按当前偏好重新生成。

### 行中进度与 Plan B

- 记录当前站是否完成并查看后续安排。
- 延长停留可选择 15、30、60、90 分钟，或在 10–180 分钟内自定义。
- 模拟下午降雨、热门景点排队、跨区道路拥堵或当前地点延误。
- 比较保留原地点、换相近体验和减少一站的影响。
- 必去或已锁定地点会优先提示保留方案，但任何调整都需用户确认。

### 本地保存与重置

收藏修改、城市与偏好、当前路线、行中进度和历史路线会保存到当前浏览器的 `localStorage`。刷新后可以继续上次状态；首页“重置本地记录”会在确认后删除这些本机数据并恢复初始演示。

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

项目不需要安装依赖、执行构建或配置 API Key。

- <strong>在线体验：</strong>打开 [Tripwise GitHub Pages](https://yyyyskbfxx.github.io/Tripwise/)。
- <strong>本地体验：</strong>克隆仓库后直接用浏览器打开 `index.html` 可运行核心功能；通过本地静态服务器访问时可同时启用 Three.js 场景。

```bash
git clone https://github.com/YYYYskbfxx/Tripwise.git
cd Tripwise
python3 -m http.server 8000
```

动态场景地址为 `http://127.0.0.1:8000`。

核心文件：

- [`index.html`](index.html)：应用容器与页面入口。
- [`travel.js`](travel.js)：演示地点、偏好权重、路线生成、行中状态和 Plan B 逻辑。
- [`travel.css`](travel.css)：移动端界面、路线时间线和方案对比样式。

## 数据与能力边界

- 地点位置是示意坐标，不是实际地理坐标；地图为路线示意图。
- 路程、到达时间和停留时间是估算值，地点实际营业、预约和路况未核验。
- 天气、人流、交通和延误为模拟事件，未接入实时地图、交通、天气或预订服务。
- 路线未经过真实出行验证，不应作为实际旅行安全或可达性的唯一依据。
- 收藏、路线和历史只保存在当前浏览器，不上传服务器；没有账号、云同步或多人协作。清除站点数据或使用“重置本地记录”会删除本机演示数据。

## 常见问题 FAQ

### Tripwise 是 AI 旅行规划助手吗？

当前版本不调用大模型。路线和 Plan B 由可检查的 JavaScript 规则生成，重点展示偏好如何影响排程与调整，而不是模拟实时 AI 推荐。

### Tripwise 使用真实地图、天气或路况吗？

没有。所有地点位置、时间和突发事件都是演示数据。真实产品需要接入地图、交通、天气、开放时间和预约数据，并重新验证路线。

### 修改 Plan B 后会自动覆盖整个行程吗？

不会。用户先比较保留、替换或减少一站的取舍，确认后才应用调整；系统尽量只修改受影响的后续安排。

### 刷新页面后历史路线还在吗？

在。收藏修改、当前路线和历史记录会保存在当前浏览器中，刷新后可继续。若需恢复初始状态，可在首页确认“重置本地记录”。

## 相关项目

- [AI-Demo 产品原型作品集](https://github.com/YYYYskbfxx/AI-Demo)
- [MindMirror：CBT 社交媒体反思 Agent](https://github.com/YYYYskbfxx/MindMirror-Web-Agent)
- [Research Copilot：证据可追溯的用户研究工作台](https://github.com/YYYYskbfxx/Research-Copilot)
