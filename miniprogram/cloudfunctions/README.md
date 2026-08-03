# 云开发环境初始化指南

## 前置条件

1. 已注册微信小游戏/小程序账号，并获取 AppID
2. 已安装微信开发者工具（最新版）
3. 如需对接微信支付，需开通微信支付商户号

---

## 第一步：开通云开发

1. 在微信开发者工具中打开本项目
2. 点击顶部工具栏的「云开发」按钮
3. 点击「开通」，填写环境名称（如 `stress-shredder`）
4. 记下环境 ID（形如 `stress-shredder-xxxxx`）
5. 将环境 ID 填入 `app.js` 中的 `env: 'your-env-id'` 处

---

## 第二步：创建数据库集合

在云开发控制台 → 数据库 中，创建以下两个集合：

### 2.1 `records` 集合

用于存储用户粉碎烦恼的历史记录。

字段说明：

| 字段 | 类型 | 说明 |
|------|------|------|
| `_id` | string | 自动生成 |
| `_openid` | string | 自动生成，用户标识 |
| `stressText` | string | 烦恼文本 |
| `emotion` | string | 情绪类型：anxiety / anger / sadness |
| `wisdom` | string | 治愈语录 |
| `createdAt` | date | 创建时间（服务端时间） |
| `dateStr` | string | 日期字符串（YYYY-MM-DD），用于统计 |

**权限设置：** 建议选择「仅创建者可读写」

### 2.2 `subscriptions` 集合

用于存储用户的订阅记录。

字段说明：

| 字段 | 类型 | 说明 |
|------|------|------|
| `_id` | string | 自动生成 |
| `_openid` | string | 自动生成 |
| `planType` | string | 套餐类型：monthly / quarterly / yearly |
| `status` | string | 状态：active / expired |
| `orderId` | string | 商户订单号 |
| `transactionId` | string | 微信支付流水号 |
| `totalFee` | number | 支付金额（单位：分） |
| `startAt` | date | 订阅开始时间 |
| `expireAt` | date | 订阅到期时间 |
| `autoRenew` | boolean | 是否自动续费 |
| `createdAt` | date | 创建时间 |

**权限设置：** 建议选择「仅创建者可读写」

### 2.3 `orders` 集合

用于存储支付订单流水（中间状态）。

字段说明：

| 字段 | 类型 | 说明 |
|------|------|------|
| `_id` | string | 自动生成 |
| `_openid` | string | 自动生成 |
| `outTradeNo` | string | 商户订单号 |
| `planType` | string | 套餐类型 |
| `planName` | string | 套餐名称 |
| `totalFee` | number | 支付金额（分） |
| `status` | string | 状态：pending / paid / cancelled |
| `transactionId` | string | 支付流水号（支付后更新） |
| `createdAt` | date | 创建时间 |
| `paidAt` | date | 支付时间（支付后更新） |

**权限设置：** 建议选择「仅管理端可读写」

---

## 第三步：上传云函数

在微信开发者工具中：

1. 右键点击 `cloudfunctions/records/` 目录 → 「上传并部署：云端安装依赖」
2. 右键点击 `cloudfunctions/subscription/` 目录 → 「上传并部署：云端安装依赖」

上传成功后，在云开发控制台 → 云函数 中应能看到 `records` 和 `subscription` 两个函数。

---

## 第四步：配置微信支付（可选）

如需对接微信支付订阅功能：

### 4.1 获取支付配置

1. 登录 [微信支付商户平台](https://pay.weixin.qq.com)
2. 获取以下信息：
   - **商户号（mchId）**：账户中心 → 商户信息
   - **API 密钥（apiKey）**：账户中心 → API安全 → 设置 APIv2 密钥
   - **APIv3 密钥（apiV3Key）**：账户中心 → API安全 → 设置 APIv3 密钥

### 4.2 填写配置

编辑 `cloudfunctions/subscription/config.js`，将占位符替换为真实值：

```js
MCH_ID: '1600000000',       // 替换为真实商户号
API_KEY: 'your_api_key',    // 替换为 APIv2 密钥
API_V3_KEY: 'your_v3_key',  // 替换为 APIv3 密钥
NOTIFY_URL: 'https://...',  // 替换为云函数 HTTP 触发地址
```

### 4.3 配置支付回调地址

1. 在云开发控制台 → 云函数 → `subscription` 函数
2. 添加 HTTP 触发，获取访问地址
3. 将该地址填入 `config.js` 的 `NOTIFY_URL` 字段
4. 重新部署云函数

### 4.4 小程序后台配置

登录微信公众平台（mp.weixin.qq.com）：
1. 开发管理 → 开发设置 → 服务器域名，添加云函数 HTTP 触发域名为合法域名
2. 微信支付 → 开通微信支付，绑定商户号

---

## 第五步：本地测试

1. 在 `project.config.json` 中将 `appid` 替换为你的真实 AppID
2. 在微信开发者工具中编译运行
3. 测试各功能是否正常：
   - 首页粉碎功能（会调用 records 云函数保存记录）
   - 我的页面（显示统计数据、订阅状态）
   - 我的记录页面（查看历史列表）
   - 订阅中心（查看套餐，测试支付流程）

---

## 常见问题

### Q: 云函数调用失败，提示"无权限"
A: 检查云数据库集合的权限设置，建议设为「仅创建者可读写」。

### Q: 支付调起失败
A: 确认商户号、API 密钥配置正确，且小程序已绑定该商户号。

### Q: 订阅状态不更新
A: 检查支付回调地址 `NOTIFY_URL` 是否配置正确，云函数是否已开启 HTTP 触发。

### Q: 如何查看云函数日志？
A: 云开发控制台 → 云函数 → 选择对应函数 → 日志。
