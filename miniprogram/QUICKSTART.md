# 快速开始指南

## 1. 使用微信开发者工具打开项目

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开微信开发者工具，选择"导入项目"
3. 选择 `miniprogram` 目录
4. 填写 AppID（如果没有，可以选择"测试号"）

## 2. 配置 API Key

由于小程序无法直接调用外部 API，你需要：

### 方案一：使用云函数（推荐）

1. 在微信开发者工具中创建云函数
2. 在云函数中调用 Gemini API
3. 修改 `services/geminiService.ts`，改为调用云函数：

```typescript
wx.cloud.callFunction({
  name: 'getWisdom',
  data: { stressText, emotion }
})
```

### 方案二：使用后端代理

1. 搭建一个后端服务器作为代理
2. 修改 `services/geminiService.ts` 中的 API 地址
3. 在小程序管理后台配置服务器域名白名单

## 3. 运行项目

1. 在微信开发者工具中点击"编译"
2. 在模拟器中预览效果
3. 点击"预览"生成二维码，用微信扫码在真机上测试

## 4. 注意事项

- **Canvas 性能**：如果粒子效果卡顿，可以减少粒子数量（修改 `createExplosion` 中的 `intensity` 值）
- **触摸事件**：真机测试时触摸交互更准确
- **API 限制**：确保已配置服务器域名或使用云函数

## 5. 常见问题

### Canvas 不显示
- 检查 Canvas 容器的宽高是否设置
- 确保在 `attached` 生命周期中初始化 Canvas

### API 调用失败
- 检查网络请求域名是否已配置
- 确认 API Key 是否正确
- 查看控制台错误信息

### 动画卡顿
- 减少粒子数量
- 降低动画帧率（增加 `setTimeout` 的延迟时间）

