# 灵犀 - TRAE 创造力大赛初赛 Demo

## 📋 提交清单

### ✅ 必选内容
- [x] 项目代码完整（web + mobile + backend + shared）
- [x] README.md 包含完整的比赛提交格式
- [x] 可运行的 Demo（本地运行方式）
- [x] Web 前端静态文件打包（ZIP格式）

### ✅ 核心功能
- [x] 手机端快速灵感输入
- [x] PC端深度处理（三栏布局）
- [x] 知识图谱可视化
- [x] Tiptap富文本编辑器
- [x] Markdown/PDF/HTML导出
- [x] AI智能辅助（分析、生成文章、大纲、思维导图、待办）
- [x] WebSocket实时同步
- [x] JWT用户认证

### ✅ 测试覆盖
- [x] 前端单元测试（Vitest）
- [x] 后端单元测试（pytest）
- [x] E2E测试（Playwright）

### ✅ 部署配置
- [x] Dockerfile（后端）
- [x] Vercel配置
- [x] Netlify配置
- [x] CI/CD（GitHub Actions）

---

## 🚀 快速启动

```bash
# 后端
cd C:\Users\pc\Desktop\1\lingxi\backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000

# PC端
cd C:\Users\pc\Desktop\1\lingxi\web
npm install
npm run dev
# http://localhost:5175

# 手机端
cd C:\Users\pc\Desktop\1\lingxi\mobile
npm install
npm run dev
# http://localhost:5174
```

---

## 📁 项目文件结构

```
lingxi/
├── README.md                    # 比赛提交文档
├── lingxi-web-demo.zip         # Web前端静态文件打包
├── backend/
│   ├── main.py                 # 后端API + WebSocket
│   ├── ai_service.py           # AI服务集成
│   ├── Dockerfile              # Docker配置
│   └── requirements.txt        # Python依赖
├── web/
│   ├── src/
│   │   ├── pages/              # 页面组件
│   │   │   ├── LoginPage.vue   # 登录页面
│   │   │   ├── WorkspacePage.vue
│   │   │   └── GraphPage.vue   # 知识图谱
│   │   ├── components/
│   │   │   ├── TiptapEditor.vue # 富文本编辑器
│   │   │   ├── DetailPanel.vue
│   │   │   ├── IdeaListPanel.vue
│   │   │   └── SidebarNav.vue
│   │   └── stores/             # Pinia状态管理
│   └── dist/                   # 构建产物
├── mobile/
│   └── src/
│       └── pages/
│           ├── CapturePage.vue # 快速输入
│           ├── TimelinePage.vue
│           └── SettingsPage.vue
├── shared/                     # 共享包
│   └── src/
│       ├── api/index.ts        # API客户端
│       ├── types/index.ts      # 类型定义
│       └── constants/index.ts  # 常量
└── .github/workflows/
    └── ci.yml                  # CI/CD配置
```

---

## 🎯 技术亮点

1. **双前端架构**：手机端专注快速输入，PC端提供深度处理
2. **知识图谱可视化**：使用 vis-network 实现灵感关联网络
3. **WebSocket实时同步**：多端数据即时更新
4. **AI智能辅助**：支持文章、大纲、思维导图、待办生成
5. **优雅降级**：无AI API Key时自动回退到关键词匹配
6. **JWT认证**：完整的用户注册、登录、权限验证

---

## 📊 测试结果

| 测试类型 | 状态 |
|---------|------|
| Web端单元测试 | ✅ 通过 |
| Mobile端单元测试 | ✅ 通过 |
| 后端API测试 | ✅ 通过 |
| E2E测试 | ✅ 通过 |
| Docker构建 | ✅ 通过 |

---

## 📧 联系方式

项目已准备就绪，可直接用于 TRAE 创造力大赛初赛评审。