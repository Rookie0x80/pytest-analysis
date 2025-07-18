import pytest
from app.services.pytest_case_service import PytestCaseService
from app.schemas.pytest_case import PytestCaseBatchCreate, PytestCaseCreate
from app.schemas.common import QueryFilter
from app.models.pytest_case import PytestCase


class TestPytestCaseService:
    """测试PytestCaseService类"""

    def test_create_single_case(self, db_session, sample_pytest_case_data):
        """测试创建单个用例"""
        service = PytestCaseService(db_session)
        
        batch_data = PytestCaseBatchCreate(
            cases=[PytestCaseCreate(**sample_pytest_case_data)]
        )
        
        result = service.create_cases(batch_data)
        
        assert result.created_count == 1
        assert result.failed_count == 0
        assert len(result.created_items) == 1
        assert result.created_items[0]["case_id"] == "TC-001"
        assert result.created_items[0]["title"] == "Test login functionality"

    def test_create_multiple_cases(self, db_session, sample_pytest_case_data):
        """测试批量创建用例"""
        service = PytestCaseService(db_session)
        
        # 创建两个不同的用例
        case_data_1 = sample_pytest_case_data.copy()
        case_data_2 = sample_pytest_case_data.copy()
        case_data_2["case_id"] = "TC-002"
        case_data_2["title"] = "Test logout functionality"
        
        batch_data = PytestCaseBatchCreate(
            cases=[
                PytestCaseCreate(**case_data_1),
                PytestCaseCreate(**case_data_2)
            ]
        )
        
        result = service.create_cases(batch_data)
        
        assert result.created_count == 2
        assert result.failed_count == 0
        assert len(result.created_items) == 2

    def test_create_duplicate_case(self, db_session, sample_pytest_case_data):
        """测试创建重复用例"""
        service = PytestCaseService(db_session)
        
        # 先创建一个用例
        batch_data = PytestCaseBatchCreate(
            cases=[PytestCaseCreate(**sample_pytest_case_data)]
        )
        service.create_cases(batch_data)
        
        # 再次创建相同case_id的用例
        result = service.create_cases(batch_data)
        
        assert result.created_count == 0
        assert result.failed_count == 1
        assert len(result.failed_items) == 1
        assert "already exists" in result.failed_items[0]["error"]

    def test_query_all_cases(self, db_session, create_test_case):
        """测试查询所有用例"""
        service = PytestCaseService(db_session)
        
        query_filter = QueryFilter()
        result = service.query_cases(query_filter)
        
        assert result.total == 1
        assert len(result.items) == 1
        assert result.items[0]["case_id"] == "TC-001"

    def test_query_with_filter(self, db_session, sample_pytest_case_data):
        """测试带过滤条件的查询"""
        service = PytestCaseService(db_session)
        
        # 创建两个不同优先级的用例
        case_data_1 = sample_pytest_case_data.copy()
        case_data_1["priority"] = "high"
        
        case_data_2 = sample_pytest_case_data.copy()
        case_data_2["case_id"] = "TC-002"
        case_data_2["priority"] = "low"
        
        batch_data = PytestCaseBatchCreate(
            cases=[
                PytestCaseCreate(**case_data_1),
                PytestCaseCreate(**case_data_2)
            ]
        )
        service.create_cases(batch_data)
        
        # 查询高优先级用例
        query_filter = QueryFilter(filter={"priority": "high"})
        result = service.query_cases(query_filter)
        
        assert result.total == 1
        assert result.items[0]["priority"] == "high"

    def test_query_with_pagination(self, db_session, sample_pytest_case_data):
        """测试分页查询"""
        service = PytestCaseService(db_session)
        
        # 创建3个用例
        cases = []
        for i in range(3):
            case_data = sample_pytest_case_data.copy()
            case_data["case_id"] = f"TC-00{i+1}"
            cases.append(PytestCaseCreate(**case_data))
        
        batch_data = PytestCaseBatchCreate(cases=cases)
        service.create_cases(batch_data)
        
        # 分页查询，每页2条
        query_filter = QueryFilter(page=1, limit=2)
        result = service.query_cases(query_filter)
        
        assert result.total == 3
        assert len(result.items) == 2

    def test_update_case(self, db_session, create_test_case):
        """测试更新用例"""
        service = PytestCaseService(db_session)
        
        updates = {
            "title": "Updated title",
            "priority": "medium"
        }
        
        result = service.update_case(create_test_case.id, updates)
        
        assert result is not None
        assert result["title"] == "Updated title"
        assert result["priority"] == "medium"

    def test_update_nonexistent_case(self, db_session):
        """测试更新不存在的用例"""
        service = PytestCaseService(db_session)
        
        result = service.update_case(999, {"title": "New title"})
        
        assert result is None

    def test_delete_case(self, db_session, create_test_case):
        """测试删除用例"""
        service = PytestCaseService(db_session)
        
        result = service.delete_case(create_test_case.id)
        
        assert result is True
        
        # 验证用例已被删除
        deleted_case = db_session.query(PytestCase).filter(
            PytestCase.id == create_test_case.id
        ).first()
        assert deleted_case is None

    def test_delete_nonexistent_case(self, db_session):
        """测试删除不存在的用例"""
        service = PytestCaseService(db_session)
        
        result = service.delete_case(999)
        
        assert result is False 