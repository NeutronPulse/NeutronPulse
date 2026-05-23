# 回忆录前端重设计 — 翻页式阅读器

## 概述

将当前垂直时间线列表改为暗色翻页式全屏阅读器。每条回忆是独立的"故事卡片"，左右滑动翻页，上下滚动阅读长内容。

## 架构变更

### 路由

| 路由 | 变化 |
|------|------|
| `/` | 列表 → 翻页阅读器，直接展示最近回忆卡片 |
| `/editor` | 保留，样式统一为暗色 |
| `/login` | 保留，样式统一为暗色 |
| `/memory/[id]` | 移除独立页面，功能合并进翻页器 |
| `/editor/[id]` | 保留，编辑已有回忆，样式统一 |

### 组件树

```
Layout
├── Navbar（轻量化：仅标题 + "+" 按钮）
└── HomePage
    └── Swiper (Coverflow Effect)
        └── MemoryCard × N
            ├── 日期 + 金色指示点
            ├── 标题（衬线体）
            ├── 分割线（渐变金）
            ├── 内容（RichTextViewer，可滚动）
            └── 作者署名
        └── 底部页码指示器（圆点）
        └── 左/右箭头提示
```

## 视觉系统

### 配色

- 主背景：`#1a1a2e`（深蓝黑）
- 卡片背景：`#16213e`
- 正文：`#e2d5c1`（暖米白）
- 辅助文字：`#a8a8b8`（灰紫）
- 点缀金：`#e8a555`
- 弱化元素：`#4a4a6a` / `#6a6a7a`

### 字体

- 标题：`Noto Serif SC`（已有）
- 正文：`Noto Sans SC`（已有）

### 纹理

- 背景叠加 SVG 噪点纹理

## 动画规范

### 翻页（Swiper Coverflow Effect）

- 3D 翻转 + 渐变淡入淡出
- 过渡时长 ~400ms
- 缓动：`cubic-bezier(0.4, 0, 0.2, 1)`

### 微动效

- 当前卡片内容轻微上浮：`translateY(-2px)`，3s 循环
- 日期金点呼吸灯：opacity 0.6 ↔ 1，2s 循环
- 左右箭头半透明，首次/悬停显示

### 滚动冲突处理

- Swiper `resistRatio` 处理垂直滑动与水平翻页冲突
- 卡片内内容超出时可垂直滚动

### 页码指示器

- 底部居中，金色圆点标记当前位置
- 页面角落 "1 / N" 文字

## 技术实现

### 新增依赖

- `swiper`：翻页核心库，Coverflow Effect

### 需要修改的文件

| 文件 | 改动 |
|------|------|
| `globals.css` | 新配色变量、背景纹理、动画 keyframes |
| `page.tsx` | 从时间线列表 → Swiper 翻页器 |
| `Navbar.tsx` | 暗色样式、简化按钮 |
| `TimelineCard.tsx` | 改为全屏 MemoryCard |
| `EmptyState.tsx` | 暗色样式 |
| `RichTextEditor.tsx` | 暗色样式、暗色工具栏 |
| `RichTextViewer.tsx` | 暗色背景下的文字样式 |
| `login/page.tsx` | 暗色样式 |
| `layout.tsx` | body 背景色 |

### 不需要改动的

- 所有 API 路由
- Supabase 配置
- 数据类型定义
- 认证逻辑
