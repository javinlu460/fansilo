# API 参考

<cite>
**本文引用的文件**
- [types.ts](file://types.ts)
- [geminiService.ts](file://services/geminiService.ts)
- [geminiService.js](file://miniprogram/services/geminiService.js)
- [StressShredder.tsx](file://components/StressShredder.tsx)
- [stress-shredder.js](file://miniprogram/components/stress-shredder/stress-shredder.js)
- [App.tsx](file://App.tsx)
- [index.tsx](file://index.tsx)
- [vite.config.ts](file://vite.config.ts)
- [package.json](file://package.json)
- [README.md](file://README.md)
- [app.js](file://miniprogram/app.js)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件与接口分析](#详细组件与接口分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本项目提供“烦恼粉碎机”交互体验，支持三种情绪模式（焦虑、愤怒、低落），通过物理粒子系统与声音合成模拟“粉碎”过程，并在销毁后生成 AI 治愈语录。应用同时提供 Web（React/Vite）与微信小程序双端实现，共享同一套类型定义与 AI 服务。

## 项目结构
- 类型与通用数据模型位于根目录类型文件，供 Web 与小程序共同使用。
- Web 端入口与组件位于 components 与 miniprogram 对应目录；服务层封装在 services 与 miniprogram/services。
- Vite 配置负责环境变量注入与构建优化；小程序端通过原生组件与 Canvas 实现动画。

```mermaid
graph TB
subgraph "Web 应用"
IDX["index.tsx"]
APP["App.tsx"]
COMP["StressShredder.tsx"]
TYPES["types.ts"]
SVC_TS["services/geminiService.ts"]
end
subgraph "小程序应用"
MINI_APP["miniprogram/app.js"]
MINI_COMP["miniprogram/components/stress-shredder/stress-shredder.js"]
MINI_SVC["miniprogram/services/geminiService.js"]
end
IDX --> APP --> COMP
COMP --> SVC_TS
COMP --> TYPES
MINI_APP --> MINI_COMP
MINI_COMP --> MINI_SVC
MINI_COMP --> TYPES
```

图表来源
- [index.tsx:1-15](file://index.tsx#L1-L15)
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [types.ts:1-26](file://types.ts#L1-L26)
- [app.js:1-13](file://miniprogram/app.js#L1-L13)
- [stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)
- [geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)

章节来源
- [index.tsx:1-15](file://index.tsx#L1-L15)
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [types.ts:1-26](file://types.ts#L1-L26)
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [app.js:1-13](file://miniprogram/app.js#L1-L13)
- [stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)
- [geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)

## 核心组件
- Web 组件：StressShredder（React），负责输入、交互、粒子动画、声音合成与历史记录展示。
- 小程序组件：stress-shredder（原生组件），负责输入、交互、Canvas 动画与历史记录展示。
- 服务层：geminiService（Web 与小程序分别实现），负责根据情绪类型返回 AI 治愈语录或本地语录库。

章节来源
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)
- [stress-shredder.js:32-542](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L542)
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

## 架构总览
Web 与小程序共享类型定义与服务接口，UI 层分别采用 React 与小程序原生组件实现。Web 端通过 Web Audio API 生成音效，小程序端通过 Canvas 与定时器实现动画。

```mermaid
sequenceDiagram
participant U as "用户"
participant UI as "UI 组件<br/>StressShredder.tsx 或 stress-shredder.js"
participant SVC as "AI 服务<br/>geminiService.ts 或 geminiService.js"
participant CAN as "Canvas/动画"
U->>UI : 输入烦恼并选择情绪
UI->>UI : 初始化状态/绘制画布
U->>UI : 触发交互长按/点击/轻触
UI->>CAN : 更新粒子状态/绘制
UI->>SVC : 请求治愈语录
SVC-->>UI : 返回语录
UI->>UI : 更新历史记录
UI->>U : 展示结果与动画
```

图表来源
- [StressShredder.tsx:257-301](file://components/StressShredder.tsx#L257-L301)
- [stress-shredder.js:302-397](file://miniprogram/components/stress-shredder/stress-shredder.js#L302-L397)
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

## 详细组件与接口分析

### 类型与枚举
- 枚举：AppMode
  - 取值：HOME、STRESS_SHREDDER
  - 用途：应用模式标识（当前项目仅使用 STRESS_SHREDDER）
- 字符串字面量：EmotionType
  - 取值：'anxiety' | 'anger' | 'sadness'
  - 用途：情绪类型约束
- 接口：StressItem
  - 字段：id、text、emotion、wisdom?、timestamp
  - 用途：历史记录项
- 接口：Particle
  - 字段：x、y、vx、vy、color、size、life、isStatic、effectLife?
  - 用途：粒子状态（含碰撞闪效生命周期）

章节来源
- [types.ts:1-26](file://types.ts#L1-L26)

### Web 组件 API：StressShredder（React）
- 组件导出：默认导出组件
- 状态与属性
  - 输入框文本：input
  - 选中情绪：selectedEmotion（EmotionType）
  - 准备状态：isReady
  - 加载中（AI）：isLoadingAi
  - 震动状态：shake
  - 历史记录：history（StressItem[]）
  - 生命值/裂纹：hp、cracks
  - 充能状态：isCharging、chargeProgress
  - Canvas 引用：canvasRef、containerRef
  - 粒子数组：particlesRef
  - 动画帧：animationRef
  - 历史滚动锚点：historyEndRef
  - 充能计时器/振荡器：chargeStartTimeRef、chargeOscillatorRef、chargeFrameRef
- 主要方法与事件
  - handleSubmit：提交输入，进入准备态，设置初始 HP
  - triggerDestruction：执行销毁流程，生成语录并更新历史
  - handleMouseDown/handleMouseUp：交互处理（焦虑充能、愤怒连击、低落飘落）
  - animate：Canvas 动画循环，更新粒子位置、碰撞与绘制
  - createExplosion：根据情绪生成爆炸粒子
  - playSound：Web Audio API 生成音效（hit/explode/charging）
- 数据流
  - 输入 -> 提交 -> 准备态 -> 交互 -> 销毁 -> 调用 AI 服务 -> 更新历史 -> 绘制粒子/音效

```mermaid
flowchart TD
S["开始"] --> I["输入烦恼文本"]
I --> SUB["提交按钮"]
SUB --> R["进入准备态<br/>设置初始 HP"]
R --> E{"选择情绪"}
E --> |焦虑| CH["长按充能<br/>2 秒自动爆炸"]
E --> |愤怒| HK["连击减血<br/>HP 归零爆炸"]
E --> |低落| FL["轻触飘落<br/>2.5 秒后爆炸"]
CH --> D["销毁流程"]
HK --> D
FL --> D
D --> AI["请求 AI 治愈语录"]
AI --> UPD["更新历史记录"]
UPD --> ANI["Canvas 粒子动画/音效"]
ANI --> END["结束"]
```

图表来源
- [StressShredder.tsx:257-301](file://components/StressShredder.tsx#L257-L301)
- [StressShredder.tsx:305-382](file://components/StressShredder.tsx#L305-L382)
- [StressShredder.tsx:153-233](file://components/StressShredder.tsx#L153-L233)
- [StressShredder.tsx:235-255](file://components/StressShredder.tsx#L235-L255)

章节来源
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)

### 小程序组件 API：stress-shredder（原生）
- 组件导出：Component({ properties, data, lifetimes, methods })
- 数据字段
  - input、selectedEmotion、isReady、isLoadingAi、shake、history[]
  - hp、cracks[]、isCharging、chargeProgress、particles[]
  - boxStyle、bgClass、pressed、showRipple、rippleStyle、showFlash
  - canSubmit、isFloating、emotionList[]、currentInstruction
  - canvasContext、canvasWidth、canvasHeight、animationId、chargeStartTime、chargeTimer
- 生命周期
  - attached：初始化 Canvas 并启动动画
  - detached：清理动画与计时器
- 主要方法
  - initCanvas：创建 Canvas 上下文并测量尺寸
  - startAnimation/updateParticles：动画循环与粒子更新
  - createExplosion：根据情绪生成粒子与闪光
  - selectEmotion/onInputChange：选择情绪与输入变更
  - handleSubmit：进入准备态并设置初始 HP
  - triggerFloatingDestruction/triggerDestruction：销毁流程（含定位与震动）
  - handleTouchStart/handleTouchEnd：交互处理（焦虑充能、愤怒连击、低落飘落）
  - startCharging：充能进度与震动反馈
- 数据流
  - 输入 -> 提交 -> 准备态 -> 交互 -> 销毁 -> 生成语录 -> 更新历史 -> Canvas 动画

```mermaid
sequenceDiagram
participant U as "用户"
participant C as "stress-shredder.js"
participant CAN as "Canvas"
participant SVC as "geminiService.js"
U->>C : 选择情绪/输入文本
C->>C : handleSubmit 设置 isReady
U->>C : 触摸交互长按/点击/轻触
C->>CAN : updateParticles/draw
C->>SVC : getHealingWisdom
SVC-->>C : 返回语录
C->>C : setData 更新历史
C->>CAN : createExplosion/vibrate
```

图表来源
- [stress-shredder.js:302-397](file://miniprogram/components/stress-shredder/stress-shredder.js#L302-L397)
- [stress-shredder.js:109-206](file://miniprogram/components/stress-shredder/stress-shredder.js#L109-L206)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

章节来源
- [stress-shredder.js:32-542](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L542)

### 服务 API：AI 治愈语录
- Web 服务（TypeScript）
  - 方法：getHealingWisdom(stressText: string, emotion: EmotionType): Promise<string>
  - 行为：若未配置 API Key，则返回提示文案；否则调用 Gemini 生成内容，返回文本或降级文案
  - 配置：通过环境变量注入 API Key（Vite define 注入）
- 小程序服务（JavaScript）
  - 方法：getHealingWisdom(stressText, emotion): string
  - 行为：从本地语录库按情绪类型随机返回一条语录；若无语录则返回默认文案
  - 语录库：每种情绪包含固定条目，覆盖焦虑、愤怒、低落三类

```mermaid
flowchart TD
A["调用 getHealingWisdom"] --> K{"是否配置 API Key"}
K --> |否| D["返回提示文案"]
K --> |是| G["调用 Gemini 生成内容"]
G --> OK{"响应成功?"}
OK --> |是| T["返回生成文本"]
OK --> |否| F["返回降级文案"]
```

图表来源
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

章节来源
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)

### 配置选项与环境变量
- 环境变量
  - GEMINI_API_KEY：用于 Web 端 Gemini API 调用
  - Vite 注入：通过 define 将 process.env.API_KEY 与 process.env.GEMINI_API_KEY 注入到客户端
- 构建与运行
  - 脚本：dev/build/preview
  - 依赖：react、react-dom、@google/genai
  - 端口：3000（host: 0.0.0.0）

章节来源
- [README.md:16-20](file://README.md#L16-L20)
- [vite.config.ts:13-16](file://vite.config.ts#L13-L16)
- [package.json:6-22](file://package.json#L6-L22)

### 事件回调与交互签名
- Web（React）
  - 鼠标/触摸事件：handleMouseDown、handleMouseUp
  - 参数：支持 MouseEvent 与 TouchEvent 的联合类型，内部区分 clientX/Y 与 touches
  - 触发条件：根据情绪类型与交互状态（isReady、isCharging、selectedEmotion）
- 小程序（原生）
  - 触摸事件：handleTouchStart、handleTouchEnd
  - 参数：e（包含 touches[0]）、内部通过 SelectorQuery 获取元素矩形
  - 触发条件：同上，结合 Canvas 容器与文本框相对位置

章节来源
- [StressShredder.tsx:305-382](file://components/StressShredder.tsx#L305-L382)
- [stress-shredder.js:399-496](file://miniprogram/components/stress-shredder/stress-shredder.js#L399-L496)

### 错误码与异常处理
- Web 端
  - API Key 未配置：返回提示文案，避免抛错
  - Gemini 调用异常：捕获错误并返回降级文案
- 小程序端
  - 本地语录库为空：返回默认文案
- 建议
  - 前端统一错误上报与降级策略
  - 小程序端补充网络错误与空数据兜底

章节来源
- [geminiService.ts:8-10](file://services/geminiService.ts#L8-L10)
- [geminiService.ts:37-40](file://services/geminiService.ts#L37-L40)
- [geminiService.js:123-125](file://miniprogram/services/geminiService.js#L123-L125)

### API 版本兼容性与迁移指南
- 类型与服务接口保持稳定，建议在新增功能时遵循现有命名与数据结构
- Web 与小程序端接口差异主要体现在 UI 与渲染层（React vs 原生组件），服务层可复用
- 迁移建议
  - 统一服务层调用方式（Promise/同步），保证两端行为一致
  - 将 Canvas/音效逻辑抽象为可复用模块，减少重复实现

## 依赖关系分析
- Web 端
  - index.tsx -> App.tsx -> StressShredder.tsx -> services/geminiService.ts
  - StressShredder.tsx 依赖 types.ts 中的类型定义
- 小程序端
  - miniprogram/app.js -> miniprogram/components/stress-shredder/stress-shredder.js
  - stress-shredder.js 依赖 miniprogram/services/geminiService.js 与 types.ts（共享）

```mermaid
graph LR
IDX["index.tsx"] --> APP["App.tsx"]
APP --> COMP["StressShredder.tsx"]
COMP --> SVC_TS["services/geminiService.ts"]
COMP --> TYPES["types.ts"]
MINI_APP["miniprogram/app.js"] --> MINI_COMP["stress-shredder.js"]
MINI_COMP --> MINI_SVC["miniprogram/services/geminiService.js"]
MINI_COMP --> TYPES
```

图表来源
- [index.tsx:1-15](file://index.tsx#L1-L15)
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [types.ts:1-26](file://types.ts#L1-L26)
- [app.js:1-13](file://miniprogram/app.js#L1-L13)
- [stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)
- [geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)

章节来源
- [index.tsx:1-15](file://index.tsx#L1-L15)
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [types.ts:1-26](file://types.ts#L1-L26)
- [app.js:1-13](file://miniprogram/app.js#L1-L13)
- [stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)
- [geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)

## 性能考量
- Web 端
  - Canvas 动画使用 requestAnimationFrame 控制帧率，避免过度重绘
  - 粒子数量上限控制（裁剪尾部），防止内存增长
  - 音效使用 Web Audio API，及时停止不再使用的振荡器
- 小程序端
  - 使用 setTimeout 模拟动画循环，约 60fps
  - Canvas 每帧 draw(false) 更新，减少阻塞
  - 粒子生命周期与透明度渐隐，提升视觉流畅度

章节来源
- [StressShredder.tsx:223-228](file://components/StressShredder.tsx#L223-L228)
- [StressShredder.tsx:108-106](file://components/StressShredder.tsx#L108-L106)
- [stress-shredder.js:109-119](file://miniprogram/components/stress-shredder/stress-shredder.js#L109-L119)
- [stress-shredder.js:202-206](file://miniprogram/components/stress-shredder/stress-shredder.js#L202-L206)
- [stress-shredder.js:164-168](file://miniprogram/components/stress-shredder/stress-shredder.js#L164-L168)

## 故障排查指南
- 无法加载 AI 语录
  - 检查环境变量是否正确注入（Vite define）
  - 若未配置 API Key，将返回提示文案
- 小程序端语录为空
  - 检查情绪类型是否匹配本地语录库键名
- Canvas 不显示或卡顿
  - 确认初始化尺寸与上下文创建顺序
  - 检查动画循环是否被清理（组件销毁时）
- 音效不播放
  - Web 端需在用户手势事件中创建 AudioContext

章节来源
- [vite.config.ts:13-16](file://vite.config.ts#L13-L16)
- [geminiService.ts:8-10](file://services/geminiService.ts#L8-L10)
- [geminiService.js:123-125](file://miniprogram/services/geminiService.js#L123-L125)
- [stress-shredder.js:84-107](file://miniprogram/components/stress-shredder/stress-shredder.js#L84-L107)
- [StressShredder.tsx:41-44](file://components/StressShredder.tsx#L41-L44)

## 结论
本项目通过统一的类型与服务层，实现了 Web 与小程序两端一致的交互体验。API 设计简洁明确，错误处理与性能优化兼顾，适合进一步扩展情绪类型、动画效果与多端一致性。

## 附录

### API 一览表（概览）
- Web
  - 组件：StressShredder（React）
  - 服务：getHealingWisdom（Promise<string>）
- 小程序
  - 组件：stress-shredder（原生组件）
  - 服务：getHealingWisdom（string）

章节来源
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [stress-shredder.js:32-542](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L542)
- [geminiService.js:120-135](file://miniprogram/services/geminiService.js#L120-L135)