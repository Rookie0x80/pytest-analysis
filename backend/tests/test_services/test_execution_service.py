import pytest
from datetime import datetime
from app.services.execution_service import ExecutionService
from app.schemas.execution import ExecutionBatchCreate, ExecutionCreate
from app.schemas.common import QueryFilter
from app.models.execution import Execution


class TestExecutionService:
    """测试ExecutionService类"""

    def test_create_single_execution(self, db_session, sample_execution_data):
        """测试创建单个执行记录"""
        service = ExecutionService(db_session)
        
        batch_data = ExecutionBatchCreate(
            executions=[ExecutionCreate(**sample_execution_data)]
        )
        
        result = service.create_executions(batch_data)
        
        assert result.created_count == 1
        assert result.failed_count == 0
        assert len(result.created_items) == 1
        assert result.created_items[0]["pytest_case_id"] == "./case/test_login.py::TestAuth::test_login"
        assert result.created_items[0]["status"] == "passed"

    def test_create_multiple_executions(self, db_session, sample_execution_data):
        """测试批量创建执行记录"""
        service = ExecutionService(db_session)
        
        # 创建两个不同的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "./case/test_login.py::TestAuth::test_logout"
        exec_data_2["status"] = "failed"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2)
            ]
        )
        
        result = service.create_executions(batch_data)
        
        assert result.created_count == 2
        assert result.failed_count == 0
        assert len(result.created_items) == 2

    def test_query_all_executions(self, db_session, create_test_execution):
        """测试查询所有执行记录"""
        service = ExecutionService(db_session)
        
        query_filter = QueryFilter()
        result = service.query_executions(query_filter)
        
        assert result.total == 1
        assert len(result.items) == 1
        assert result.items[0]["status"] == "passed"

    def test_query_with_filter(self, db_session, sample_execution_data):
        """测试带过滤条件的查询"""
        service = ExecutionService(db_session)
        
        # 创建两个不同状态的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["status"] = "passed"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "./case/test_logout.py::TestAuth::test_logout"
        exec_data_2["status"] = "failed"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2)
            ]
        )
        service.create_executions(batch_data)
        
        # 查询失败的执行记录
        query_filter = QueryFilter(filter={"status": "failed"})
        result = service.query_executions(query_filter)
        
        assert result.total == 1
        assert result.items[0]["status"] == "failed"

    def test_query_with_sort(self, db_session, sample_execution_data):
        """测试排序查询"""
        service = ExecutionService(db_session)
        
        # 创建两个不同时间的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["start_time"] = "2023-10-01T10:00:00"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "./case/test_logout.py::TestAuth::test_logout"
        exec_data_2["start_time"] = "2023-10-01T11:00:00"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2)
            ]
        )
        service.create_executions(batch_data)
        
        # 按开始时间降序排列
        query_filter = QueryFilter(sort={"start_time": "desc"})
        result = service.query_executions(query_filter)
        
        assert len(result.items) == 2
        # 第一个应该是11点的记录
        assert "11:00:00" in str(result.items[0]["start_time"])

    def test_query_with_pagination(self, db_session, sample_execution_data):
        """测试分页查询"""
        service = ExecutionService(db_session)
        
        # 创建3个执行记录
        executions = []
        for i in range(3):
            exec_data = sample_execution_data.copy()
            exec_data["pytest_case_id"] = f"./case/test_{i}.py::TestCase::test_method"
            executions.append(ExecutionCreate(**exec_data))
        
        batch_data = ExecutionBatchCreate(executions=executions)
        service.create_executions(batch_data)
        
        # 分页查询，每页2条
        query_filter = QueryFilter(page=1, limit=2)
        result = service.query_executions(query_filter)
        
        assert result.total == 3
        assert len(result.items) == 2

    def test_update_execution(self, db_session, create_test_execution):
        """测试更新执行记录"""
        service = ExecutionService(db_session)
        
        updates = {
            "status": "failed",
            "duration": 450.0
        }
        
        result = service.update_execution(create_test_execution.id, updates)
        
        assert result is not None
        assert result["status"] == "failed"
        assert result["duration"] == 450.0

    def test_update_nonexistent_execution(self, db_session):
        """测试更新不存在的执行记录"""
        service = ExecutionService(db_session)
        
        result = service.update_execution(999, {"status": "failed"})
        
        assert result is None

    def test_delete_execution(self, db_session, create_test_execution):
        """测试删除执行记录"""
        service = ExecutionService(db_session)
        
        result = service.delete_execution(create_test_execution.id)
        
        assert result is True
        
        # 验证执行记录已被删除
        deleted_execution = db_session.query(Execution).filter(
            Execution.id == create_test_execution.id
        ).first()
        assert deleted_execution is None

    def test_delete_nonexistent_execution(self, db_session):
        """测试删除不存在的执行记录"""
        service = ExecutionService(db_session)
        
        result = service.delete_execution(999)
        
        assert result is False

    def test_create_execution_with_minimal_data(self, db_session):
        """测试创建包含最少必要字段的执行记录"""
        service = ExecutionService(db_session)
        
        minimal_data = {
            "pytest_case_id": "./test_minimal.py::test_function",
            "task_name": "最小服务测试",
            "status": "passed",
            "start_time": "2023-10-01T10:00:00"
        }
        
        batch_data = ExecutionBatchCreate(
            executions=[ExecutionCreate(**minimal_data)]
        )
        
        result = service.create_executions(batch_data)
        
        assert result.created_count == 1
        assert result.failed_count == 0
        assert result.created_items[0]["end_time"] is None
        assert result.created_items[0]["duration"] is None 