# 烦恼粉碎机 - 微信小程序版

这是一个将 React Web 应用转换为微信小程序的项目。

## 项目结构

```
miniprogram/
├── app.json          # 小程序全局配置
├── app.ts            # 小程序入口文件
├── app.wxss          # 小程序全局样式
├── pages/            # 页面目录
│   └── index/        # 首页
├── components/       # 组件目录
│   └── stress-shredder/  # 烦恼粉碎机组件
├── services/         # 服务目录
│   └── geminiService.ts  # Gemini API 服务
├── types.ts          # 类型定义
├── project.config.json  # 项目配置
└── sitemap.json      # 站点地图配置
```

## 功能说明

### 核心功能
- **情绪选择**：支持焦虑、愤怒、低落三种情绪
- **烦恼输入**：用户可以输入自己的烦恼
- **交互式粉碎**：
  - 焦虑模式：长按充能释放
  - 愤怒模式：连续点击粉碎
  - 低落模式：轻触飘落
- **粒子效果**：使用 Canvas 绘制粒子爆炸效果
- **AI 建议**：调用 Gemini API 获取治愈建议
- **历史记录**：保存已粉碎的烦恼和 AI 建议

## 使用说明

### 1. 配置 AppID
在 `project.config.json` 中配置你的小程序 AppID：
```json
{
  "appid": "your-appid-here"
}
```

### 2. 配置 API Key
由于小程序无法直接调用外部 API，需要：
- 方案一：使用云函数代理 Gemini API 请求
- 方案二：使用自己的后端服务器作为代理

在 `services/geminiService.ts` 中修改 API 调用方式。

### 3. 开发工具
使用微信开发者工具打开 `miniprogram` 目录即可开始开发。

## 主要转换说明

### React → 小程序组件
- React 组件转换为小程序 Component
- JSX 转换为 WXML
- CSS 转换为 WXSS（使用 rpx 单位）
- React Hooks 转换为小程序 data 和 methods

### Canvas API
- Web Canvas API 转换为小程序 Canvas API
- 使用 `wx.createCanvasContext` 创建上下文
- 使用 `ctx.draw()` 绘制

### 事件处理
- React 事件转换为小程序事件绑定
- `onClick` → `bindtap`
- `onMouseDown` → `bindtouchstart`
- `onMouseUp` → `bindtouchend`

### 样式转换
- Tailwind CSS 类转换为 WXSS
- px 单位转换为 rpx（1px = 2rpx）
- 添加小程序兼容的动画

## 注意事项

1. **API 调用限制**：小程序无法直接调用外部 API，需要通过云函数或后端代理
2. **Canvas 性能**：粒子数量较多时可能影响性能，已限制最大粒子数为 800
3. **音频功能**：小程序不支持 Web Audio API，已移除音频相关功能
4. **样式兼容**：部分 CSS 特性在小程序中不支持，已做相应调整

## 开发建议

1. 使用微信开发者工具进行调试
2. 真机预览测试触摸交互
3. 根据实际需求调整粒子数量和动画效果
4. 配置云函数处理 Gemini API 调用

