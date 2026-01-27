# API Key 配置说明

## 为什么使用占位符？

`"UNUSED_PLACEHOLDER_FOR_API_KEY"` 是一个**占位符**，表示这里需要替换为真实的 API Key。

### 原因：

1. **安全考虑** ⚠️
   - 小程序代码会被打包，如果直接写 API Key，任何人都可以通过反编译看到
   - API Key 泄露可能导致：
     - 被他人滥用，产生费用
     - 超出配额限制
     - 安全风险

2. **代码示例**
   - 占位符用于展示请求格式
   - 实际使用时需要替换为真实值

3. **后端代理模式**
   - 如果通过后端代理，后端会在转发请求时替换占位符
   - 前端不需要知道真实的 API Key

## 推荐的配置方式

### 方式一：云函数（推荐）⭐

**优点**：安全、简单、符合小程序最佳实践

1. 在微信开发者工具中创建云函数
2. 在云函数的环境变量中配置 API Key
3. 前端调用云函数，云函数调用 Gemini API

```javascript
// 前端调用云函数
wx.cloud.callFunction({
  name: 'getWisdom',
  data: { stressText, emotion }
})
```

### 方式二：后端代理（最安全）⭐⭐

**优点**：最安全，可以添加更多安全控制

1. 搭建后端服务器（如 Node.js、Python 等）
2. API Key 存储在服务器环境变量中
3. 前端只调用后端接口，后端调用 Gemini API

```javascript
// 前端调用后端接口
wx.request({
  url: 'https://your-backend.com/api/getWisdom',
  method: 'POST',
  data: { stressText, emotion }
})
```

### 方式三：全局配置（仅开发测试）⚠️

**注意**：仅用于开发测试，不要提交到代码仓库！

1. 在 `app.js` 的 `globalData` 中配置
2. 在 `services/geminiService.js` 中通过 `getApp()` 获取

```javascript
// app.js
globalData: {
  geminiApiKey: 'YOUR_API_KEY_HERE'  // ⚠️ 不要提交到 Git
}

// geminiService.js
const app = getApp();
return app.globalData.geminiApiKey || '';
```

**重要**：记得将 `app.js` 添加到 `.gitignore`，或使用环境变量。

## 当前代码状态

当前 `getApiKey()` 返回空字符串，所以会显示：
> "（请配置 API Key 以获取定制建议）碎片已沉底，愿你的心也随之安定。"

## 如何获取 Gemini API Key

1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 登录 Google 账号
3. 创建新的 API Key
4. 复制 API Key（只显示一次，请妥善保存）

## 安全建议

✅ **推荐做法**：
- 使用云函数或后端代理
- API Key 存储在服务器端
- 添加请求频率限制
- 使用环境变量管理密钥

❌ **不推荐**：
- 在前端代码中硬编码 API Key
- 将 API Key 提交到代码仓库
- 在客户端直接调用第三方 API（小程序有域名白名单限制）

