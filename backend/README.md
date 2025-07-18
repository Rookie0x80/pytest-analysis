# Pytest用例分析平台 - 后端

基于FastAPI + PostgreSQL的pytest用例分析平台后端服务。

## 功能特性

- 支持pytest用例的增删改查
- 支持执行记录的增删改查  
- 批量创建用例和执行记录
- 灵活的查询过滤和分页
- RESTful API设计
- 数据库迁移管理

## 技术栈

- **Web框架**: FastAPI 0.104.1
- **数据库**: PostgreSQL
- **ORM**: SQLAlchemy 2.0
- **数据验证**: Pydantic
- **数据库迁移**: Alembic
- **ASGI服务器**: Uvicorn

## 快速开始

### 1. 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 配置环境变量

复制环境变量示例文件并修改配置：

```bash
cp env.example .env
```

修改 `.env` 文件中的数据库连接等配置。

### 3. 初始化数据库

```bash
# 创建迁移
alembic revision --autogenerate -m "Initial migration"

# 执行迁移
alembic upgrade head
```

### 4. 启动服务

```bash
# 开发环境
python run.py

# 或使用uvicorn直接启动
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 5. 访问API文档

启动后访问: http://localhost:8000/docs

## API接口

### 测试用例接口

- `POST /api/v1/pytest_cases/create` - 创建用例（支持批量）
- `POST /api/v1/pytest_cases/query` - 查询用例  
- `POST /api/v1/pytest_cases/update` - 更新用例
- `POST /api/v1/pytest_cases/delete` - 删除用例

### 执行记录接口

- `POST /api/v1/executions/create` - 创建执行记录（支持批量）
- `POST /api/v1/executions/query` - 查询执行记录
- `POST /api/v1/executions/update` - 更新执行记录  
- `POST /api/v1/executions/delete` - 删除执行记录

## 数据模型

### pytest_cases表
- _id: 主键
- branch: 分支
- id: 用例ID
- priority: 优先级
- title: 用例标题
- description: 用例描述
- author: 作者
- marks: 标记数组
- epic: 一级目录名
- feature: 二级目录
- story: 三级目录
- tp_ids: TP平台ID数组
- tp_desc: TP平台描述
- tp_title: TP平台标题
- created_at: 创建时间
- updated_at: 更新时间

### executions表
- id: 主键
- pytest_case_id: 关联测试用例ID
- status: 执行状态
- start_time: 开始时间
- end_time: 结束时间
- duration: 执行时长
- report_url: 报告URL
- devops_url: DevOps平台URL
- created_at: 创建时间
- updated_at: 更新时间

## 项目结构

```
backend/
├── app/
│   ├── api/v1/          # API路由
│   ├── core/            # 核心配置
│   ├── models/          # 数据模型
│   ├── schemas/         # Pydantic模式
│   ├── services/        # 业务逻辑
│   └── main.py          # 应用入口
├── alembic/             # 数据库迁移
├── requirements.txt     # 依赖文件
├── env.example          # 环境变量示例
├── alembic.ini          # Alembic配置
└── run.py               # 启动脚本
``` 