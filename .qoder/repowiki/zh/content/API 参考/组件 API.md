# 组件 API

<cite>
**本文档引用的文件**
- [StressShredder.tsx](file://components/StressShredder.tsx)
- [stress-shredder.js](file://miniprogram/components/stress-shredder/stress-shredder.js)
- [stress-shredder.json](file://miniprogram/components/stress-shredder/stress-shredder.json)
- [stress-shredder.wxml](file://miniprogram/components/stress-shredder/stress-shredder.wxml)
- [stress-shredder.wxss](file://miniprogram/components/stress-shredder/stress-shredder.wxss)
- [types.ts](file://types.ts)
- [geminiService.ts](file://services/geminiService.ts)
- [index.js](file://miniprogram/pages/index/index.js)
- [index.json](file://miniprogram/pages/index/index.json)
- [index.wxml](file://miniprogram/pages/index/index.wxml)
- [App.tsx](file://App.tsx)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)

## 简介

StressShredder 是一个创新的数字心理调节工具，通过可视化的方式帮助用户处理负面情绪。该组件提供了三种不同的情绪处理模式：焦虑模式（长按充能）、愤怒模式（点击粉碎）和低落模式（轻触飘落），每种模式都有独特的物理效果和交互体验。

该组件采用双端架构设计，同时支持 React Web 应用和微信小程序平台，实现了跨平台的一致用户体验。通过粒子系统模拟现实世界的物理现象，结合 AI 智能建议，为用户提供沉浸式的情绪释放体验。

## 项目结构

项目采用模块化组织方式，主要包含以下关键目录：

```mermaid
graph TB
subgraph "Web 应用 (React)"
A[components/] --> A1[StressShredder.tsx]
B[types.ts] --> B1[数据类型定义]
C[services/] --> C1[geminiService.ts]
end
subgraph "小程序应用"
D[miniprogram/] --> D1[components/stress-shredder/]
D1 --> D2[stress-shredder.js]
D1 --> D3[stress-shredder.json]
D1 --> D4[stress-shredder.wxml]
D1 --> D5[stress-shredder.wxss]
E[pages/index/] --> E1[index.js]
E --> E2[index.json]
E --> E3[index.wxml]
end
F[共享服务] --> G[geminiService.ts]
H[入口文件] --> I[App.tsx]
J[页面配置] --> K[index.json]
```

**图表来源**
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [index.json:1-7](file://miniprogram/pages/index/index.json#L1-L7)

**章节来源**
- [App.tsx:1-30](file://App.tsx#L1-L30)
- [index.json:1-7](file://miniprogram/pages/index/index.json#L1-L7)

## 核心组件

### 组件概述

StressShredder 组件是一个高度交互的复合组件，集成了多种功能模块：

- **情绪管理系统**：支持三种不同的情绪模式
- **物理引擎**：基于 Canvas 的粒子系统
- **AI 智能助手**：集成 Gemini AI 提供个性化建议
- **视觉特效系统**：丰富的动画和过渡效果
- **状态管理**：完整的生命周期和状态控制

### 数据模型

组件使用以下核心数据结构：

```mermaid
classDiagram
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
class EmotionType {
<<enumeration>>
+anxiety
+anger
+sadness
}
class ComponentState {
+string input
+EmotionType selectedEmotion
+boolean isReady
+boolean isLoadingAi
+boolean shake
+StressItem[] history
+number hp
+Crack[] cracks
+boolean isCharging
+number chargeProgress
+Particle[] particles
}
StressItem --> EmotionType
ComponentState --> StressItem
ComponentState --> Particle
```

**图表来源**
- [types.ts:8-26](file://types.ts#L8-L26)

**章节来源**
- [types.ts:1-26](file://types.ts#L1-L26)

## 架构概览

### 整体架构设计

```mermaid
graph TB
subgraph "用户界面层"
UI1[React Web UI]
UI2[小程序 WXML UI]
end
subgraph "业务逻辑层"
BL1[状态管理]
BL2[事件处理器]
BL3[物理引擎]
end
subgraph "服务层"
S1[AI 智能服务]
S2[音频合成]
S3[Canvas 渲染]
end
subgraph "数据层"
D1[本地状态]
D2[历史记录]
D3[配置信息]
end
UI1 --> BL1
UI2 --> BL1
BL1 --> BL2
BL2 --> BL3
BL3 --> S3
BL1 --> S1
BL1 --> S2
BL1 --> D1
BL1 --> D2
BL1 --> D3
```

**图表来源**
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)
- [stress-shredder.js:32-542](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L542)

### 组件生命周期

```mermaid
sequenceDiagram
participant U as 用户
participant C as 组件实例
participant P as 物理引擎
participant AI as AI 服务
U->>C : 初始化组件
C->>C : 设置默认状态
C->>P : 初始化 Canvas
C->>C : 渲染基础界面
U->>C : 选择情绪
C->>C : 更新选中情绪
C->>C : 显示输入表单
U->>C : 输入烦恼内容
C->>C : 验证输入内容
C->>C : 启用提交按钮
U->>C : 提交内容
C->>C : 切换到就绪状态
C->>P : 开始动画循环
U->>C : 与组件交互
C->>P : 处理物理效果
C->>AI : 请求智能建议
AI-->>C : 返回建议内容
C->>C : 更新历史记录
U->>C : 销毁组件
C->>P : 清理动画资源
C->>C : 释放内存资源
```

**图表来源**
- [StressShredder.tsx:134-233](file://components/StressShredder.tsx#L134-L233)
- [stress-shredder.js:67-82](file://miniprogram/components/stress-shredder/stress-shredder.js#L67-L82)

## 详细组件分析

### React 版本 API

#### Props 接口

| 属性名 | 类型 | 必填 | 默认值 | 描述 |
|--------|------|------|--------|------|
| children | ReactNode | 否 | null | 子组件内容 |
| className | string | 否 | "" | 自定义 CSS 类名 |
| style | React.CSSProperties | 否 | {} | 自定义内联样式 |

#### 状态属性

组件内部维护以下状态：

| 状态名 | 类型 | 描述 | 初始值 |
|--------|------|------|--------|
| input | string | 用户输入的烦恼内容 | "" |
| selectedEmotion | EmotionType | 当前选中的情绪类型 | "anger" |
| isReady | boolean | 是否已准备好进行交互 | false |
| isLoadingAi | boolean | AI 智能建议加载状态 | false |
| shake | boolean | 震动效果状态 | false |
| history | StressItem[] | 历史记录数组 | [] |
| hp | number | 愤怒模式生命值 | 100 |
| cracks | Crack[] | 裂纹效果数组 | [] |
| isCharging | boolean | 充能状态 | false |
| chargeProgress | number | 充能进度百分比 | 0 |
| particles | Particle[] | 粒子系统数组 | [] |

#### 事件回调

| 事件名 | 参数类型 | 描述 |
|--------|----------|------|
| onEmotionChange | (emotion: EmotionType) => void | 情绪变化回调 |
| onStressSubmit | (text: string, emotion: EmotionType) => void | 烦恼提交回调 |
| onDestructionComplete | (item: StressItem) => void | 破碎完成回调 |
| onHistoryUpdate | (history: StressItem[]) => void | 历史更新回调 |

#### 方法调用

| 方法名 | 参数 | 返回值 | 描述 |
|--------|------|--------|------|
| setInput | (text: string) => void | void | 设置输入内容 |
| setSelectedEmotion | (emotion: EmotionType) => void | void | 设置选中情绪 |
| handleSubmit | () => Promise<void> | void | 提交烦恼内容 |
| triggerDestruction | () => Promise<void> | void | 触发销毁效果 |
| createExplosion | (x: number, y: number) => void | void | 创建爆炸效果 |
| handleMouseDown | (e: MouseEvent \| TouchEvent) => void | void | 鼠标按下处理 |
| handleMouseUp | () => void | void | 鼠标抬起处理 |

#### 生命周期方法

```mermaid
flowchart TD
A[组件挂载] --> B[初始化 Canvas]
B --> C[设置事件监听器]
C --> D[启动动画循环]
D --> E[等待用户交互]
E --> F{用户操作}
F --> |选择情绪| G[更新情绪配置]
F --> |输入内容| H[验证并启用提交]
F --> |提交内容| I[切换就绪状态]
F --> |销毁组件| J[清理资源]
I --> K[开始物理模拟]
K --> L[处理用户交互]
L --> M[更新粒子系统]
M --> N[检查销毁条件]
N --> O{是否满足销毁}
O --> |是| P[触发销毁流程]
O --> |否| L
P --> Q[请求 AI 建议]
Q --> R[更新历史记录]
R --> S[播放音效]
S --> T[显示结果]
T --> L
J --> U[停止动画]
U --> V[移除事件监听]
V --> W[释放内存]
W --> X[组件卸载]
```

**图表来源**
- [StressShredder.tsx:134-233](file://components/StressShredder.tsx#L134-L233)
- [StressShredder.tsx:257-301](file://components/StressShredder.tsx#L257-L301)

**章节来源**
- [StressShredder.tsx:108-569](file://components/StressShredder.tsx#L108-L569)

### 小程序版本 API

#### 组件属性

小程序版本的组件属性定义如下：

| 属性名 | 类型 | 必填 | 默认值 | 描述 |
|--------|------|------|--------|------|
| properties | Object | 否 | {} | 组件属性对象 |
| data | Object | 否 | {} | 组件初始数据 |
| methods | Object | 否 | {} | 组件方法集合 |
| lifetimes | Object | 否 | {} | 组件生命周期钩子 |

#### 组件数据结构

小程序版本使用以下数据结构：

| 数据项 | 类型 | 描述 |
|--------|------|------|
| input | string | 用户输入内容 |
| selectedEmotion | string | 选中情绪类型 |
| isReady | boolean | 就绪状态 |
| isLoadingAi | boolean | AI 加载状态 |
| shake | boolean | 震动状态 |
| history | Array | 历史记录数组 |
| hp | number | 生命值 |
| cracks | Array | 裂纹效果数组 |
| isCharging | boolean | 充能状态 |
| chargeProgress | number | 充能进度 |
| particles | Array | 粒子数组 |
| canvasContext | Object | Canvas 上下文 |
| canvasWidth | number | Canvas 宽度 |
| canvasHeight | number | Canvas 高度 |
| animationId | number | 动画定时器 ID |

#### 组件方法

小程序版本提供以下核心方法：

| 方法名 | 参数 | 返回值 | 描述 |
|--------|------|--------|------|
| initCanvas | () => void | void | 初始化 Canvas |
| startAnimation | () => void | void | 启动动画循环 |
| updateParticles | () => void | void | 更新粒子状态 |
| createExplosion | (x: number, y: number) => void | void | 创建爆炸效果 |
| selectEmotion | (e: Object) => void | void | 选择情绪 |
| onInputChange | (e: Object) => void | void | 输入框变更 |
| handleSubmit | () => void | void | 提交内容 |
| triggerDestruction | () => void | void | 触发销毁 |
| handleTouchStart | (e: Object) => void | void | 触摸开始 |
| handleTouchEnd | () => void | void | 触摸结束 |
| startCharging | () => void | void | 开始充能 |

#### 组件生命周期

小程序版本的生命周期包括：

```mermaid
stateDiagram-v2
[*] --> 附加阶段
附加阶段 --> 初始化状态 : attached()
初始化状态 --> 运行状态 : 组件可用
运行状态 --> 销毁阶段 : detached()
销毁阶段 --> [*]
note right of 附加阶段
初始化 Canvas
设置指令文本
end note
note right of 运行状态
启动动画循环
处理用户交互
更新粒子系统
end note
note right of 销毁阶段
清理动画定时器
释放资源
end note
```

**图表来源**
- [stress-shredder.js:67-82](file://miniprogram/components/stress-shredder/stress-shredder.js#L67-L82)

**章节来源**
- [stress-shredder.js:32-542](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L542)

### 情绪系统 API

#### 情绪配置

组件支持三种情绪模式，每种模式都有独特的配置：

| 情绪类型 | 颜色配置 | 图标 | 背景类 | 重力系数 | 指令文本 |
|----------|----------|------|--------|----------|----------|
| anxiety | ['#60A5FA', '#3B82F6', '#2563EB', '#93C5FD'] | 😰 | bg-blue | 0.25 | 长按 · 积攒压力直至释放 |
| anger | ['#EF4444', '#DC2626', '#B91C1C', '#FCA5A5'] | 😡 | bg-red | 0.35 | 连击 · 疯狂点击直到粉碎 |
| sadness | ['#9CA3AF', '#6B7280', '#4B5563', '#D1D5DB'] | 😔 | bg-gray | 0.08 | 轻触 · 让烦恼随风飘落 |

#### 情绪切换机制

```mermaid
flowchart LR
A[用户选择情绪] --> B{验证情绪类型}
B --> |anxiety| C[设置焦虑模式]
B --> |anger| D[设置愤怒模式]
B --> |sadness| E[设置低落模式]
C --> F[更新颜色配置]
C --> G[设置指令文本]
C --> H[调整重力系数]
D --> F
D --> G
D --> I[设置生命值: 10]
E --> F
E --> G
E --> J[设置指令文本]
F --> K[重新渲染界面]
G --> K
H --> K
I --> K
J --> K
```

**图表来源**
- [StressShredder.tsx:6-38](file://components/StressShredder.tsx#L6-L38)
- [stress-shredder.js:5-30](file://miniprogram/components/stress-shredder/stress-shredder.js#L5-L30)

**章节来源**
- [StressShredder.tsx:6-38](file://components/StressShredder.tsx#L6-L38)
- [stress-shredder.js:5-30](file://miniprogram/components/stress-shredder/stress-shredder.js#L5-L30)

### 物理引擎 API

#### 粒子系统

物理引擎使用 Canvas 实现粒子系统，支持以下特性：

| 特性 | 参数 | 说明 |
|------|------|------|
| 重力影响 | gravity | 动态重力系数，根据情绪类型调整 |
| 碰撞检测 | 边界检测 | 支持地面和墙面碰撞 |
| 粒子生命周期 | life | 控制粒子消失时间 |
| 效果生命周期 | effectLife | 控制碰撞闪效果持续时间 |
| 空气阻力 | 0.99 | 摩擦系数，影响粒子运动 |

#### 爆炸效果 API

```mermaid
sequenceDiagram
participant U as 用户
participant C as 组件
participant P as 粒子系统
participant A as 音频系统
U->>C : 触发销毁
C->>A : 播放爆炸音效
C->>C : 获取元素位置
C->>P : 创建爆炸粒子
P->>P : 初始化粒子属性
P->>P : 设置初始速度和方向
P->>P : 添加到粒子数组
loop 动画循环
P->>P : 更新粒子位置
P->>P : 应用重力影响
P->>P : 检测碰撞
P->>P : 更新视觉效果
end
P->>P : 清理过期粒子
P->>C : 返回更新后的粒子数组
```

**图表来源**
- [StressShredder.tsx:235-255](file://components/StressShredder.tsx#L235-L255)
- [stress-shredder.js:208-283](file://miniprogram/components/stress-shredder/stress-shredder.js#L208-L283)

**章节来源**
- [StressShredder.tsx:235-255](file://components/StressShredder.tsx#L235-L255)
- [stress-shredder.js:208-283](file://miniprogram/components/stress-shredder/stress-shredder.js#L208-L283)

### AI 智能服务 API

#### 智能建议接口

组件集成了 Gemini AI 服务，提供个性化的心理建议：

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| stressText | string | 是 | 用户输入的烦恼内容 |
| emotion | EmotionType | 是 | 用户当前的情绪状态 |

#### AI 响应格式

AI 服务返回标准化的建议文本，格式要求：
- 长度：50 字以内
- 风格：温暖或通透
- 内容：针对特定情绪特点的安抚

#### 错误处理机制

```mermaid
flowchart TD
A[请求 AI 服务] --> B{API Key 是否存在}
B --> |不存在| C[返回默认消息]
B --> |存在| D[调用 Gemini API]
D --> E{请求成功?}
E --> |是| F[解析响应文本]
E --> |否| G[捕获错误日志]
F --> H{响应有效?}
H --> |是| I[返回 AI 建议]
H --> |否| J[返回默认消息]
G --> K[返回降级消息]
C --> L[组件渲染]
I --> L
J --> L
K --> L
```

**图表来源**
- [geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)

**章节来源**
- [geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)

## 依赖关系分析

### 组件间依赖

```mermaid
graph TB
subgraph "React 版本"
RS[StressShredder.tsx] --> RT[types.ts]
RS --> RG[geminiService.ts]
RS --> RC[Canvas 渲染]
end
subgraph "小程序版本"
MS[stress-shredder.js] --> MT[types.ts]
MS --> MG[geminiService.js]
MS --> MC[Canvas 渲染]
end
subgraph "共享资源"
ST[styles.css] --> RS
ST --> MS
SC[common.js] --> RS
SC --> MS
end
subgraph "外部依赖"
EX1[React 18+]
EX2[Canvas API]
EX3[Web Audio API]
EX4[Gemini AI SDK]
end
RS --> EX1
RS --> EX2
RS --> EX3
RS --> EX4
MS --> EX2
MS --> EX4
```

**图表来源**
- [StressShredder.tsx:1-4](file://components/StressShredder.tsx#L1-L4)
- [stress-shredder.js:1-2](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L2)

### 数据流分析

```mermaid
flowchart LR
subgraph "用户输入层"
UI[用户输入] --> UC[输入验证]
UC --> US[状态更新]
end
subgraph "业务逻辑层"
US --> BC[业务处理]
BC --> BH[历史记录]
BC --> BS[状态同步]
end
subgraph "渲染层"
BH --> HR[历史渲染]
BS --> SR[状态渲染]
BC --> PR[物理渲染]
end
subgraph "外部服务"
AI[AI 服务] --> BH
AS[音频服务] --> PR
CS[Canvas 服务] --> PR
end
UI --> UC
US --> BC
BH --> HR
BS --> SR
PR --> CS
PR --> AS
BH --> AI
```

**图表来源**
- [StressShredder.tsx:257-301](file://components/StressShredder.tsx#L257-L301)
- [stress-shredder.js:339-397](file://miniprogram/components/stress-shredder/stress-shredder.js#L339-L397)

**章节来源**
- [StressShredder.tsx:257-301](file://components/StressShredder.tsx#L257-L301)
- [stress-shredder.js:339-397](file://miniprogram/components/stress-shredder/stress-shredder.js#L339-L397)

## 性能考虑

### 渲染优化

组件采用了多项性能优化策略：

1. **Canvas 优化**
   - 使用 requestAnimationFrame 控制动画帧率
   - 限制粒子数量上限，避免过度渲染
   - 批量更新粒子状态，减少 DOM 操作

2. **内存管理**
   - 及时清理动画定时器
   - 合理释放 Canvas 资源
   - 使用对象池模式管理粒子对象

3. **事件处理优化**
   - 防抖处理高频事件
   - 及时移除事件监听器
   - 避免内存泄漏

### 跨平台兼容性

```mermaid
flowchart TD
A[性能监控] --> B{平台检测}
B --> |Web| C[React 优化]
B --> |小程序| D[原生优化]
C --> E[Canvas 性能]
C --> F[内存管理]
C --> G[事件处理]
D --> H[原生 Canvas]
D --> I[定时器优化]
D --> J[内存回收]
E --> K[帧率控制]
F --> L[垃圾回收]
G --> M[事件委托]
H --> K
I --> L
J --> M
```

**图表来源**
- [StressShredder.tsx:153-228](file://components/StressShredder.tsx#L153-L228)
- [stress-shredder.js:109-119](file://miniprogram/components/stress-shredder/stress-shredder.js#L109-L119)

## 故障排除指南

### 常见问题及解决方案

#### Canvas 渲染问题

**问题症状**：Canvas 不显示或渲染异常
**可能原因**：
- Canvas 容器尺寸未正确设置
- Canvas 上下文获取失败
- 动画循环未启动

**解决步骤**：
1. 检查容器元素是否存在且可见
2. 验证 Canvas 尺寸计算逻辑
3. 确认动画循环已正确启动
4. 检查浏览器兼容性

#### AI 服务错误

**问题症状**：无法获取智能建议
**可能原因**：
- API Key 未配置
- 网络连接异常
- Gemini API 服务不可用

**解决步骤**：
1. 验证环境变量配置
2. 检查网络连接状态
3. 查看 API 服务状态
4. 实施降级策略

#### 性能问题

**问题症状**：组件运行缓慢或卡顿
**可能原因**：
- 粒子数量过多
- 动画帧率过高
- 内存泄漏

**解决步骤**：
1. 限制最大粒子数量
2. 调整动画帧率
3. 检查内存使用情况
4. 实施垃圾回收机制

### 调试工具

组件提供了完善的调试支持：

1. **开发者工具**：使用浏览器开发者工具监控 Canvas 性能
2. **日志输出**：详细的错误日志和状态跟踪
3. **性能分析**：内置性能监控和优化建议
4. **错误边界**：优雅的错误处理和恢复机制

**章节来源**
- [geminiService.ts:37-41](file://services/geminiService.ts#L37-L41)
- [stress-shredder.js:74-82](file://miniprogram/components/stress-shredder/stress-shredder.js#L74-L82)

## 结论

StressShredder 组件是一个功能完整、设计精良的跨平台情绪调节工具。通过精心设计的 API 接口、高效的性能优化和完善的错误处理机制，为用户提供了流畅、沉浸式的使用体验。

组件的主要优势包括：

1. **跨平台一致性**：React 和小程序版本保持一致的功能和体验
2. **高度可定制**：灵活的状态管理和事件回调机制
3. **性能优化**：专业的 Canvas 优化和内存管理
4. **智能集成**：AI 智能建议与物理效果完美结合
5. **错误处理**：完善的异常处理和降级策略

未来可以考虑的改进方向：
- 增加更多的视觉效果和主题
- 扩展情绪类型和支持
- 优化移动端触摸体验
- 增强数据分析和统计功能

该组件为情绪管理和心理健康领域提供了一个优秀的技术解决方案，具有很高的实用价值和推广前景。