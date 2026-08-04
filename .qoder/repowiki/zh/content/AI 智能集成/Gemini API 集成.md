# Gemini API 集成

<cite>
**本文档引用的文件**
- [services/geminiService.ts](file://services/geminiService.ts)
- [miniprogram/services/geminiService.js](file://miniprogram/services/geminiService.js)
- [types.ts](file://types.ts)
- [vite.config.ts](file://vite.config.ts)
- [package.json](file://package.json)
- [README.md](file://README.md)
- [components/StressShredder.tsx](file://components/StressShredder.tsx)
- [miniprogram/components/stress-shredder/stress-shredder.js](file://miniprogram/components/stress-shredder/stress-shredder.js)
- [miniprogram/app.js](file://miniprogram/app.js)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介

本项目是一个集成了 Google Gemini AI API 的交互式应用，名为"烦恼粉碎机"。用户可以通过三种不同的情绪模式（焦虑、愤怒、低落）来释放压力，应用会根据用户的情绪状态生成个性化的治愈语录。

该项目采用双端架构设计，同时支持 Web 应用和微信小程序两种平台，展示了跨平台 AI 服务集成的最佳实践。

## 项目结构

项目采用模块化组织方式，主要分为以下几个部分：

```mermaid
graph TB
subgraph "Web 应用层"
WebApp[Web 应用]
ReactUI[React 组件]
Services[服务层]
end
subgraph "小程序层"
MiniProgram[微信小程序]
MiniUI[小程序组件]
MiniServices[小程序服务]
end
subgraph "AI 服务层"
GeminiSDK[Google GenAI SDK]
GeminiAPI[Gemini API]
end
subgraph "配置层"
Config[配置文件]
Env[环境变量]
end
WebApp --> ReactUI
WebApp --> Services
MiniProgram --> MiniUI
MiniProgram --> MiniServices
Services --> GeminiSDK
MiniServices --> GeminiSDK
GeminiSDK --> GeminiAPI
Config --> Env
Env --> Services
```

**图表来源**
- [services/geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [miniprogram/services/geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)
- [vite.config.ts:1-23](file://vite.config.ts#L1-L23)

**章节来源**
- [services/geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [miniprogram/services/geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)
- [vite.config.ts:1-23](file://vite.config.ts#L1-L23)

## 核心组件

### Google GenAI SDK 配置与初始化

项目的核心在于 Google GenAI SDK 的正确配置和初始化。系统通过以下方式实现：

1. **API 密钥管理**：从环境变量中读取 API 密钥
2. **客户端实例化**：创建 GoogleGenAI 实例
3. **服务封装**：提供统一的 AI 服务接口

### getHealingWisdom 函数实现

这是整个应用的核心函数，负责生成个性化治愈语录：

```mermaid
sequenceDiagram
participant User as 用户
participant UI as 用户界面
participant Service as AI 服务
participant Gemini as Gemini API
participant Model as AI 模型
User->>UI : 输入烦恼内容
UI->>Service : 调用 getHealingWisdom(text, emotion)
Service->>Service : 验证 API 密钥
Service->>Gemini : 发送请求
Gemini->>Model : 处理请求
Model->>Gemini : 返回结果
Gemini->>Service : 返回响应
Service->>UI : 返回治愈语录
UI->>User : 显示结果
```

**图表来源**
- [services/geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [components/StressShredder.tsx:295-299](file://components/StressShredder.tsx#L295-L299)

**章节来源**
- [services/geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [components/StressShredder.tsx:295-299](file://components/StressShredder.tsx#L295-L299)

## 架构概览

系统采用分层架构设计，确保了良好的可维护性和扩展性：

```mermaid
graph TD
subgraph "表现层"
A[React 组件<br/>Web 应用]
B[小程序组件<br/>微信小程序]
end
subgraph "业务逻辑层"
C[AI 服务封装<br/>getHealingWisdom]
D[情绪状态管理<br/>EmotionType]
E[数据模型<br/>StressItem]
end
subgraph "数据访问层"
F[Google GenAI SDK]
G[API 密钥管理]
end
subgraph "基础设施"
H[Vite 配置]
I[包管理]
J[环境变量]
end
A --> C
B --> C
C --> F
C --> G
F --> H
G --> J
I --> H
```

**图表来源**
- [components/StressShredder.tsx:1-569](file://components/StressShredder.tsx#L1-L569)
- [miniprogram/components/stress-shredder/stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)
- [services/geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)

## 详细组件分析

### Web 应用集成

#### Google GenAI SDK 初始化流程

Web 应用通过 Vite 构建工具链实现 API 密钥的安全注入：

```mermaid
flowchart TD
Start([应用启动]) --> LoadEnv["加载环境变量<br/>loadEnv(mode, '.', '')"]
LoadEnv --> DefineEnv["定义全局常量<br/>process.env.API_KEY"]
DefineEnv --> CreateClient["创建 GoogleGenAI 实例"]
CreateClient --> Ready[服务就绪]
Ready --> UserAction["用户交互"]
UserAction --> CallAPI["调用 getHealingWisdom"]
CallAPI --> CheckKey{"API 密钥存在？"}
CheckKey --> |否| ReturnDefault["返回默认语录"]
CheckKey --> |是| SendRequest["发送请求到 Gemini API"]
SendRequest --> ProcessResponse["处理响应"]
ProcessResponse --> ReturnWisdom["返回治愈语录"]
```

**图表来源**
- [vite.config.ts:5-16](file://vite.config.ts#L5-L16)
- [services/geminiService.ts:4-5](file://services/geminiService.ts#L4-L5)

#### getHealingWisdom 函数实现细节

该函数实现了完整的错误处理和用户体验优化：

```mermaid
classDiagram
class GeminiService {
+apiKey : string
+ai : GoogleGenAI
+getHealingWisdom(stressText, emotion) Promise~string~
-emotionContext : Object
-generatePrompt() string
}
class EmotionType {
<<enumeration>>
anxiety
anger
sadness
}
class StressItem {
+id : string
+text : string
+emotion : EmotionType
+wisdom : string
+timestamp : number
}
GeminiService --> EmotionType : uses
GeminiService --> StressItem : creates
```

**图表来源**
- [services/geminiService.ts:1-41](file://services/geminiService.ts#L1-L41)
- [types.ts:6-14](file://types.ts#L6-L14)

**章节来源**
- [services/geminiService.ts:7-41](file://services/geminiService.ts#L7-L41)
- [types.ts:6-14](file://types.ts#L6-L14)

### 小程序集成

#### 本地化治愈语录库

小程序端采用了本地化的治愈语录库，提供了更好的离线体验：

```mermaid
graph LR
subgraph "小程序 AI 服务"
A[本地语录库]
B[随机选择算法]
C[情感匹配]
end
subgraph "小程序 UI"
D[情绪选择器]
E[输入框]
F[交互按钮]
end
A --> B
B --> C
C --> D
D --> E
E --> F
```

**图表来源**
- [miniprogram/services/geminiService.js:8-130](file://miniprogram/services/geminiService.js#L8-L130)

#### 小程序组件架构

小程序组件实现了与 Web 应用相同的交互模式，但针对小程序平台进行了优化：

```mermaid
sequenceDiagram
participant Page as 页面
participant Component as 组件
participant Service as 服务
participant Local as 本地语录库
participant Remote as Gemini API
Page->>Component : 加载组件
Component->>Service : 初始化
Service->>Local : 检查本地缓存
Local-->>Service : 返回可用状态
Service-->>Component : 返回服务实例
Component->>Component : 用户交互
Component->>Service : 调用 getHealingWisdom
Service->>Remote : 异步请求
Remote-->>Service : 返回响应
Service-->>Component : 返回结果
Component->>Component : 更新 UI
```

**图表来源**
- [miniprogram/components/stress-shredder/stress-shredder.js:32-82](file://miniprogram/components/stress-shredder/stress-shredder.js#L32-L82)
- [miniprogram/services/geminiService.js:120-130](file://miniprogram/services/geminiService.js#L120-L130)

**章节来源**
- [miniprogram/services/geminiService.js:1-135](file://miniprogram/services/geminiService.js#L1-L135)
- [miniprogram/components/stress-shredder/stress-shredder.js:1-544](file://miniprogram/components/stress-shredder/stress-shredder.js#L1-L544)

### 数据模型设计

系统使用 TypeScript 定义了清晰的数据结构：

```mermaid
erDiagram
EMOTION_TYPE {
string anxiety
string anger
string sadness
}
STRESS_ITEM {
string id PK
string text
enum emotion FK
string wisdom
number timestamp
}
PARTICLE {
number x
number y
number vx
number vy
string color
number size
number life
boolean isStatic
number effectLife
}
EMOTION_TYPE ||--o{ STRESS_ITEM : generates
STRESS_ITEM ||--o{ PARTICLE : creates
```

**图表来源**
- [types.ts:6-26](file://types.ts#L6-L26)

**章节来源**
- [types.ts:1-26](file://types.ts#L1-L26)

## 依赖分析

### 核心依赖关系

```mermaid
graph TB
subgraph "运行时依赖"
A["@google/genai v1.35.0"]
B["react ^19.2.3"]
C["react-dom ^19.2.3"]
end
subgraph "开发时依赖"
D["@types/node ^22.14.0"]
E["@vitejs/plugin-react ^5.0.0"]
F["typescript ~5.8.2"]
G["vite ^6.2.0"]
end
subgraph "应用层"
H[Web 应用]
I[小程序]
end
subgraph "服务层"
J[AI 服务]
K[配置管理]
end
A --> J
B --> H
C --> H
D --> K
E --> K
F --> K
G --> K
H --> J
I --> J
J --> K
```

**图表来源**
- [package.json:11-22](file://package.json#L11-L22)

**章节来源**
- [package.json:1-23](file://package.json#L1-L23)

### 环境变量配置

系统通过多种方式处理环境变量：

1. **Vite 环境变量注入**：在构建时将环境变量注入到代码中
2. **运行时环境变量**：支持在运行时通过环境变量配置
3. **安全存储**：避免在客户端代码中硬编码敏感信息

**章节来源**
- [vite.config.ts:14-15](file://vite.config.ts#L14-L15)
- [README.md](file://README.md#L18)

## 性能考虑

### 优化策略

1. **异步处理**：AI 请求采用异步方式，避免阻塞用户界面
2. **错误降级**：API 密钥缺失时提供本地语录作为降级方案
3. **资源管理**：及时清理定时器和动画帧，防止内存泄漏
4. **平台适配**：针对不同平台优化性能表现

### 内存管理

```mermaid
flowchart TD
Start([开始交互]) --> CreateParticles["创建粒子数组"]
CreateParticles --> UpdateLoop["更新循环"]
UpdateLoop --> CheckCount{"粒子数量检查"}
CheckCount --> |过多| TrimArray["裁剪数组"]
CheckCount --> |正常| Continue["继续更新"]
TrimArray --> Continue
Continue --> Render["渲染帧"]
Render --> UpdateLoop
subgraph "内存优化"
A[限制最大粒子数]
B[及时清理静态粒子]
C[使用对象池模式]
end
Continue --> A
Continue --> B
Continue --> C
```

## 故障排除指南

### 常见问题及解决方案

#### API 密钥配置问题

**问题**：应用无法连接到 Gemini API
**原因**：API 密钥未正确配置
**解决方案**：
1. 检查 `.env.local` 文件中的 `GEMINI_API_KEY` 配置
2. 确认 Vite 配置正确注入环境变量
3. 验证 API 密钥的有效性和权限

#### 跨平台兼容性问题

**问题**：小程序端无法正常使用 AI 功能
**原因**：小程序环境限制
**解决方案**：
1. 使用本地语录库作为后备方案
2. 检查小程序的网络权限配置
3. 验证组件间的通信机制

#### 性能问题

**问题**：应用运行缓慢或卡顿
**原因**：粒子系统过度消耗资源
**解决方案**：
1. 调整粒子最大数量限制
2. 优化动画更新频率
3. 及时清理不再使用的粒子

**章节来源**
- [services/geminiService.ts:8-10](file://services/geminiService.ts#L8-L10)
- [miniprogram/services/geminiService.js:120-130](file://miniprogram/services/geminiService.js#L120-L130)

## 结论

本项目成功展示了如何在多平台上集成 Google Gemini AI API，实现了以下关键特性：

1. **统一的服务接口**：通过 `getHealingWisdom` 函数提供一致的 AI 服务体验
2. **多平台支持**：同时支持 Web 应用和微信小程序
3. **安全的密钥管理**：通过环境变量和构建时注入确保 API 密钥安全
4. **优雅的降级机制**：在 API 不可用时提供本地语录服务
5. **优秀的用户体验**：结合视觉效果和 AI 服务创造沉浸式交互体验

项目架构清晰，代码结构良好，为类似的应用开发提供了宝贵的参考案例。

## 附录

### API 密钥配置步骤

1. 在项目根目录创建 `.env.local` 文件
2. 添加 `GEMINI_API_KEY=your_api_key_here`
3. 运行 `npm install` 安装依赖
4. 启动应用 `npm run dev`

### 支持的模型和配置

- **模型名称**：`gemini-3-flash-preview`
- **思考配置**：`thinkingBudget: 0`（禁用深度思考）
- **响应格式**：`text/plain`（纯文本响应）

### 平台差异总结

| 特性 | Web 应用 | 小程序 |
|------|----------|--------|
| API 集成 | 直接调用 Gemini API | 本地语录库 + 远程 API |
| 环境变量 | Vite 注入 | 本地配置 |
| 性能优化 | 浏览器优化 | 小程序原生优化 |
| 错误处理 | 异常捕获 | 本地降级 |