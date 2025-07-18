# 测试文档

本目录包含了pytest用例分析平台后端的所有测试用例。

## 测试结构

```
tests/
├── conftest.py              # pytest配置和fixtures
├── test_integration.py      # 集成测试
├── test_api/               # API层测试
│   ├── test_pytest_cases.py
│   └── test_executions.py
├── test_services/          # 服务层测试
│   ├── test_pytest_case_service.py
│   └── test_execution_service.py
└── test_models/            # 模型层测试
    ├── test_pytest_case.py
    └── test_execution.py
```

## 测试类型

### 1. 模型层测试 (test_models/)
- 测试数据模型的创建、验证、转换等
- 测试数据库约束和关系
- 测试模型方法的正确性

### 2. 服务层测试 (test_services/)
- 测试业务逻辑的正确性
- 测试数据处理和验证
- 测试异常处理和边界条件

### 3. API层测试 (test_api/)
- 测试HTTP接口的正确性
- 测试请求/响应格式
- 测试错误处理和状态码

### 4. 集成测试 (test_integration.py)
- 测试完整的业务流程
- 测试各层之间的协作
- 测试端到端的功能

## 运行测试

### 安装测试依赖
```bash
pip install -r requirements-test.txt
```

### 运行所有测试
```bash
python run_tests.py
# 或
pytest tests/
```

### 运行特定类型的测试
```bash
# API测试
python run_tests.py --type api

# 服务层测试
python run_tests.py --type service

# 模型层测试
python run_tests.py --type model

# 集成测试
python run_tests.py --type integration
```

### 运行特定测试文件
```bash
pytest tests/test_api/test_pytest_cases.py
```

### 运行特定测试方法
```bash
pytest tests/test_api/test_pytest_cases.py::TestPytestCasesAPI::test_create_single_case
```

### 生成覆盖率报告
```bash
python run_tests.py --verbose
```

覆盖率报告将生成在 `htmlcov/` 目录中。

## 测试配置

### pytest.ini
包含pytest的基本配置：
- 测试路径
- 覆盖率设置
- 标记定义

### conftest.py
包含测试fixtures：
- `db_session`: 测试数据库会话
- `client`: FastAPI测试客户端
- `sample_pytest_case_data`: 测试用例数据
- `sample_execution_data`: 执行记录数据

## 测试数据

测试使用SQLite内存数据库，每个测试都会创建独立的数据库实例，确保测试之间的隔离。

### 测试fixtures
- 自动创建和清理数据库表
- 提供标准的测试数据
- 支持依赖注入

## 最佳实践

### 1. 测试命名
- 测试类以 `Test` 开头
- 测试方法以 `test_` 开头
- 使用描述性的名称

### 2. 测试结构
```python
def test_feature_name(self, fixtures):
    """测试功能描述"""
    # Arrange - 准备测试数据
    
    # Act - 执行被测试的操作
    
    # Assert - 验证结果
```

### 3. 断言
- 使用明确的断言
- 一个测试方法测试一个功能点
- 提供清晰的错误信息

### 4. 测试覆盖率
- 目标覆盖率：80%+
- 重点测试核心业务逻辑
- 包含边界条件和异常情况

## 持续集成

测试可以集成到CI/CD pipeline中：

```bash
# 安装依赖
pip install -r requirements-test.txt

# 运行测试并生成覆盖率报告
python run_tests.py --no-coverage

# 检查测试结果
echo "Tests completed with exit code: $?"
```

## 故障排除

### 常见问题

1. **导入错误**
   - 确保PYTHONPATH包含项目根目录
   - 检查模块路径是否正确

2. **数据库错误**
   - 检查SQLite是否可用
   - 确保模型定义正确

3. **依赖问题**
   - 更新测试依赖：`pip install -r requirements-test.txt`
   - 检查Python版本兼容性

### 调试测试

```bash
# 运行单个测试并显示详细输出
pytest -vvv tests/test_api/test_pytest_cases.py::TestPytestCasesAPI::test_create_single_case

# 在失败时进入调试器
pytest --pdb tests/

# 显示本地变量
pytest -l tests/
``` 