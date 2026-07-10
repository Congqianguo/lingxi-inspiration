# 灵犀 - 多端协同灵感管理系统

> 手机端快速输入，PC端深度处理，AI智能辅助的多端协同灵感管理系统

---

## 0. 先和大家打个招呼吧 👋

**你是谁：** 一名失业的返乡青年，在家全职研究AI应用

**你是怎么用 TRAE 把 Demo 做出来的：**

我是一名返乡青年，失业后在家开始学习AI技术。最初只是有一个想法——想要一个能在手机上快速记录灵感，又能在电脑上深度整理的工具。但作为一个非科班出身的学习者，要同时搞定前后端、实时同步、AI集成，感觉是个遥不可及的大工程。

直到我遇到了 TRAE，一切都变得简单了：

1. **架构设计**：我告诉 TRAE 想要双前端架构（手机+PC）+ 后端 + 共享包，它帮我规划了完整的项目结构和技术选型，我不需要懂复杂的架构知识
2. **核心功能实现**：从数据库设计、API接口开发、前端组件实现，TRAE一步步帮我完成，我只需要用自然语言描述需求
3. **问题排查**：遇到 Tiptap 编辑器加载失败、WebSocket 测试环境错误、知识图谱性能问题等，TRAE都能快速定位并修复，帮我跨过了很多原本以为搞不定的坎
4. **测试与部署**：单元测试、E2E测试、Docker配置、CI/CD，这些专业的测试部署流程，TRAE都帮我完成了

最让我惊喜的是——**TRAE 能理解我的业务逻辑**，不只是写代码，而是真正帮我解决问题。比如知识图谱频繁销毁重建的性能问题，TRAE 建议用 `network.setData()` 替代 destroy+recreate，效果立竿见影。

TRAE 让我这个返乡青年也能做出完整的AI应用，让我对未来充满了信心！

---

## 1. Demo 简介

**是什么：** 一个基于 Web 的多端协同灵感管理系统（PC端 + 手机端）

**面向谁：**
- 创作者、设计师、开发者等需要记录灵感的人群
- 经常在手机和电脑之间切换工作的用户
- 需要 AI 辅助创作的内容生产者

**主要功能：**

### 📱 手机端 - 快速输入
- ⚡ 一键快速记录灵感，支持语音转文字
- 📅 时间线视图，按时间顺序浏览灵感
- 🏷️ 智能分类与标签

### 💻 PC端 - 深度处理
- 📋 三栏布局（侧边导航 + 灵感列表 + 详情面板）
- 🕸️ **知识图谱可视化** - 将灵感之间的关联以网络图形式展示
- 📝 **Tiptap富文本编辑器** - 支持 Markdown 导入和格式化编辑
- 📄 **多格式导出** - 支持 Markdown、PDF、HTML 导出
- 🔍 全文搜索（基于 SQLite FTS5）

### 🤖 AI 智能辅助
- 智能分析灵感内容，自动分类和打标签
- 根据多个灵感生成文章、大纲、思维导图、待办清单
- 无 OpenAI API Key 时自动回退到关键词匹配

---

## 2. Demo 创作思路

**灵感来源：**

作为一个创作者，我经常在生活中突然想到一些好点子，但用手机备忘录记录后，在电脑上整理时又要重新输入一遍。而且灵感之间往往有关联，但传统的笔记工具很难展示这种关系。

**想解决的问题：**

1. **碎片化记录难题**：灵感随时随地产生，但缺少统一的收集和管理工具
2. **多端同步痛点**：手机记录的内容无法实时同步到电脑，反之亦然
3. **灵感关联缺失**：灵感之间的关系被割裂，无法形成知识网络
4. **创作效率低下**：从灵感到成品需要大量手动整理工作

**为什么做这个方向：**

我选择这个方向是因为：
- **市场需求**：越来越多的人需要跨设备的知识管理工具
- **技术可行性**：现代 Web 技术已经能很好地支持多端协同和实时同步
- **差异化优势**：结合 AI 和知识图谱，让灵感管理更智能、更直观
- **个人痛点**：这是我自己每天都需要的工具

---

## 3. Demo 体验地址

### 🌐 在线体验（推荐）

> ⚠️ 注意：当前在线体验使用临时 Cloudflare Tunnel，建议部署到稳定平台后使用。

**PC端**：https://realistic-hospitality-kentucky-secret.trycloudflare.com

**手机端**：在手机浏览器中打开同一链接，系统会自动识别并展示移动端界面

### 🚀 一键部署

#### 后端部署（Render）

1. 登录 [Render](https://render.com)
2. 创建新的 Web Service
3. 选择 GitHub 仓库
4. 设置构建命令：`pip install -r requirements.txt`
5. 设置启动命令：`uvicorn main:app --host 0.0.0.0 --port 10000`
6. 添加环境变量：`OPENAI_API_KEY`（可选）

#### 前端部署（Vercel）

**PC端**：
1. 登录 [Vercel](https://vercel.com)
2. 导入 `web/` 目录
3. 添加环境变量：
   - `VITE_API_BASE_URL` = 后端 API 地址（如 `https://lingxi-backend.onrender.com/api`）

**移动端**：
1. 登录 [Vercel](https://vercel.com)
2. 导入 `mobile/` 目录
3. 添加环境变量：
   - `VITE_API_BASE_URL` = 后端 API 地址

### 🔗 本地运行方式

**Windows PowerShell 用户**（每行单独执行，需要打开3个终端窗口）：

```powershell
# 终端1 - 启动后端
cd C:\Users\pc\Desktop\1\lingxi\backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000

# 终端2 - 启动 PC 端
cd C:\Users\pc\Desktop\1\lingxi\web
npm install
npm run dev
# 访问：http://localhost:5175

# 终端3 - 启动手机端
cd C:\Users\pc\Desktop\1\lingxi\mobile
npm install
npm run dev
# 访问：http://localhost:5174
```

**Linux/macOS 或 PowerShell 7+ 用户**：

```bash
# 1. 启动后端
cd backend && pip install -r requirements.txt && python -m uvicorn main:app --host 0.0.0.0 --port 8000

# 2. 启动 PC 端
cd web && npm install && npm run dev
# 访问：http://localhost:5175

# 3. 启动手机端
cd mobile && npm install && npm run dev
# 访问：http://localhost:5174
```

### 📦 Docker 部署

```bash
docker build -t lingxi-backend ./backend
docker run -p 8000:8000 lingxi-backend
```

### 🖼️ 界面截图

#### PC端 - 工作空间视图
![PC端工作空间](screenshots/workspace.png)

#### PC端 - 知识图谱
![知识图谱](screenshots/graph.png)

#### PC端 - 富文本编辑器
![富文本编辑器](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rich%20text%20editor%20WYSIWYG%20markdown%20formatting%20toolbar%20clean%20interface%20modern%20web%20app&image_size=landscape_16_9)

#### 手机端 - 快速输入
![手机端快速输入](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mobile%20app%20quick%20capture%20inspiration%20input%20screen%20minimalist%20design%20purple%20accent%20modern%20UI&image_size=portrait_16_9)

---

## 4. TRAE 实践过程

### 🗂️ 项目结构

```
lingxi/
├── shared/          # 共享包（类型定义、API客户端、常量）
├── web/             # PC端（Vue 3 + Vite）
├── mobile/          # 手机端（Vue 3 + Vite）
├── backend/         # Python后端（FastAPI + WebSocket）
└── .github/         # CI/CD配置
```

### 🔧 技术栈

| 项目 | 技术 |
|------|------|
| 前端框架 | Vue 3 + TypeScript |
| 构建工具 | Vite 5 |
| 状态管理 | Pinia |
| 路由 | Vue Router |
| 富文本 | Tiptap |
| 知识图谱 | vis-network |
| 导出 | jsPDF + html2canvas |
| 后端 | FastAPI + Uvicorn |
| 数据库 | SQLite + FTS5 |
| 实时同步 | WebSocket |
| AI | OpenAI API |

### 🚀 开发流程

1. **Phase 1 - 基础架构**：创建项目结构、共享包、数据库设计
2. **Phase 2 - 核心UI**：实现工作空间、灵感列表、详情面板等核心组件
3. **Phase 3 - 高级功能**：知识图谱、富文本编辑器、导出功能
4. **Phase 4 - 集成测试**：单元测试、E2E测试、Docker部署、CI/CD

### 🧪 测试覆盖

```bash
# 单元测试（Vitest）
cd web && npm test          # PC端测试
cd mobile && npm test       # 手机端测试
cd backend && pytest -v     # 后端测试

# E2E测试（Playwright）
cd web && npm run test:e2e
```

### 🎯 关键特性

1. **WebSocket 实时同步**：手机和PC端实时同步灵感数据
2. **知识图谱增量更新**：使用 `network.setData()` 实现高性能更新
3. **动态依赖加载**：导出功能依赖按需加载，优化首屏性能
4. **JWT 认证**：支持用户注册、登录、权限验证
5. **优雅降级**：无 AI API Key 时回退到本地关键词匹配

---

## 📁 项目文件

### 核心文件

- [backend/main.py](file:///c:/Users/pc/Desktop/1/lingxi/backend/main.py) - 后端 API 和 WebSocket
- [backend/ai_service.py](file:///c:/Users/pc/Desktop/1/lingxi/backend/ai_service.py) - AI 服务集成
- [web/src/pages/WorkspacePage.vue](file:///c:/Users/pc/Desktop/1/lingxi/web/src/pages/WorkspacePage.vue) - PC端主页面
- [web/src/pages/GraphPage.vue](file:///c:/Users/pc/Desktop/1/lingxi/web/src/pages/GraphPage.vue) - 知识图谱页面
- [web/src/components/TiptapEditor.vue](file:///c:/Users/pc/Desktop/1/lingxi/web/src/components/TiptapEditor.vue) - 富文本编辑器
- [mobile/src/pages/CapturePage.vue](file:///c:/Users/pc/Desktop/1/lingxi/mobile/src/pages/CapturePage.vue) - 手机端快速输入
- [shared/src/api/index.ts](file:///c:/Users/pc/Desktop/1/lingxi/shared/src/api/index.ts) - 共享 API 客户端

---

## 📄 License

MIT License