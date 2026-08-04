# AI 智能集成

<cite>
**本文引用的文件列表**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [types.ts](file://types.ts)
- [App.tsx](file://App.tsx)
- [services/geminiService.ts](file://services/geminiService.ts)
- [components/StressShredder.tsx](file://components/StressShredder.tsx)
- [miniprogram/services/geminiService.js](file://miniprogram/services/geminiService.js)
- [miniprogram/components/stress-shredder/stress-shredder.js](file://miniprogram/components/stress-shredder/stress-shredder.js)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本项目是一个“烦恼粉碎机”交互式应用，通过三种情绪（焦虑、愤怒、低落）与用户互动，结合 Gemini AI 生成个性化治愈建议，同时提供丰富的视觉与听觉反馈。项目采用多平台实现：
- Web 端：React + Vite + Canvas 动画 + Web Audio API
- 微信小程序端：原生组件 + Canvas 绘制 + 小程序 API

AI 智能服务的核心在于通过 Gemini API 对用户输入的烦恼与当前情绪进行上下文理解，生成简短、温暖、有哲理的建议；同时在 Web 端提供 API Key 未配置时的降级提示，在小程序端提供本地语录库的降级方案。

## 项目结构
项目采用按功能模块划分的组织方式，核心目录与文件如下：
- 根目录：README、package.json、环境变量说明等
- services：AI 服务封装（Web 与小程序分别实现）
- components：Web 端交互组件
- miniprogram：微信小程序端实现
- 类型定义：types.ts
- 应用入口：App.tsx

```mermaid
graph TB
subgraph "Web 应用"
APP["App.tsx"]
COMP["components/StressShredder.tsx"]
SVC_TS["services/geminiService.ts"]
end
subgraph "小程序应用"
MINI_COMP["miniprogram/components/stress-shredder/stress-shredder.js"]
MINI_SVC["miniprogram/services/geminiService.js"]
end
TYPES["types.ts"]
APP --> COMP
COMP --> SVC_TS
MINI_COMP --> MINI_SVC
COMP --> TYPES
MINI_COMP --> TYPES
```

图表来源
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [components/StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [services/geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [miniprogram/components/stress-shredder/stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)
- [miniprogram/services/geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)
- [types.ts:1-26](file://types.ts#L1-L26)

章节来源
- [README.md:1-21](file://README.md#L1-L21)
- [package.json:1-23](file://package.json#L1-L23)

## 核心组件
- 情绪类型与数据模型：定义了情绪枚举与压力条目接口，用于统一前后端的数据契约。
- Web 端交互组件：负责输入收集、情绪选择、交互动画、粒子物理模拟、声音合成以及 AI 建议加载与展示。
- AI 服务封装：
  - Web 端：基于 @google/genai SDK 调用 Gemini，支持上下文理解与风格约束，具备 API Key 缺失与异常捕获的降级策略。
  - 小程序端：提供本地语录库，随机返回对应情绪的治愈语录，作为无网络或禁用 AI 时的降级方案。

章节来源
- [types.ts:6-14](file://types.ts#L6-L14)
- [components/StressShredder.tsx:108-301](file://components/StressShredder.tsx#L108-L301)
- [services/geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [miniprogram/services/geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

## 架构总览
整体架构分为三层：
- 表现层：Web 端 React 组件与小程序原生组件，负责用户交互与可视化反馈。
- 业务层：交互逻辑、动画循环、粒子系统、音频合成。
- 服务层：AI 服务封装（Web 与小程序），统一对外暴露 getHealingWisdom 接口。

```mermaid
sequenceDiagram
participant U as "用户"
participant UI as "交互组件"
participant AI as "AI 服务"
participant G as "Gemini API"
U->>UI : 输入烦恼并选择情绪
UI->>UI : 触发销毁流程动画/音效
UI->>AI : 调用 getHealingWisdom(文本, 情绪)
AI->>G : 发送请求含上下文与风格约束
G-->>AI : 返回建议文本
AI-->>UI : 返回建议
UI-->>U : 展示建议与历史记录
```

图表来源
- [components/StressShredder.tsx:264-301](file://components/StressShredder.tsx#L264-L301)
- [services/geminiService.ts:18-40](file://services/geminiService.ts#L18-L40)

## 详细组件分析

### Web 端 AI 服务封装（geminiService.ts）
- 职责：封装 Gemini API 调用，提供 getHealingWisdom 方法，支持上下文理解与风格约束。
- 关键点：
  - API Key 校验：若未配置，直接返回降级文案。
  - 上下文构建：根据情绪类型注入不同安抚要点。
  - 请求配置：指定模型、响应类型与思维预算，确保输出可控。
  - 异常处理：捕获错误并返回兜底文案，保证用户体验连续性。

```mermaid
flowchart TD
Start(["调用 getHealingWisdom"]) --> CheckKey{"是否配置 API Key?"}
CheckKey --> |否| FallbackKey["返回降级文案"]
CheckKey --> |是| BuildCtx["构建情绪上下文"]
BuildCtx --> CallAPI["调用 Gemini API"]
CallAPI --> RespOK{"返回成功?"}
RespOK --> |是| ReturnText["返回建议文本"]
RespOK --> |否| CatchErr["捕获错误并记录日志"]
CatchErr --> FallbackErr["返回兜底文案"]
ReturnText --> End(["结束"])
FallbackKey --> End
FallbackErr --> End
```

图表来源
- [services/geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)

章节来源
- [services/geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)

### Web 端交互组件（StressShredder.tsx）
- 职责：承载用户输入、情绪选择、销毁动画、粒子系统、音频合成与 AI 建议展示。
- 关键点：
  - 情绪配置：三类情绪的颜色、标签、图标、背景与重力参数。
  - 交互逻辑：长按充能（焦虑）、连击（愤怒）、轻触飘落（低落）。
  - 物理系统：Canvas 动画循环，粒子受重力、摩擦、碰撞影响，支持碰撞闪白效果与静态堆积。
  - 音频合成：使用 Web Audio API 生成打击、爆炸与充能音效。
  - AI 集成：销毁前异步调用 getHealingWisdom，更新历史记录并展示建议。

```mermaid
sequenceDiagram
participant C as "Canvas 动画循环"
participant P as "粒子系统"
participant S as "音频合成"
participant H as "历史面板"
C->>P : 更新粒子位置与状态
P-->>C : 渲染帧
C->>S : 根据交互触发音效
S-->>C : 音效播放完成
C->>H : 销毁后更新历史项与建议
```

图表来源
- [components/StressShredder.tsx:153-233](file://components/StressShredder.tsx#L153-L233)
- [components/StressShredder.tsx:46-106](file://components/StressShredder.tsx#L46-L106)
- [components/StressShredder.tsx:295-301](file://components/StressShredder.tsx#L295-L301)

章节来源
- [components/StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)

### 小程序端 AI 服务封装（miniprogram/services/geminiService.js）
- 职责：提供本地语录库，随机返回对应情绪的治愈语录，作为无网络或禁用 AI 的降级方案。
- 关键点：
  - 语录库：每种情绪包含 30 条语录，随机选取。
  - 参数兼容：保留 stressText 参数以兼容现有调用，实际逻辑不依赖该参数。
  - 降级策略：当情绪类型无效或语录为空时返回兜底文案。

```mermaid
flowchart TD
Start(["调用 getHealingWisdom"]) --> GetQuotes["根据情绪类型获取语录数组"]
GetQuotes --> HasQuotes{"是否存在语录?"}
HasQuotes --> |否| Fallback["返回兜底文案"]
HasQuotes --> |是| RandPick["随机索引取一条语录"]
RandPick --> Return(["返回语录"])
Fallback --> Return
```

图表来源
- [miniprogram/services/geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

章节来源
- [miniprogram/services/geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)

### 小程序端交互组件（miniprogram/components/stress-shredder/stress-shredder.js）
- 职责：承载小程序端的交互体验，包括 Canvas 粒子动画、触控事件、震动反馈与历史记录展示。
- 关键点：
  - Canvas 初始化：根据设备像素比设置清晰度，延迟启动动画。
  - 粒子系统：模拟重力、摩擦、边界碰撞，支持静态堆积与渐隐效果。
  - 交互适配：长按充能、连击震动、裂纹效果、轻触飘落。
  - AI 集成：销毁后同步获取建议并更新历史项。

```mermaid
sequenceDiagram
participant WX as "小程序组件"
participant CAN as "Canvas 动画"
participant S as "震动/触控"
participant H as "历史面板"
WX->>CAN : 初始化并启动动画循环
WX->>S : 处理触控事件并触发震动/涟漪
CAN-->>WX : 更新粒子状态并绘制
WX->>H : 销毁后更新历史项与建议
```

图表来源
- [miniprogram/components/stress-shredder/stress-shredder.js:84-206](file://miniprogram/components/stress-shredder/stress-shredder.js#L84-L206)
- [miniprogram/components/stress-shredder/stress-shredder.js:339-397](file://miniprogram/components/stress-shredder/stress-shredder.js#L339-L397)

章节来源
- [miniprogram/components/stress-shredder/stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)

## 依赖关系分析
- 类型依赖：Web 与小程序共享 types.ts 中的枚举与接口，确保数据结构一致。
- 组件依赖：Web 端组件依赖 Web 端 AI 服务；小程序组件依赖小程序 AI 服务。
- 外部依赖：Web 端依赖 @google/genai；小程序端依赖微信小程序 Canvas API 与系统信息 API。

```mermaid
graph LR
TYPES["types.ts"] --> SVC_TS["services/geminiService.ts"]
TYPES --> MINI_SVC["miniprogram/services/geminiService.js"]
SVC_TS --> COMP["components/StressShredder.tsx"]
MINI_SVC --> MINI_COMP["miniprogram/components/stress-shredder/stress-shredder.js"]
DEPS["package.json 依赖"] --> SVC_TS
```

图表来源
- [types.ts:1-26](file://types.ts#L1-L26)
- [services/geminiService.ts:1-2](file://services/geminiService.ts#L1-L2)
- [miniprogram/services/geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)
- [components/StressShredder.tsx:1-4](file://components/StressShredder.tsx#L1-L4)
- [miniprogram/components/stress-shredder/stress-shredder.js:1-3](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L3)
- [package.json:11-21](file://package.json#L11-L21)

章节来源
- [package.json:11-21](file://package.json#L11-L21)

## 性能考量
- Web 端
  - Canvas 动画：使用 requestAnimationFrame 控制帧率，避免过度重绘；粒子数量上限与静态粒子生命周期管理，防止内存膨胀。
  - 音频合成：仅在必要时创建 AudioContext 并及时释放资源；充能音效可提前停止以避免残留。
  - AI 请求：在销毁前触发异步请求，避免阻塞交互；合理设置响应类型与思维预算，减少不必要的推理成本。
- 小程序端
  - Canvas 绘制：使用 setTimeout 模拟 60fps，按需 draw；静态粒子渐隐节奏与数量上限控制内存占用。
  - 触控与震动：根据进度触发短促震动反馈，避免频繁调用造成卡顿。
  - 数据结构：历史记录采用不可变更新，减少不必要的渲染。

章节来源
- [components/StressShredder.tsx:153-233](file://components/StressShredder.tsx#L153-L233)
- [components/StressShredder.tsx:46-106](file://components/StressShredder.tsx#L46-L106)
- [miniprogram/components/stress-shredder/stress-shredder.js:109-119](file://miniprogram/components/stress-shredder/stress-shredder.js#L109-L119)
- [miniprogram/components/stress-shredder/stress-shredder.js:197-206](file://miniprogram/components/stress-shredder/stress-shredder.js#L197-L206)

## 故障排除指南
- API Key 未配置
  - 现象：Web 端调用 getHealingWisdom 返回降级文案。
  - 处理：在本地环境设置 GEMINI_API_KEY 或相应环境变量后重启应用。
  - 参考路径：[services/geminiService.ts:8-10](file://services/geminiService.ts#L8-L10)
- Gemini API 调用失败
  - 现象：控制台打印错误日志，返回兜底文案。
  - 处理：检查网络连接、API Key 权限与配额；适当增加重试与退避策略（建议在业务层扩展）。
  - 参考路径：[services/geminiService.ts:37-40](file://services/geminiService.ts#L37-L40)
- 小程序端无网络或禁用 AI
  - 现象：getHealingWisdom 返回本地语录库中的随机语录。
  - 处理：确认情绪类型有效；若情绪类型无效或语录为空，返回兜底文案。
  - 参考路径：[miniprogram/services/geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)
- Canvas 初始化失败
  - 现象：动画未启动或绘制异常。
  - 处理：检查选择器查询结果与设备像素比；确保在组件 attached 生命周期内初始化。
  - 参考路径：[miniprogram/components/stress-shredder/stress-shredder.js:84-107](file://miniprogram/components/stress-shredder/stress-shredder.js#L84-L107)
- 交互卡顿
  - 现象：充能、连击或粒子动画不流畅。
  - 处理：减少粒子数量上限、优化重力与摩擦系数、避免在动画循环中执行昂贵操作。
  - 参考路径：[components/StressShredder.tsx:153-233](file://components/StressShredder.tsx#L153-L233)

章节来源
- [services/geminiService.ts:8-10](file://services/geminiService.ts#L8-L10)
- [services/geminiService.ts:37-40](file://services/geminiService.ts#L37-L40)
- [miniprogram/services/geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)
- [miniprogram/components/stress-shredder/stress-shredder.js:84-107](file://miniprogram/components/stress-shredder/stress-shredder.js#L84-L107)
- [components/StressShredder.tsx:153-233](file://components/StressShredder.tsx#L153-L233)

## 结论
本项目通过统一的 getHealingWisdom 接口在 Web 与小程序两端实现了 AI 智能建议的无缝集成。Web 端利用 Gemini API 提供上下文感知与风格约束的建议，小程序端则以本地语录库保障离线可用性。整体架构清晰、组件职责明确，结合丰富的交互与动画反馈，为用户提供沉浸式的情绪释放体验。后续可在业务层扩展重试与退避策略、优化粒子性能与音频资源管理，进一步提升稳定性与性能表现。

## 附录

### 如何使用 getHealingWisdom 方法（代码示例路径）
- Web 端调用示例路径
  - 调用位置：[components/StressShredder.tsx:295](file://components/StressShredder.tsx#L295)
  - AI 服务定义：[services/geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- 小程序端调用示例路径
  - 调用位置：[miniprogram/components/stress-shredder/stress-shredder.js:367](file://miniprogram/components/stress-shredder/stress-shredder.js#L367)
  - AI 服务定义：[miniprogram/services/geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

### 多平台实现差异与兼容性处理
- Web 端
  - 依赖：@google/genai SDK、Web Audio API、Canvas 2D。
  - 兼容性：现代浏览器；移动端触摸事件与音频自动播放策略需注意。
- 小程序端
  - 依赖：微信小程序 Canvas API、系统信息 API、震动 API。
  - 兼容性：不同机型像素比与性能差异较大，需在初始化与动画循环中做好适配。

章节来源
- [package.json:11-21](file://package.json#L11-L21)
- [miniprogram/components/stress-shredder/stress-shredder.js:84-107](file://miniprogram/components/stress-shredder/stress-shredder.js#L84-L107)