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

    def test_query_task_groups_basic(self, db_session, sample_execution_data):
        """测试基本任务分组查询"""
        service = ExecutionService(db_session)
        
        # 创建同一任务的不同执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["status"] = "passed"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["status"] = "failed"
        exec_data_2["devops_url"] = "http://devops1.com"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2)
            ]
        )
        service.create_executions(batch_data)
        
        # 查询任务分组
        query_filter = QueryFilter()
        result = service.query_task_groups(query_filter)
        
        assert "total" in result
        assert "items" in result
        assert result["total"] >= 1
        
        if result["items"]:
            group = result["items"][0]
            assert "task_name" in group
            assert "devops_url" in group
            assert "case_count" in group
            assert "start_time" in group
            assert "failed_count" in group
            assert "success_rate" in group
            assert group["case_count"] == 2
            assert group["failed_count"] == 1
            assert group["success_rate"] == 50.0

    def test_query_task_groups_multiple_groups(self, db_session, sample_execution_data):
        """测试多任务分组查询"""
        service = ExecutionService(db_session)
        
        # 创建不同任务的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "任务A"
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["status"] = "passed"
        exec_data_1["report_url"] = "http://report1.com"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "任务B"
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["status"] = "failed"
        exec_data_2["report_url"] = "http://report2.com"
        exec_data_2["devops_url"] = "http://devops2.com"
        
        exec_data_3 = sample_execution_data.copy()
        exec_data_3["task_name"] = "任务B"
        exec_data_3["pytest_case_id"] = "test_case_3"
        exec_data_3["status"] = "passed"
        exec_data_3["report_url"] = "http://report2.com"
        exec_data_3["devops_url"] = "http://devops2.com"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2),
                ExecutionCreate(**exec_data_3)
            ]
        )
        service.create_executions(batch_data)
        
        # 查询任务分组
        query_filter = QueryFilter()
        result = service.query_task_groups(query_filter)
        
        assert result["total"] == 2  # 应该有2个分组
        
        # 验证分组数据
        groups = {g["task_name"]: g for g in result["items"]}
        
        assert "任务A" in groups
        assert "任务B" in groups
        
        assert groups["任务A"]["case_count"] == 1
        assert groups["任务A"]["failed_count"] == 0
        assert groups["任务A"]["success_rate"] == 100.0
        assert groups["任务A"]["devops_url"] == "http://devops1.com"
        
        assert groups["任务B"]["case_count"] == 2
        assert groups["任务B"]["failed_count"] == 1
        assert groups["任务B"]["success_rate"] == 50.0
        assert groups["任务B"]["devops_url"] == "http://devops2.com"

    def test_query_task_groups_with_filter(self, db_session, sample_execution_data):
        """测试任务分组查询过滤功能"""
        service = ExecutionService(db_session)
        
        # 创建不同任务的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "目标任务"
        exec_data_1["status"] = "passed"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "其他任务"
        exec_data_2["status"] = "failed"
        exec_data_2["devops_url"] = "http://devops2.com"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2)
            ]
        )
        service.create_executions(batch_data)
        
        # 按任务名称过滤查询
        query_filter = QueryFilter(filter={"task_name": "目标任务"})
        result = service.query_task_groups(query_filter)
        
        assert result["total"] == 1
        assert len(result["items"]) == 1
        assert result["items"][0]["task_name"] == "目标任务"

    def test_query_task_groups_with_pagination(self, db_session, sample_execution_data):
        """测试任务分组查询分页功能"""
        service = ExecutionService(db_session)
        
        # 创建多个不同任务的执行记录
        executions = []
        for i in range(5):
            exec_data = sample_execution_data.copy()
            exec_data["task_name"] = f"任务{i}"
            exec_data["pytest_case_id"] = f"test_case_{i}"
            exec_data["report_url"] = f"http://report{i}.com"
            exec_data["devops_url"] = f"http://devops{i}.com"
            executions.append(ExecutionCreate(**exec_data))
        
        batch_data = ExecutionBatchCreate(executions=executions)
        service.create_executions(batch_data)
        
        # 查询第一页（每页2条）
        query_filter = QueryFilter(page=1, limit=2)
        result = service.query_task_groups(query_filter)
        
        assert result["total"] == 5  # 总共5个分组
        assert len(result["items"]) == 2  # 返回2条

    def test_query_task_groups_with_sort(self, db_session, sample_execution_data):
        """测试任务分组查询排序功能"""
        service = ExecutionService(db_session)
        
        # 创建不同用例数量的任务
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "任务A"
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["report_url"] = "http://report1.com"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "任务B"
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["report_url"] = "http://report2.com"
        exec_data_2["devops_url"] = "http://devops2.com"
        
        exec_data_3 = sample_execution_data.copy()
        exec_data_3["task_name"] = "任务B"
        exec_data_3["pytest_case_id"] = "test_case_3"
        exec_data_3["report_url"] = "http://report2.com"
        exec_data_3["devops_url"] = "http://devops2.com"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2),
                ExecutionCreate(**exec_data_3)
            ]
        )
        service.create_executions(batch_data)
        
        # 按用例数量降序排序
        query_filter = QueryFilter(sort={"case_count": "desc"})
        result = service.query_task_groups(query_filter)
        
        assert len(result["items"]) == 2
        # 任务B有2个用例，任务A有1个用例
        assert result["items"][0]["case_count"] >= result["items"][1]["case_count"]
        
    def test_query_task_groups_different_report_urls(self, db_session, sample_execution_data):
        """测试相同任务名不同报告URL的分组"""
        service = ExecutionService(db_session)
        
        # 创建相同任务名但不同报告URL的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "相同任务"
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["report_url"] = "http://report1.com"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "相同任务"
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["report_url"] = "http://report2.com"
        exec_data_2["devops_url"] = "http://devops2.com"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2)
            ]
        )
        service.create_executions(batch_data)
        
        # 查询任务分组
        query_filter = QueryFilter()
        result = service.query_task_groups(query_filter)
        
        # 应该有2个分组，因为report_url和devops_url不同
        assert result["total"] == 2
        assert len(result["items"]) == 2
        
        # 两个分组的任务名称相同但report_url和devops_url不同
        for group in result["items"]:
            assert group["task_name"] == "相同任务"
            assert group["case_count"] == 1
            
    def test_query_task_groups_different_devops_urls(self, db_session, sample_execution_data):
        """测试相同任务名和报告URL但不同DevOps URL的分组"""
        service = ExecutionService(db_session)
        
        # 创建相同任务名和报告URL但不同DevOps URL的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "相同任务"
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["report_url"] = "http://report.com"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "相同任务"
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["report_url"] = "http://report.com"
        exec_data_2["devops_url"] = "http://devops2.com"
        
        batch_data = ExecutionBatchCreate(
            executions=[
                ExecutionCreate(**exec_data_1),
                ExecutionCreate(**exec_data_2)
            ]
        )
        service.create_executions(batch_data)
        
        # 查询任务分组
        query_filter = QueryFilter()
        result = service.query_task_groups(query_filter)
        
        # 应该有2个分组，因为devops_url不同
        assert result["total"] == 2
        assert len(result["items"]) == 2
        
        # 两个分组的任务名称和报告URL相同但devops_url不同
        devops_urls = set()
        for group in result["items"]:
            assert group["task_name"] == "相同任务"
            assert group["report_url"] == "http://report.com"
            assert group["case_count"] == 1
            devops_urls.add(group["devops_url"])
            
        assert "http://devops1.com" in devops_urls
        assert "http://devops2.com" in devops_urls