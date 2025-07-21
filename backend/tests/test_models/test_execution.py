import pytest
from datetime import datetime
from app.models.execution import Execution


class TestExecutionModel:
    """测试Execution模型"""

    def test_create_execution(self, db_session, sample_execution_data):
        """测试创建执行记录模型"""
        execution = Execution(**sample_execution_data)
        db_session.add(execution)
        db_session.commit()
        db_session.refresh(execution)
        
        assert execution.id is not None
        assert execution.pytest_case_id == "./case/test_login.py::TestAuth::test_login"
        assert execution.status == "passed"
        assert execution.duration == 300.5
        assert execution.report_url == "https://report.example.com/test-123"
        assert execution.devops_url == "https://devops.example.com/build-456"
        assert execution.created_at is not None
        assert execution.updated_at is not None

    def test_execution_repr(self, db_session, sample_execution_data):
        """测试执行记录的字符串表示"""
        execution = Execution(**sample_execution_data)
        db_session.add(execution)
        db_session.commit()
        
        repr_str = repr(execution)
        assert str(execution.id) in repr_str
        assert "./case/test_login.py::TestAuth::test_login" in repr_str
        assert "passed" in repr_str

    def test_execution_to_dict(self, db_session, sample_execution_data):
        """测试执行记录转换为字典"""
        execution = Execution(**sample_execution_data)
        db_session.add(execution)
        db_session.commit()
        db_session.refresh(execution)
        
        exec_dict = execution.to_dict()
        
        assert isinstance(exec_dict, dict)
        assert exec_dict["pytest_case_id"] == "./case/test_login.py::TestAuth::test_login"
        assert exec_dict["status"] == "passed"
        assert exec_dict["duration"] == 300.5
        assert "id" in exec_dict
        assert "created_at" in exec_dict
        assert "updated_at" in exec_dict

    def test_execution_with_minimal_data(self, db_session):
        """测试创建包含最少必要字段的执行记录"""
        minimal_data = {
            "pytest_case_id": "./test_minimal.py::test_function",
            "task_name": "最小测试用例",
            "status": "passed",
            "start_time": datetime(2023, 10, 1, 10, 0, 0)
        }
        
        execution = Execution(**minimal_data)
        db_session.add(execution)
        db_session.commit()
        db_session.refresh(execution)
        
        assert execution.pytest_case_id == "./test_minimal.py::test_function"
        assert execution.status == "passed"
        assert execution.end_time is None
        assert execution.duration is None
        assert execution.report_url is None
        assert execution.devops_url is None

    def test_execution_different_statuses(self, db_session):
        """测试不同状态的执行记录"""
        statuses = ["passed", "failed", "skipped", "error"]
        
        for i, status in enumerate(statuses):
            exec_data = {
                "pytest_case_id": f"./test_{i}.py::test_function",
                "task_name": f"状态测试{i}",
                "status": status,
                "start_time": datetime(2023, 10, 1, 10, i, 0)
            }
            
            execution = Execution(**exec_data)
            db_session.add(execution)
        
        db_session.commit()
        
        # 验证所有状态都被正确保存
        executions = db_session.query(Execution).all()
        assert len(executions) == 4
        
        saved_statuses = [exec.status for exec in executions]
        for status in statuses:
            assert status in saved_statuses

    def test_execution_with_null_optional_fields(self, db_session):
        """测试可选字段为None的执行记录"""
        exec_data = {
            "pytest_case_id": "./test_null.py::test_function",
            "task_name": "空字段测试",
            "status": "passed",
            "start_time": datetime(2023, 10, 1, 10, 0, 0),
            "end_time": None,
            "duration": None,
            "report_url": None,
            "devops_url": None
        }
        
        execution = Execution(**exec_data)
        db_session.add(execution)
        db_session.commit()
        db_session.refresh(execution)
        
        assert execution.end_time is None
        assert execution.duration is None
        assert execution.report_url is None
        assert execution.devops_url is None

    def test_execution_with_floating_duration(self, db_session):
        """测试包含浮点数执行时长的记录"""
        exec_data = {
            "pytest_case_id": "./test_float.py::test_function",
            "task_name": "浮点时长测试",
            "status": "passed",
            "start_time": datetime(2023, 10, 1, 10, 0, 0),
            "end_time": datetime(2023, 10, 1, 10, 5, 30),
            "duration": 330.567  # 包含小数的时长
        }
        
        execution = Execution(**exec_data)
        db_session.add(execution)
        db_session.commit()
        db_session.refresh(execution)
        
        assert execution.duration == 330.567
        assert isinstance(execution.duration, float)

    def test_execution_time_fields(self, db_session):
        """测试时间字段的正确性"""
        start_time = datetime(2023, 10, 1, 10, 0, 0)
        end_time = datetime(2023, 10, 1, 10, 5, 0)
        
        exec_data = {
            "pytest_case_id": "./test_time.py::test_function",
            "task_name": "时间字段测试",
            "status": "passed",
            "start_time": start_time,
            "end_time": end_time,
            "duration": 300.0
        }
        
        execution = Execution(**exec_data)
        db_session.add(execution)
        db_session.commit()
        db_session.refresh(execution)
        
        assert execution.start_time == start_time
        assert execution.end_time == end_time
        assert (execution.end_time - execution.start_time).total_seconds() == 300

    def test_execution_long_urls(self, db_session):
        """测试长URL字段"""
        long_report_url = "https://report.example.com/" + "a" * 200
        long_devops_url = "https://devops.example.com/" + "b" * 200
        
        exec_data = {
            "pytest_case_id": "./test_long_urls.py::test_function",
            "task_name": "长URL测试",
            "status": "passed",
            "start_time": datetime(2023, 10, 1, 10, 0, 0),
            "report_url": long_report_url,
            "devops_url": long_devops_url
        }
        
        execution = Execution(**exec_data)
        db_session.add(execution)
        db_session.commit()
        db_session.refresh(execution)
        
        assert execution.report_url == long_report_url
        assert execution.devops_url == long_devops_url

    def test_execution_case_id_variations(self, db_session):
        """测试各种格式的pytest_case_id"""
        case_id_formats = [
            "./test_simple.py::test_function",
            "tests/unit/test_module.py::TestClass::test_method",
            "/absolute/path/test_file.py::TestClass::test_parametrized[param1-param2]",
            "relative/path/test_complex.py::TestSuite::test_with_fixture[fixture_value]"
        ]
        
        for i, case_id in enumerate(case_id_formats):
            exec_data = {
                "pytest_case_id": case_id,
                "task_name": f"案例ID格式测试{i}",
                "status": "passed",
                "start_time": datetime(2023, 10, 1, 10, i, 0)
            }
            
            execution = Execution(**exec_data)
            db_session.add(execution)
        
        db_session.commit()
        
        # 验证所有格式都被正确保存
        executions = db_session.query(Execution).all()
        assert len(executions) == len(case_id_formats)
        
        saved_case_ids = [exec.pytest_case_id for exec in executions]
        for case_id in case_id_formats:
            assert case_id in saved_case_ids 