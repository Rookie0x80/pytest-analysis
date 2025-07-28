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

    def test_get_category_stats(self, db_session, sample_pytest_case_data):
        """测试获取用例类别统计"""
        service = PytestCaseService(db_session)
        
        # 创建多个不同类别的测试用例
        test_cases = [
            # Epic1 -> Feature1 -> Story1 (2个用例)
            {
                **sample_pytest_case_data,
                "case_id": "TC-001",
                "epic": "用户管理",
                "feature": "用户注册",
                "story": "邮箱注册",
                "title": "测试邮箱注册功能1"
            },
            {
                **sample_pytest_case_data,
                "case_id": "TC-002",
                "epic": "用户管理",
                "feature": "用户注册",
                "story": "邮箱注册",
                "title": "测试邮箱注册功能2"
            },
            # Epic1 -> Feature1 -> Story2 (1个用例)
            {
                **sample_pytest_case_data,
                "case_id": "TC-003",
                "epic": "用户管理",
                "feature": "用户注册",
                "story": "手机注册",
                "title": "测试手机注册功能"
            },
            # Epic1 -> Feature2 -> Story3 (1个用例)
            {
                **sample_pytest_case_data,
                "case_id": "TC-004",
                "epic": "用户管理",
                "feature": "用户登录",
                "story": "密码登录",
                "title": "测试密码登录功能"
            },
            # Epic2 -> Feature3 -> Story4 (1个用例)
            {
                **sample_pytest_case_data,
                "case_id": "TC-005",
                "epic": "订单管理",
                "feature": "订单创建",
                "story": "普通订单",
                "title": "测试普通订单创建"
            }
        ]
        
        # 批量创建测试用例
        batch_data = PytestCaseBatchCreate(
            cases=[PytestCaseCreate(**case_data) for case_data in test_cases]
        )
        service.create_cases(batch_data)
        
        # 获取类别统计
        result = service.get_category_stats()
        
        # 验证总体统计
        assert result.total_cases == 5
        assert result.total_epics == 2
        assert result.total_features == 3
        assert result.total_stories == 4
        
        # 验证Epic列表
        assert len(result.epics) == 2
        
        # 找到"用户管理" Epic
        user_epic = next((epic for epic in result.epics if epic.name == "用户管理"), None)
        assert user_epic is not None
        assert user_epic.case_count == 4
        assert len(user_epic.features) == 2
        
        # 验证"用户注册" Feature
        register_feature = next((f for f in user_epic.features if f.name == "用户注册"), None)
        assert register_feature is not None
        assert register_feature.case_count == 3
        assert len(register_feature.stories) == 2
        
        # 验证"邮箱注册" Story
        email_story = next((s for s in register_feature.stories if s.name == "邮箱注册"), None)
        assert email_story is not None
        assert email_story.case_count == 2
        
        # 验证"手机注册" Story
        phone_story = next((s for s in register_feature.stories if s.name == "手机注册"), None)
        assert phone_story is not None
        assert phone_story.case_count == 1
        
        # 验证"用户登录" Feature
        login_feature = next((f for f in user_epic.features if f.name == "用户登录"), None)
        assert login_feature is not None
        assert login_feature.case_count == 1
        assert len(login_feature.stories) == 1
        
        # 找到"订单管理" Epic
        order_epic = next((epic for epic in result.epics if epic.name == "订单管理"), None)
        assert order_epic is not None
        assert order_epic.case_count == 1
        assert len(order_epic.features) == 1
        
        # 验证"订单创建" Feature
        create_order_feature = order_epic.features[0]
        assert create_order_feature.name == "订单创建"
        assert create_order_feature.case_count == 1
        assert len(create_order_feature.stories) == 1
        
        # 验证"普通订单" Story
        normal_order_story = create_order_feature.stories[0]
        assert normal_order_story.name == "普通订单"
        assert normal_order_story.case_count == 1

    def test_get_category_stats_empty_db(self, db_session):
        """测试空数据库的类别统计"""
        service = PytestCaseService(db_session)
        
        result = service.get_category_stats()
        
        assert result.total_cases == 0
        assert result.total_epics == 0
        assert result.total_features == 0
        assert result.total_stories == 0
        assert len(result.epics) == 0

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

    def test_get_category_stats_with_empty_fields(self, db_session, sample_pytest_case_data):
        """测试包含空字段的用例类别统计"""
        service = PytestCaseService(db_session)
        
        # 创建各种边界情况的测试用例
        test_cases = [
            # 正常完整的用例
            {
                **sample_pytest_case_data,
                "case_id": "TC-001",
                "epic": "用户管理",
                "feature": "用户注册",
                "story": "邮箱注册",
                "title": "正常用例"
            },
            # Epic为空字符串 - 应该被忽略
            {
                **sample_pytest_case_data,
                "case_id": "TC-002",
                "epic": "",
                "feature": "用户注册",
                "story": "邮箱注册",
                "title": "Epic为空的用例"
            },
            # Epic为空格字符串 - 应该被忽略
            {
                **sample_pytest_case_data,
                "case_id": "TC-003",
                "epic": "   ",
                "feature": "用户注册",
                "story": "邮箱注册",
                "title": "Epic为空格的用例"
            },
            # Feature为空字符串 - 只统计Epic
            {
                **sample_pytest_case_data,
                "case_id": "TC-004",
                "epic": "用户管理",
                "feature": "",
                "story": "邮箱注册",
                "title": "Feature为空的用例"
            },
            # Feature为空格字符串 - 只统计Epic
            {
                **sample_pytest_case_data,
                "case_id": "TC-005",
                "epic": "用户管理",
                "feature": "   ",
                "story": "邮箱注册",
                "title": "Feature为空格的用例"
            },
            # Story为空字符串 - 只统计Epic和Feature
            {
                **sample_pytest_case_data,
                "case_id": "TC-006",
                "epic": "用户管理",
                "feature": "用户注册",
                "story": "",
                "title": "Story为空的用例"
            },
            # Story为空格字符串 - 只统计Epic和Feature
            {
                **sample_pytest_case_data,
                "case_id": "TC-007",
                "epic": "用户管理",
                "feature": "用户注册",
                "story": "   ",
                "title": "Story为空格的用例"
            },
            # 另一个正常的Epic，用于验证多Epic统计
            {
                **sample_pytest_case_data,
                "case_id": "TC-008",
                "epic": "订单管理",
                "feature": "",
                "story": "",
                "title": "只有Epic的用例"
            }
        ]
        
        # 批量创建测试用例
        batch_data = PytestCaseBatchCreate(
            cases=[PytestCaseCreate(**case_data) for case_data in test_cases]
        )
        service.create_cases(batch_data)
        
        # 获取类别统计
        result = service.get_category_stats()
        
        # 验证总体统计
        # 应该有5个有效用例（TC-001, TC-004, TC-005, TC-006, TC-007, TC-008）
        assert result.total_cases == 6
        assert result.total_epics == 2  # "用户管理" 和 "订单管理"
        assert result.total_features == 1  # 只有"用户注册"这一个有效的Feature
        assert result.total_stories == 1  # 只有"邮箱注册"这一个有效的Story
        
        # 验证Epic列表
        assert len(result.epics) == 2
        
        # 找到"用户管理" Epic
        user_epic = next((epic for epic in result.epics if epic.name == "用户管理"), None)
        assert user_epic is not None
        # 应该包含5个用例：TC-001, TC-004, TC-005, TC-006, TC-007
        assert user_epic.case_count == 5
        assert len(user_epic.features) == 1  # 只有"用户注册"这一个Feature
        
        # 验证"用户注册" Feature
        register_feature = user_epic.features[0]
        assert register_feature.name == "用户注册"
        # 应该包含3个用例：TC-001, TC-006, TC-007
        assert register_feature.case_count == 3
        assert len(register_feature.stories) == 1  # 只有"邮箱注册"这一个Story
        
        # 验证"邮箱注册" Story
        email_story = register_feature.stories[0]
        assert email_story.name == "邮箱注册"
        # 只有TC-001这一个用例
        assert email_story.case_count == 1
        
        # 找到"订单管理" Epic
        order_epic = next((epic for epic in result.epics if epic.name == "订单管理"), None)
        assert order_epic is not None
        assert order_epic.case_count == 1  # 只有TC-008
        assert len(order_epic.features) == 0  # 没有Feature

    def test_get_category_stats_all_empty_epics(self, db_session, sample_pytest_case_data):
        """测试所有用例的Epic都为空的情况"""
        service = PytestCaseService(db_session)
        
        # 创建Epic都为空的测试用例
        test_cases = [
            {
                **sample_pytest_case_data,
                "case_id": "TC-001",
                "epic": "",
                "feature": "用户注册",
                "story": "邮箱注册",
                "title": "Epic为空的用例1"
            },
            {
                **sample_pytest_case_data,
                "case_id": "TC-002",
                "epic": "   ",
                "feature": "用户登录",
                "story": "密码登录",
                "title": "Epic为空格的用例2"
            }
        ]
        
        # 批量创建测试用例
        batch_data = PytestCaseBatchCreate(
            cases=[PytestCaseCreate(**case_data) for case_data in test_cases]
        )
        service.create_cases(batch_data)
        
        # 获取类别统计
        result = service.get_category_stats()
        
        # 验证所有统计都为0
        assert result.total_cases == 0
        assert result.total_epics == 0
        assert result.total_features == 0
        assert result.total_stories == 0
        assert len(result.epics) == 0

    def test_get_category_stats_only_epics(self, db_session, sample_pytest_case_data):
        """测试只有Epic信息的用例统计"""
        service = PytestCaseService(db_session)
        
        # 创建只有Epic的测试用例
        test_cases = [
            {
                **sample_pytest_case_data,
                "case_id": "TC-001",
                "epic": "用户管理",
                "feature": "",
                "story": "",
                "title": "只有Epic的用例1"
            },
            {
                **sample_pytest_case_data,
                "case_id": "TC-002",
                "epic": "用户管理",
                "feature": "   ",
                "story": "   ",
                "title": "只有Epic的用例2"
            },
            {
                **sample_pytest_case_data,
                "case_id": "TC-003",
                "epic": "订单管理",
                "feature": "",
                "story": "",
                "title": "只有Epic的用例3"
            }
        ]
        
        # 批量创建测试用例
        batch_data = PytestCaseBatchCreate(
            cases=[PytestCaseCreate(**case_data) for case_data in test_cases]
        )
        service.create_cases(batch_data)
        
        # 获取类别统计
        result = service.get_category_stats()
        
        # 验证统计结果
        assert result.total_cases == 3
        assert result.total_epics == 2  # "用户管理" 和 "订单管理"
        assert result.total_features == 0  # 没有有效的Feature
        assert result.total_stories == 0  # 没有有效的Story
        
        # 验证Epic列表
        assert len(result.epics) == 2
        
        # 验证每个Epic的数据
        for epic in result.epics:
            if epic.name == "用户管理":
                assert epic.case_count == 2
                assert len(epic.features) == 0
            elif epic.name == "订单管理":
                assert epic.case_count == 1
                assert len(epic.features) == 0 