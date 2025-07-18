# Pytest用例分析平台 - 前端

基于React + TypeScript + Antd的pytest用例分析平台前端项目。

## 技术栈

- React 18
- TypeScript
- Ant Design
- Vite
- Zustand (状态管理)
- React Router
- Axios
- Recharts (图表库)
- Dayjs (日期处理)

## 项目结构

```
frontend/
├── public/                     # 静态资源
├── src/
│   ├── components/            # 组件
│   │   ├── Common/           # 通用组件
│   │   └── Layout/           # 布局组件
│   ├── pages/                # 页面组件
│   │   └── Dashboard/        # 仪表盘
│   ├── services/             # API服务
│   ├── stores/               # 状态管理
│   ├── types/                # TypeScript类型定义
│   ├── utils/                # 工具函数
│   ├── App.tsx               # 主应用组件
│   ├── index.tsx             # 入口文件
│   └── routes.tsx            # 路由配置
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 功能特性

### 已完成
- ✅ 项目基础架构搭建
- ✅ 类型定义和API服务层
- ✅ 状态管理 (Zustand)
- ✅ 通用组件 (StatusTag, DataTable, SearchFilter, EmptyState)
- ✅ 布局组件 (Header, Sidebar, Layout)
- ✅ 仪表盘页面 (统计卡片, 最近执行记录)
- ✅ 路由配置

### 待开发
- 🔄 测试用例分析页面
- 🔄 执行记录管理页面
- 🔄 报表中心页面
- 🔄 数据导入页面
- 🔄 图表组件集成

## 开始开发

### 环境要求
- Node.js >= 16
- npm 或 yarn

### 安装依赖
```bash
cd frontend
npm install
```

### 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本
```bash
npm run build
```

### 代码检查
```bash
npm run lint
```

## API接口说明

前端通过以下API与后端通信：

### 测试用例相关
- `POST /api/v1/pytest_cases/create` - 创建测试用例
- `POST /api/v1/pytest_cases/query` - 查询测试用例
- `POST /api/v1/pytest_cases/update` - 更新测试用例
- `POST /api/v1/pytest_cases/delete` - 删除测试用例

### 执行记录相关
- `POST /api/v1/executions/create` - 创建执行记录
- `POST /api/v1/executions/query` - 查询执行记录
- `POST /api/v1/executions/update` - 更新执行记录
- `POST /api/v1/executions/delete` - 删除执行记录

## 开发规范

### 代码风格
- 使用TypeScript进行类型检查
- 遵循ESLint配置的代码规范
- 组件使用函数式组件和Hooks
- 使用Zustand进行状态管理

### 目录组织
- 组件按功能模块组织
- 每个页面有独立的文件夹
- 通用组件放在`components/Common`
- 业务组件放在对应页面文件夹下

### 命名规范
- 组件文件使用PascalCase
- 工具函数使用camelCase
- 常量使用UPPER_CASE
- 类型定义使用PascalCase

## 部署说明

### 开发环境
```bash
npm run dev
```

### 生产环境
```bash
npm run build
npm run preview
```

构建后的文件在`dist`目录，可以部署到任何静态文件服务器。

## 故障排除

### 常见问题
1. 依赖安装失败 - 尝试清除npm缓存或使用yarn
2. 类型检查错误 - 确保所有类型定义正确导入
3. API请求失败 - 检查后端服务是否正常运行
4. 路由404错误 - 确保路由配置正确

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交代码变更
4. 发起Pull Request

## 许可证

MIT License 