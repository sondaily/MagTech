# MagPod by MAGTECH — 随来随走的轨道出行新方式

**你的时间，由你掌控。你的出行，由你选择 | Your Time. Your Ride. On Your Terms.**

MagPod 是基于现有铁轨与**分布式气垫悬浮系统**打造的新一代个人/小团体轨道出行方案。它无需推倒重建铁路网络，通过既有铁轨兼容改造，将传统固定时刻表的公共列车化整为零，带来随来随走、私密专属、可按需编组的未来出行体验。

MagPod is an on-demand rail mobility solution built on existing railway tracks and a **Distributed Air-Cushion Levitation System**. By upgrading existing rails rather than rebuilding from scratch, MagPod transforms fixed-timetable public rail into private, flexible pods ready whenever you are.

---

## ✨ 核心特性 (Key Features)

* **分布式气垫悬浮系统 (Distributed Air-Cushion Levitation)**：多点气垫均匀承托，轻盈离轨，告别传统钢轮摩擦震动与噪音。
* **随来随走，铁轨上的专车 (On-Demand Rail)**：告别固定发车时刻表与漫长候车，满足个人、家庭、小团队的个性化点对点出行。
* **既有铁轨兼容改造 (Existing Rail Retrofit)**：直接复用既有铁路基础设施，显著降低建设周期与成本。
* **按需灵活编组 (Flexible Coupling)**：支持单车独享、双车联行与多车编组，动态匹配不同出行规模。
* **私密座舱与个性化外观 (Private Cabin & Customization)**：内置实时 3D 外观涂装定制与座舱/结构交互模型展示。
* **出行亦是资产 (More Than a Ride)**：既是乘客，也可成为座舱拥有者，自用之外接入网络创造回报。

---

## 🛠️ 技术栈与工程优化 (Tech Stack & Optimizations)

* **前端基础**：纯 HTML5 / CSS3 / Vanilla ES6+，无框架运行时负担；统一单文件 [style.css](style.css) 配合 `:where(html.site-base)` 零优先级作用域隔离。
* **3D 交互渲染**：本地化 `Three.js (v0.168.0)` + `OrbitControls` + `RoomEnvironment` 程序化环境光 + `MeshoptDecoder`，彻底摆脱不稳定外部 CDN。
* **移动端防手势冲突**：[touch-orbit-guard.js](touch-orbit-guard.js) 在触控端提供「默认页面滚动 + 一键解锁 3D 旋转」开关，PC 端无侵入。
* **中英文双语同步**：[i18n.js](i18n.js) + [experience-i18n.js](experience-i18n.js) 跨多层 `iframe` 实时广播语言切换。
* **全链路加载提速**：
  * 全量 GLB 采用 Meshopt 几何与动画压缩（体积缩减约 **77%**）；
  * 静态大图与 423 张序列帧全部采用 WebP 压缩优化（核心资源总计缩减 **60%+**）；
  * `IntersectionObserver` 精准按需激活 `iframe`，序列帧支持首帧优先 + 步长交错骨架加载与就近帧回退渲染。

---

## 🚀 本地运行 (Quick Start)

1. **克隆仓库 (Clone)**
   ```bash
   git clone https://github.com/sondaily/MagTech.git
   cd MagTech
   ```

2. **启动本地静态服务器 (Serve Locally)**
   由于项目使用了本地 ES Modules (`importmap`) 与 3D 模型资源，请勿直接 `file://` 双击打开，推荐使用 VS Code Live Server 或 Python：
   ```bash
   python -m http.server 8000
   ```

3. **访问 (Open)**
   浏览器打开 `http://localhost:8000`。

---

## 📂 项目结构 (Project Structure)

```text
MagTech/
├── index.html                  # 主站入口与滚动调度器
├── style.css                   # 全站统一合并样式表（含主站作用域隔离）
├── sidebar.css / sidebar.js    # 左上角玻璃流光球虚拟导航、悬浮副面板与 Hero 流光球
├── ride.html / ride.css / ride.js # 成渝沉浸式手机叫车与座舱乘坐体验页
├── script.js                   # 3D 配色控制面板与锚点平滑滚动逻辑
├── i18n.js                     # 主站中英双语词典与跨 iframe 同步
├── experience-i18n.js          # 子页通用双语监听模块
├── touch-orbit-guard.js        # 移动端 3D 模型旋转/页面滚动防冲突守卫
├── scroll-fade.js              # 视口滚动渐隐交互
├── page-transition.js          # 区块入场揭示动效
├── three.html                  # 3D 外观涂装与座椅模型展示器
├── three-1.html                # 3D 车内空间模型展示器
├── change_color.glb            # Meshopt 压缩后的可换色整车模型
├── vendor/three/               # 本地化 Three.js 核心与 MeshoptDecoder
├── experience/                 # 独立体验子页与序列帧资源
│   ├── xumu.html               # 序幕序列帧 (frames/)
│   ├── history.html            # 传统轨道出行局限
│   ├── chetou.html             # 车头与既有铁轨展示
│   ├── back1.html              # 多层视差与核心指标跳动卡片
│   ├── up.html                 # 分布式气垫悬浮起升动画 (frames_1/)
│   ├── move.html               # 动态平稳行驶动画 (frames_3/)
│   ├── formation.html          # 按需编组动画 (frames_2/)
│   ├── seat.html               # 私密座舱 3D 展示
│   ├── chenei.html             # 车内空间 3D 展示
│   ├── baozha.html             # 滚动驱动 3D 结构爆炸动画
│   └── color-carousel.html     # 涂装轮播与资产展示
├── image_1/                    # WebP 图片与压缩后的 GLB 模型
├── CNAME                       # GitHub Pages 自定义域名配置
├── upgrate.bat                 # Windows 一键 Git 推送脚本
└── README.md                   # 项目说明文档
```

---

## 🤝 联系我们 (Contact Us)

如果您对 MagPod 的未来出行方案感兴趣，或希望探讨合作与交流，欢迎联系：

* 📧 Email: leizehao2022@outlook.com

---

© 2026 MAGTECH. All rights reserved.
