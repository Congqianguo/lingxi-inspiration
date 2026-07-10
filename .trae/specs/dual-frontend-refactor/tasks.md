# 灵犀 - 多端协同系统实现计划

## [ ] Task 1: 项目结构重构
- **Priority**: high
- **Depends On**: None
- **Description**: 
  - 创建 lingxi/mobile、lingxi/web、lingxi/shared、lingxi/backend 目录结构
  - 将现有 h5 代码迁移到 mobile 目录作为基础
  - 创建 shared 包，提取 TypeScript 类型和 API 客户端
- **Acceptance Criteria Addressed**: AC-M1, AC-M4
- **Test Requirements**:
  - `human-judgement` TR-1.1: 目录结构清晰，shared 包可被 mobile 和 web 引用
  - `human-judgement` TR-1.2: 类型定义完整，API 客户端统一

## [ ] Task 2: 后端数据库升级
- **Priority**: high
- **Depends On**: Task 1
- **Description**: 
  - 添加 workspaces 表（id, name, description, created_at, updated_at）
  - 添加 idea_relations 表（id, source_id, target_id, relation_type, created_at）
  - 添加 FTS5 全文索引表（ideas_fts）
  - 更新 ideas 表，添加 workspace_id 字段
- **Acceptance Criteria Addressed**: FR-B1, FR-B2, FR-B3
- **Test Requirements**:
  - `programmatic` TR-2.1: 数据库表创建成功，可正常插入和查询数据
  - `programmatic` TR-2.2: 全文搜索能正确匹配关键词

## [ ] Task 3: 后端 API 升级
- **Priority**: high
- **Depends On**: Task 2
- **Description**: 
  - 添加工作空间 CRUD API
  - 添加灵感关系 API（创建、查询、删除）
  - 添加全文搜索 API
  - 添加 WebSocket 端点用于实时同步
  - 接入真实 OpenAI API（替换关键词匹配）
- **Acceptance Criteria Addressed**: FR-B1, FR-B2, FR-B3, FR-B4, FR-B5
- **Test Requirements**:
  - `programmatic` TR-3.1: 所有 API 返回正确状态码和数据格式
  - `programmatic` TR-3.2: WebSocket 连接成功，消息实时传递

## [ ] Task 4: Shared 包开发
- **Priority**: high
- **Depends On**: Task 1
- **Description**: 
  - 定义完整的 TypeScript 类型（Idea, Workspace, Relation, GeneratedContent）
  - 创建统一的 API 客户端类，包含请求拦截器
  - 定义共享常量（分类、颜色、API路径）
- **Acceptance Criteria Addressed**: FR-M5
- **Test Requirements**:
  - `human-judgement` TR-4.1: 类型定义完整准确
  - `human-judgement` TR-4.2: API 客户端可正常调用所有接口

## [ ] Task 5: 手机端重构
- **Priority**: high
- **Depends On**: Task 1, Task 4
- **Description**: 
  - 集成 vue-router，配置路由（/capture, /timeline, /settings）
  - 实现快速输入页（自动聚焦、语音输入、即时保存）
  - 实现时间线页（按时间排序、分类筛选、滑动操作）
  - 实现设置页（工作空间切换、API Key 配置）
- **Acceptance Criteria Addressed**: AC-M1, AC-M2, AC-M3
- **Test Requirements**:
  - `human-judgment` TR-5.1: 打开应用即可输入，无需额外操作
  - `human-judgment` TR-5.2: 语音输入能正确转换为文字
  - `human-judgment` TR-5.3: AI 分类和标签准确

## [ ] Task 6: PC端三栏布局
- **Priority**: high
- **Depends On**: Task 1, Task 4
- **Description**: 
  - 集成 vue-router，配置路由（/dashboard, /workspace/:id）
  - 实现左侧导航栏（工作空间切换、分类树、搜索框）
  - 实现中间灵感列表（卡片/列表视图、多选、拖拽排序）
  - 实现右侧详情面板（灵感内容、编辑、AI分析）
- **Acceptance Criteria Addressed**: AC-M4
- **Test Requirements**:
  - `human-judgment` TR-6.1: 三栏布局清晰，交互流畅
  - `human-judgment` TR-6.2: 工作空间切换正常
  - `human-judgment` TR-6.3: 搜索功能实时响应

## [ ] Task 7: PC端知识图谱
- **Priority**: medium
- **Depends On**: Task 3, Task 6
- **Description**: 
  - 使用 vis-network 或 d3.js 实现知识图谱可视化
  - 展示灵感节点和关联关系
  - 支持拖拽、缩放、点击查看详情
- **Acceptance Criteria Addressed**: AC-M5
- **Test Requirements**:
  - `human-judgment` TR-7.1: 图谱显示清晰，节点关系明确
  - `human-judgment` TR-7.2: 交互流畅，支持缩放和拖拽

## [ ] Task 8: PC端富文本编辑器和内容生成
- **Priority**: medium
- **Depends On**: Task 3, Task 6
- **Description**: 
  - 集成 Tiptap 富文本编辑器
  - 实现 AI 文章生成、大纲生成、思维导图生成
  - 支持内容预览和编辑
- **Acceptance Criteria Addressed**: FR-P5
- **Test Requirements**:
  - `human-judgment` TR-8.1: 编辑器功能完整，支持格式化
  - `human-judgment` TR-8.2: AI 生成内容质量良好

## [ ] Task 9: PC端导出功能
- **Priority**: medium
- **Depends On**: Task 3, Task 6
- **Description**: 
  - 实现 Markdown 格式导出
  - 实现 PDF 格式导出（使用 html2canvas + jspdf）
  - 支持导出单个灵感或批量导出
- **Acceptance Criteria Addressed**: AC-M8
- **Test Requirements**:
  - `human-judgment` TR-9.1: 导出文件格式正确
  - `human-judgment` TR-9.2: 内容完整，格式清晰

## [ ] Task 10: 多端同步测试
- **Priority**: high
- **Depends On**: Task 3, Task 5, Task 6
- **Description**: 
  - 测试手机端和PC端数据实时同步
  - 验证 WebSocket 连接稳定性
  - 测试离线后重新连接的数据同步
- **Acceptance Criteria Addressed**: AC-M7
- **Test Requirements**:
  - `programmatic` TR-10.1: 数据同步延迟 < 1秒
  - `human-judgment` TR-10.2: 两端数据保持一致