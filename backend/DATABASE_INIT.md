# 数据库初始化脚本使用说明

本项目提供了两种方式来初始化数据库表：

## 1. 命令行脚本方式

### 使用方法
```bash
cd backend
python init_database.py
```

### 功能特性
- ✅ 自动检查数据库连接
- ✅ 安全确认机制（防止误操作）
- ✅ 详细的操作日志
- ✅ 自动验证表创建结果
- ✅ 友好的错误提示

### 操作流程
1. 检查数据库连接状态
2. 询问用户确认（输入 `y` 继续，其他任意键取消）
3. 删除现有的 `cases` 和 `executions` 表
4. 重新创建表结构
5. 验证表创建结果

## 2. 代码调用方式

### 在代码中使用
```python
from app.utils.database_init import drop_and_create_tables, check_tables_exist

# 检查表是否存在
status = check_tables_exist()
print(f"Tables status: {status}")

# 重新创建表
try:
    success = drop_and_create_tables(verbose=True)
    if success:
        print("表创建成功")
except Exception as e:
    print(f"创建失败: {e}")
```

### 可用函数

#### `drop_and_create_tables(verbose=True)`
- 删除并重新创建表
- `verbose`: 是否显示详细信息
- 返回：`bool` 操作是否成功

#### `check_tables_exist()`
- 检查表是否存在
- 返回：`dict` 包含表状态信息
```python
{
    'cases': True/False,
    'executions': True/False, 
    'all_exist': True/False
}
```

#### `init_test_data(verbose=True)`
- 初始化示例测试数据
- `verbose`: 是否显示详细信息
- 返回：`bool` 操作是否成功

## 注意事项

⚠️ **重要警告**
- 此操作会**完全删除**现有的 `cases` 和 `executions` 表
- 所有数据将**永久丢失**，请在执行前确保已备份重要数据
- 建议在开发和测试环境中使用

## 数据库表结构

### cases 表
存储pytest测试用例信息，包含以下字段：
- `id`: 主键，自增
- `branch`: 分支名称
- `case_id`: 用例ID（唯一）
- `priority`: 优先级
- `title`: 用例标题
- `description`: 用例描述
- `author`: 作者
- `marks`: 标记数组
- `epic`: 一级目录名
- `feature`: 二级目录
- `story`: 三级目录
- `tp_ids`: TP平台ID数组
- `tp_desc`: TP平台描述
- `tp_title`: TP平台标题
- `created_at`: 创建时间
- `updated_at`: 更新时间

### executions 表
存储测试执行记录，包含以下字段：
- `id`: 主键，自增
- `pytest_case_id`: 关联测试用例ID
- `status`: 执行状态
- `start_time`: 开始时间
- `end_time`: 结束时间
- `duration`: 执行时长（秒）
- `report_url`: 报告URL
- `devops_url`: DevOps平台URL
- `created_at`: 创建时间
- `updated_at`: 更新时间

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查 `backend/app/core/config.py` 中的数据库配置
   - 确认PostgreSQL服务正在运行
   - 验证数据库用户权限

2. **权限不足**
   - 确保数据库用户有创建/删除表的权限
   - 检查数据库连接字符串是否正确

3. **模块导入错误**
   - 确保在 `backend` 目录下运行脚本
   - 检查Python路径配置

### 检查命令
```bash
# 检查数据库连接
python -c "from app.core.database import engine; print('✅ 数据库连接正常')"

# 检查模型导入
python -c "from app.models import PytestCase, Execution; print('✅ 模型导入正常')"
``` 