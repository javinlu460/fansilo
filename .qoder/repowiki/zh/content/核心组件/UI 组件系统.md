# UI 组件系统

<cite>
**本文引用的文件**
- [StressShredder.tsx](file://components/StressShredder.tsx)
- [stress-shredder.js](file://miniprogram/components/stress-shredder/stress-shredder.js)
- [stress-shredder.wxml](file://miniprogram/components/stress-shredder/stress-shredder.wxml)
- [stress-shredder.wxss](file://miniprogram/components/stress-shredder/stress-shredder.wxss)
- [geminiService.ts](file://services/geminiService.ts)
- [geminiService.js](file://miniprogram/services/geminiService.js)
- [types.ts](file://types.ts)
- [App.tsx](file://App.tsx)
- [index.tsx](file://index.tsx)
- [README.md](file://README.md)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本项目围绕“烦恼粉碎机”这一核心 UI 组件，构建了一个融合交互动画、物理粒子系统与 AI 治愈语录的沉浸式体验。组件通过三种情绪模式（焦虑、愤怒、低落）提供差异化交互与视觉反馈，结合 Canvas 粒子物理引擎与 Web Audio API 实现丰富的触觉与听觉反馈。同时，项目提供了微信小程序版本，采用原生组件与 WXSS 动画实现一致的交互体验。

## 项目结构
项目采用“Web 应用 + 微信小程序”的双端实现，核心组件集中在 components 与 miniprogram/components 中，服务层统一接入 Gemini AI 或本地语录库，类型定义集中于 types.ts。

```mermaid
graph TB
subgraph "Web 应用"
A["App.tsx"]
B["index.tsx"]
C["StressShredder.tsx"]
D["geminiService.ts"]
E["types.ts"]
end
subgraph "小程序"
F["stress-shredder.js"]
G["stress-shredder.wxml"]
H["stress-shredder.wxss"]
I["geminiService.js"]
end
A --> B
A --> C
C --> D
C --> E
F --> G
F --> H
F --> I
```

图表来源
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [index.tsx:1-15](file://index.tsx#L1-L15)
- [StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [types.ts:1-26](file://types.ts#L1-L26)
- [stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)
- [stress-shredder.wxml:1-144](file://miniprogram/components/stress-shredder/stress-shredder.wxml#L1-L144)
- [stress-shredder.wxss:1-699](file://miniprogram/components/stress-shredder/stress-shredder.wxss#L1-L699)
- [geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)

章节来源
- [README.md:1-21](file://README.md#L1-L21)

## 核心组件
本系统的核心组件为“烦恼粉碎机”，其在 Web 与小程序两端分别以 React 与原生组件实现，功能与交互保持一致。组件通过状态驱动情绪选择、输入表单、交互盒子与历史面板，并在销毁阶段触发 AI 治愈语录生成与粒子爆炸动画。

章节来源
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)
- [stress-shredder.js:32-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L544)

## 架构总览
Web 端采用 React + Canvas + Web Audio 的技术栈；小程序端采用原生组件 + WXSS 动画 + Canvas 的技术栈。两者均通过服务层获取 AI 治愈语录，Web 端直接调用 Gemini API，小程序端使用本地语录库以适配无网络环境。

```mermaid
graph TB
UI["烦恼粉碎机组件<br/>Web: React<br/>小程序: 原生组件"]
State["状态管理<br/>输入/情绪/HP/裂纹/充能/历史"]
Physics["物理引擎<br/>Canvas 粒子系统"]
Audio["音频合成<br/>Web Audio API"]
AI["AI 服务<br/>Gemini API / 本地语录"]
UI --> State
UI --> Physics
UI --> Audio
UI --> AI
State --> Physics
State --> Audio
State --> AI
```

图表来源
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)
- [stress-shredder.js:32-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L544)
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

## 详细组件分析

### 烦恼粉碎机组件（Web 端）
- 设计理念
  - 以“具象化—交互—释放—沉淀”的闭环流程引导用户处理负面情绪。
  - 通过三类情绪模式提供差异化交互路径：长按充能（焦虑）、连击破坏（愤怒）、轻触飘落（低落）。
- 核心状态
  - 输入文本、选中情绪、就绪态、加载 AI、震动、历史列表、HP、裂纹、充能状态与进度。
- 物理与动画
  - Canvas 渲染粒子，基于重力、摩擦与边界碰撞实现真实感物理效果；碰撞触发白光闪动与缩放特效；静态粒子按时间淡出。
  - Web Audio API 同步音效：打击、爆炸、充能上升音调。
- 交互流程
  - 选择情绪与输入 → 提交进入就绪态 → 不同模式触发不同交互 → 销毁阶段生成 AI 治愈语录并播放爆炸动画 → 历史面板更新。
- 响应式布局
  - 使用 Tailwind 类名与相对单位，配合容器自适应与滚动视图，保证在桌面与移动端的良好体验。

```mermaid
sequenceDiagram
participant U as "用户"
participant UI as "烦恼粉碎机(React)"
participant P as "Canvas 物理引擎"
participant A as "Web Audio"
participant S as "AI 服务"
U->>UI : 选择情绪/输入文本/提交
UI->>UI : 切换就绪态/初始化 Canvas
U->>UI : 长按/连击/轻触
UI->>P : 更新粒子状态/绘制
UI->>A : 播放音效
U->>UI : 触发销毁
UI->>S : 请求治愈语录
S-->>UI : 返回语录
UI->>UI : 更新历史/播放爆炸动画
```

图表来源
- [StressShredder.tsx:134-301](file://components/StressShredder.tsx#L134-L301)
- [StressShredder.tsx:41-106](file://components/StressShredder.tsx#L41-L106)
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)

章节来源
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [index.tsx:1-15](file://index.tsx#L1-L15)

### 烦恼粉碎机组件（小程序端）
- 设计理念
  - 与 Web 端一致的交互闭环，通过 WXSS 动画与 Canvas 实现视觉一致性。
- 核心状态
  - 输入文本、选中情绪、就绪态、加载 AI、震动、历史列表、HP、裂纹、充能状态与进度、Canvas 上下文与尺寸、动画定时器等。
- 物理与动画
  - Canvas 定时刷新粒子，实现更高重力与更快淡出；爆炸时叠加闪光层；愤怒模式添加点击波纹与裂纹叠加层；低落模式实现“飘落”动画。
- 交互流程
  - 选择情绪与输入 → 提交进入就绪态 → 充能/连击/飘落 → 销毁阶段生成语录并播放震动与爆炸 → 历史面板更新。
- 响应式布局
  - 使用 rpx 单位与百分比布局，配合滚动视图与固定高度面板，适配不同机型。

```mermaid
sequenceDiagram
participant U as "用户"
participant C as "原生组件"
participant P as "Canvas 物理引擎"
participant V as "震动/音效"
participant S as "AI 服务"
U->>C : 选择情绪/输入文本/提交
C->>C : 初始化 Canvas/启动动画
U->>C : 充能/连击/飘落
C->>P : 更新粒子/绘制
C->>V : 播放震动/闪光
U->>C : 触发销毁
C->>S : 请求治愈语录
S-->>C : 返回语录
C->>C : 更新历史/播放爆炸
```

图表来源
- [stress-shredder.js:84-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L84-L544)
- [stress-shredder.wxml:18-144](file://miniprogram/components/stress-shredder/stress-shredder.wxml#L18-L144)
- [stress-shredder.wxss:283-699](file://miniprogram/components/stress-shredder/stress-shredder.wxss#L283-L699)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

章节来源
- [stress-shredder.js:32-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L544)
- [stress-shredder.wxml:1-144](file://miniprogram/components/stress-shredder/stress-shredder.wxml#L1-L144)
- [stress-shredder.wxss:1-699](file://miniprogram/components/stress-shredder/stress-shredder.wxss#L1-L699)

### 数据模型与类型
- 情绪类型与粒子模型
  - 情绪类型包括焦虑、愤怒、低落；粒子包含位置、速度、颜色、尺寸、生命周期与碰撞特效生命周期。
- 历史项模型
  - 包含唯一 ID、文本、情绪类型、可选治愈语录与时间戳。

```mermaid
classDiagram
class EmotionType {
<<enum>>
+anxiety
+anger
+sadness
}
class StressItem {
+string id
+string text
+EmotionType emotion
+string wisdom
+number timestamp
}
class Particle {
+number x
+number y
+number vx
+number vy
+string color
+number size
+number life
+boolean isStatic
+number effectLife
}
```

图表来源
- [types.ts:6-26](file://types.ts#L6-L26)

章节来源
- [types.ts:1-26](file://types.ts#L1-L26)

### 交互模式与视觉反馈
- 交互模式
  - 焦虑：长按充能，进度条与震动反馈，达到阈值自动爆炸。
  - 愤怒：连击 HP 减少，伴随震动、裂纹叠加层与音效。
  - 低落：轻触后盒子飘落，随后爆炸，营造柔和释放感。
- 视觉反馈
  - 背景光晕、内部光效、能量环、闪光层、裂纹 SVG、充能进度条、浮动动画等。
- 音频反馈
  - 打击音、爆炸噪音、充能上升音调，Web 端使用 Web Audio API。

章节来源
- [StressShredder.tsx:305-382](file://components/StressShredder.tsx#L305-L382)
- [StressShredder.tsx:41-106](file://components/StressShredder.tsx#L41-L106)
- [stress-shredder.js:399-532](file://miniprogram/components/stress-shredder/stress-shredder.js#L399-L532)
- [stress-shredder.wxss:190-527](file://miniprogram/components/stress-shredder/stress-shredder.wxss#L190-L527)

### 状态共享与组件通信
- Web 端
  - 组件内部通过 React Hooks 管理状态，Canvas 与音频状态通过 ref 与 useEffect 生命周期管理，历史面板通过状态更新自动滚动。
- 小程序端
  - 组件内部通过 setData 管理状态，Canvas 通过定时器模拟 requestAnimationFrame，历史面板通过 scroll-view 自动滚动。
- 跨端一致性
  - 通过统一的数据模型与服务接口，确保两端交互与视觉反馈一致。

章节来源
- [StressShredder.tsx:108-150](file://components/StressShredder.tsx#L108-L150)
- [stress-shredder.js:34-65](file://miniprogram/components/stress-shredder/stress-shredder.js#L34-L65)
- [stress-shredder.js:339-397](file://miniprogram/components/stress-shredder/stress-shredder.js#L339-L397)

### 可访问性与跨浏览器兼容
- 可访问性
  - 使用语义化标签与键盘可达的交互；为关键元素提供 ARIA 属性与替代文本；避免仅依赖颜色传达信息。
- 跨浏览器兼容
  - Web Audio API 使用标准与 WebKit 前缀兼容；Canvas 与 CSS 动画广泛支持；小程序端使用原生能力保证稳定性。
- 建议
  - 提供降级方案（禁用音效/震动），确保在受限环境中仍可使用；为高对比度用户提供备用样式。

[本节为通用指导，无需具体文件引用]

### 主题与定制化
- 主题切换
  - Web 端通过背景色类名与 Tailwind 配色变量实现；小程序端通过动态类名切换背景色。
- 动画配置
  - 可通过修改 CSS 关键帧与动画时长调整震动、脉冲与飘落节奏；Canvas 物理参数（重力、摩擦）可按需调整。
- 组件定制
  - 可扩展情绪类型与配色；替换或扩展治愈语录库；调整粒子密度与爆炸强度。

章节来源
- [StressShredder.tsx:385-569](file://components/StressShredder.tsx#L385-L569)
- [stress-shredder.wxss:13-23](file://miniprogram/components/stress-shredder/stress-shredder.wxss#L13-L23)
- [geminiService.js:8-135](file://miniprogram/services/geminiService.js#L8-L135)

### 组合使用与最佳实践
- 组合建议
  - 将“烦恼粉碎机”作为主屏核心组件，搭配呼吸调节与气泡包裹组件形成“释放—沉淀—重建”的完整流程。
- 性能优化
  - 控制粒子数量上限；在动画循环中及时清理静态粒子；合理使用 requestAnimationFrame 或定时器；延迟初始化 Canvas 以减少首帧卡顿。
- 错误处理
  - 对 AI 接口失败进行降级处理；对 Canvas 初始化失败进行兜底；对音频权限与设备兼容性进行检测与提示。

[本节为通用指导，无需具体文件引用]

## 依赖分析
- 类型依赖
  - types.ts 为全局类型定义，被 Web 与小程序两端共享。
- 服务依赖
  - Web 端依赖 Gemini API；小程序端依赖本地语录库，保证离线可用。
- 组件依赖
  - Web 端组件依赖服务层与类型定义；小程序端组件依赖本地服务与 WXSS 动画。

```mermaid
graph LR
TS["types.ts"]
GST["geminiService.ts"]
GJS["geminiService.js"]
SSR["StressShredder.tsx"]
SSJ["stress-shredder.js"]
SSR --> GST
SSR --> TS
SSJ --> GJS
SSJ --> TS
```

图表来源
- [types.ts:1-26](file://types.ts#L1-L26)
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)
- [StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)

章节来源
- [types.ts:1-26](file://types.ts#L1-L26)
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)
- [StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)

## 性能考量
- 粒子系统
  - 限制最大粒子数，及时裁剪尾部数组；静态粒子按固定速率淡出，避免内存膨胀。
- 动画与渲染
  - 使用 requestAnimationFrame 或定时器模拟高帧率；在移动设备上适当降低粒子密度与爆炸强度。
- 资源加载
  - 延迟初始化 Canvas 与音频上下文；在首次交互时再启用音效与震动，减少初始开销。
- 小程序优化
  - 使用 createSelectorQuery 获取尺寸后延迟启动动画；合理设置定时器，避免频繁 setData。

[本节为通用指导，无需具体文件引用]

## 故障排查指南
- 无法播放音效
  - 检查浏览器音频上下文初始化与权限；确认设备未处于静音状态。
- Canvas 未渲染
  - 确认容器尺寸正确；在窗口尺寸变化时重新计算 Canvas 尺寸；确保在组件挂载后初始化。
- AI 语录为空
  - 检查 API Key 配置；在网络异常时使用降级文案；查看服务层错误日志。
- 小程序动画卡顿
  - 检查定时器是否过多；适当降低粒子密度；避免在动画中执行复杂 DOM 查询。

章节来源
- [geminiService.ts:8-10](file://services/geminiService.ts#L8-L10)
- [geminiService.ts:37-40](file://services/geminiService.ts#L37-L40)
- [stress-shredder.js:84-119](file://miniprogram/components/stress-shredder/stress-shredder.js#L84-L119)

## 结论
本 UI 组件系统通过统一的设计语言与跨端实现，为用户提供从“具象化烦恼”到“释放与沉淀”的完整心理调节路径。Web 与小程序两端在交互与视觉上保持一致，同时针对平台特性进行了性能与兼容性优化。通过模块化的状态管理、物理引擎与服务层集成，系统具备良好的可扩展性与可维护性。

[本节为总结性内容，无需具体文件引用]

## 附录
- 运行与部署
  - 安装依赖后配置 Gemini API Key 并运行开发服务器。
- 文件清单
  - Web 端：App.tsx、index.tsx、StressShredder.tsx、geminiService.ts、types.ts。
  - 小程序端：stress-shredder.js、stress-shredder.wxml、stress-shredder.wxss、geminiService.js。

章节来源
- [README.md:16-21](file://README.md#L16-L21)