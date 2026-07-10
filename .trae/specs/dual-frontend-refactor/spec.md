# 灵犀 - 多端协同灵感管理系统 PRD

## Overview
- **Summary**: 灵犀是一款跨端灵感管理系统，手机端专注于快速输入和简单输出，PC端提供强大的内容整理、知识图谱和深度创作能力，两端数据实时同步。
- **Purpose**: 解决灵感稍纵即逝难以捕捉、零散想法难以串联、多设备间数据割裂的问题，让用户随时随地捕捉灵感，并在PC端进行深度加工和价值转化。
- **Target Users**: 创作者、设计师、产品经理、学生等需要频繁记录和整理想法的人群。

## Goals
- 手机端：快速捕捉灵感（文字/语音），AI即时分类，极简交互
- PC端：强大的内容整理、知识图谱可视化、深度创作和导出能力
- 多端实时同步，数据安全可靠
- 智能AI辅助，自动关联相似想法，生成有价值的内容

## Non-Goals (Out of Scope)
- 不支持离线使用（初期版本）
- 不提供团队协作功能
- 不支持第三方云存储同步
- 不开发原生iOS/Android应用（使用H5/PWA方案）

## Background & Context
- 当前系统仅有基础H5版本和简单后端，无PC端支持
- 用户希望手机端"快速输入、简单输出"，PC端"功能强大、深度处理"
- 现有AI分析仅为关键词匹配，需接入真实AI大模型
- 需要重构系统架构，支持多端协同

## Functional Requirements

### 手机端功能
- **FR-M1**: 快速输入 - 打开应用即进入输入状态，支持文字和语音输入
- **FR-M2**: AI即时分析 - 输入完成后自动分类、提取标签
- **FR-M3**: 灵感时间线 - 展示所有灵感，支持按分类筛选
- **FR-M4**: 简单输出 - 生成文章、待办清单等基础内容
- **FR-M5**: 数据同步 - 实时同步到云端，与PC端保持一致

### PC端功能
- **FR-P1**: 三栏布局 - 左侧导航、中间列表、右侧详情/编辑器
- **FR-P2**: 工作空间管理 - 创建、切换、管理多个工作空间
- **FR-P3**: 知识图谱 - 可视化展示灵感间的关联关系
- **FR-P4**: 高级筛选搜索 - 全文搜索、多条件筛选、标签过滤
- **FR-P5**: 深度创作 - 富文本编辑器、AI生成文章大纲、思维导图
- **FR-P6**: 导出功能 - 支持导出为Markdown、PDF格式
- **FR-P7**: 灵感关联 - 手动建立灵感间的关联关系

### 后端功能
- **FR-B1**: 工作空间管理 - 支持多工作空间隔离
- **FR-B2**: 灵感关系管理 - 存储和查询灵感间的关联
- **FR-B3**: 全文搜索 - SQLite FTS5全文索引
- **FR-B4**: WebSocket实时同步 - 多端数据实时更新
- **FR-B5**: AI服务集成 - 接入真实OpenAI API
- **FR-B6**: 数据导出 - 支持批量导出灵感和内容

## Non-Functional Requirements
- **NFR-1**: 手机端首屏加载时间 < 1秒
- **NFR-2**: PC端响应时间 < 300ms
- **NFR-3**: 数据同步延迟 < 1秒
- **NFR-4**: 界面极简风格，移动端聚焦输入，PC端强调效率
- **NFR-5**: API安全性，防止未授权访问

## Constraints
- **Technical**: Vue 3 + TypeScript, FastAPI, SQLite
- **Business**: 个人用户为主，无团队协作需求
- **Dependencies**: OpenAI API（需用户提供API Key）

## Assumptions
- 用户已安装现代浏览器（Chrome/Firefox/Edge）
- 用户愿意提供OpenAI API Key以使用高级AI功能
- 网络环境稳定，支持WebSocket连接

## Acceptance Criteria

### AC-M1: 手机端快速输入
- **Given**: 用户打开手机端应用
- **When**: 应用启动完成
- **Then**: 自动聚焦输入框，用户可直接开始输入
- **Verification**: `human-judgment`

### AC-M2: 手机端语音输入
- **Given**: 手机端输入页面已打开
- **When**: 用户点击语音按钮并说话
- **Then**: 语音内容转换为文字显示在输入框中
- **Verification**: `human-judgment`

### AC-M3: AI自动分类
- **Given**: 用户输入一段灵感内容
- **When**: 内容保存成功
- **Then**: AI自动分析并分配合适的分类和标签
- **Verification**: `human-judgment`

### AC-M4: PC端三栏布局
- **Given**: 用户打开PC端应用
- **When**: 页面加载完成
- **Then**: 显示左侧导航栏、中间灵感列表、右侧详情面板
- **Verification**: `human-judgment`

### AC-M5: 知识图谱可视化
- **Given**: PC端有多个相关联的灵感
- **When**: 用户切换到知识图谱视图
- **Then**: 以图形化方式展示灵感节点和关联关系
- **Verification**: `human-judgment`

### AC-M6: 全文搜索
- **Given**: 系统中有多条灵感记录
- **When**: 用户在搜索框输入关键词
- **Then**: 实时显示匹配的灵感列表
- **Verification**: `programmatic`

### AC-M7: WebSocket实时同步
- **Given**: 手机端和PC端同时在线
- **When**: 手机端新增一条灵感
- **Then**: PC端在1秒内自动显示新灵感
- **Verification**: `programmatic`

### AC-M8: 数据导出
- **Given**: 用户在PC端选择导出功能
- **When**: 用户选择导出格式（Markdown/PDF）
- **Then**: 成功下载包含所有灵感的文件
- **Verification**: `human-judgment`

## Open Questions
- [ ] 用户是否需要自定义分类？
- [ ] 是否需要支持图片/附件上传？
- [ ] AI生成内容的质量要求是什么级别？
- [ ] 是否需要支持快捷键操作？