import pytest
from app.models.pytest_case import PytestCase


class TestPytestCaseModel:
    """测试PytestCase模型"""

    def test_create_pytest_case(self, db_session, sample_pytest_case_data):
        """测试创建pytest用例模型"""
        test_case = PytestCase(**sample_pytest_case_data)
        db_session.add(test_case)
        db_session.commit()
        db_session.refresh(test_case)
        
        assert test_case.id is not None
        assert test_case.case_id == "TC-001"
        assert test_case.title == "Test login functionality"
        assert test_case.author == "Test User"
        assert test_case.priority == "high"
        assert test_case.branch == "main"
        assert test_case.created_at is not None
        assert test_case.updated_at is not None

    def test_pytest_case_repr(self, db_session, sample_pytest_case_data):
        """测试pytest用例的字符串表示"""
        test_case = PytestCase(**sample_pytest_case_data)
        db_session.add(test_case)
        db_session.commit()
        
        repr_str = repr(test_case)
        assert "TC-001" in repr_str
        assert "Test login functionality" in repr_str
        assert "Test User" in repr_str

    def test_pytest_case_to_dict(self, db_session, sample_pytest_case_data):
        """测试pytest用例转换为字典"""
        test_case = PytestCase(**sample_pytest_case_data)
        db_session.add(test_case)
        db_session.commit()
        db_session.refresh(test_case)
        
        case_dict = test_case.to_dict()
        
        assert isinstance(case_dict, dict)
        assert case_dict["case_id"] == "TC-001"
        assert case_dict["title"] == "Test login functionality"
        assert case_dict["author"] == "Test User"
        assert "id" in case_dict
        assert "created_at" in case_dict
        assert "updated_at" in case_dict

    def test_pytest_case_unique_case_id(self, db_session, sample_pytest_case_data):
        """测试case_id的唯一性约束"""
        # 创建第一个用例
        test_case_1 = PytestCase(**sample_pytest_case_data)
        db_session.add(test_case_1)
        db_session.commit()
        
        # 尝试创建相同case_id的用例
        test_case_2 = PytestCase(**sample_pytest_case_data)
        db_session.add(test_case_2)
        
        with pytest.raises(Exception):  # 应该抛出唯一性约束异常
            db_session.commit()

    def test_pytest_case_with_arrays(self, db_session):
        """测试包含数组字段的pytest用例"""
        case_data = {
            "branch": "main",
            "case_id": "TC-002",
            "priority": "high",
            "title": "Test with arrays",
            "description": "Test case with array fields",
            "author": "Test User",
            "marks": ["smoke", "regression", "critical"],
            "epic": "User Management",
            "feature": "Authentication",
            "story": "Login",
            "tp_ids": ["TP-001", "TP-002", "TP-003"],
            "tp_desc": "Multiple test plans",
            "tp_title": "Comprehensive Test Plan"
        }
        
        test_case = PytestCase(**case_data)
        db_session.add(test_case)
        db_session.commit()
        db_session.refresh(test_case)
        
        assert len(test_case.marks) == 3
        assert "smoke" in test_case.marks
        assert "regression" in test_case.marks
        assert "critical" in test_case.marks
        
        assert len(test_case.tp_ids) == 3
        assert "TP-001" in test_case.tp_ids
        assert "TP-002" in test_case.tp_ids
        assert "TP-003" in test_case.tp_ids

    def test_pytest_case_empty_arrays(self, db_session):
        """测试空数组字段的pytest用例"""
        case_data = {
            "branch": "main",
            "case_id": "TC-003",
            "priority": "low",
            "title": "Test with empty arrays",
            "description": "Test case with empty array fields",
            "author": "Test User",
            "marks": [],
            "epic": "User Management",
            "feature": "Authentication",
            "story": "Login",
            "tp_ids": [],
            "tp_desc": "No test plans",
            "tp_title": "Empty Test Plan"
        }
        
        test_case = PytestCase(**case_data)
        db_session.add(test_case)
        db_session.commit()
        db_session.refresh(test_case)
        
        assert test_case.marks == []
        assert test_case.tp_ids == []

    def test_pytest_case_update_exclude_fields(self):
        """测试更新排除字段配置"""
        assert 'id' in PytestCase.update_exclude_fields
        assert 'created_at' in PytestCase.update_exclude_fields
        assert 'updated_at' in PytestCase.update_exclude_fields
        assert 'case_id' not in PytestCase.update_exclude_fields
        assert 'title' not in PytestCase.update_exclude_fields

    def test_pytest_case_with_long_text(self, db_session):
        """测试包含长文本的pytest用例"""
        long_description = "A" * 1000  # 1000个字符的描述
        
        case_data = {
            "branch": "main",
            "case_id": "TC-004",
            "priority": "medium",
            "title": "Test with long description",
            "description": long_description,
            "author": "Test User",
            "marks": ["performance"],
            "epic": "Performance Testing",
            "feature": "Load Testing",
            "story": "High Volume",
            "tp_ids": ["TP-004"],
            "tp_desc": "Performance test plan",
            "tp_title": "Performance Test Plan"
        }
        
        test_case = PytestCase(**case_data)
        db_session.add(test_case)
        db_session.commit()
        db_session.refresh(test_case)
        
        assert len(test_case.description) == 1000
        assert test_case.description == long_description 