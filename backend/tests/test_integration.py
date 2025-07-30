import pytest
from datetime import datetime


class TestIntegration:
    """集成测试 - 测试完整的工作流程"""

    def test_complete_workflow(self, client, sample_pytest_case_data, sample_execution_data):
        """测试完整的用例分析工作流程"""
        
        # 1. 创建测试用例
        create_case_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        assert create_case_response.status_code == 200
        case_data = create_case_response.json()
        case_id = case_data["data"]["created_items"][0]["id"]
        
        # 2. 查询创建的用例
        query_case_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"id": case_id}}
        )
        assert query_case_response.status_code == 200
        assert query_case_response.json()["data"]["case_id"] == "TC-001"
        
        # 3. 创建执行记录
        create_exec_response = client.post(
            "/api/v1/executions/create",
            json={"executions": [sample_execution_data]}
        )
        assert create_exec_response.status_code == 200
        exec_data = create_exec_response.json()
        exec_id = exec_data["data"]["created_items"][0]["id"]
        
        # 4. 查询执行记录
        query_exec_response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"id": exec_id}}
        )
        assert query_exec_response.status_code == 200
        assert query_exec_response.json()["data"]["status"] == "passed"
        
        # 5. 更新用例信息
        update_case_response = client.post(
            "/api/v1/pytest_cases/update",
            json={
                "id": case_id,
                "updates": {"priority": "critical"}
            }
        )
        assert update_case_response.status_code == 200
        assert update_case_response.json()["data"]["priority"] == "critical"
        
        # 6. 更新执行记录
        update_exec_response = client.post(
            "/api/v1/executions/update",
            json={
                "id": exec_id,
                "updates": {"status": "failed", "duration": 450.0}
            }
        )
        assert update_exec_response.status_code == 200
        updated_exec = update_exec_response.json()["data"]
        assert updated_exec["status"] == "failed"
        assert updated_exec["duration"] == 450.0

    def test_batch_operations(self, client, sample_pytest_case_data, sample_execution_data):
        """测试批量操作的完整流程"""
        
        # 1. 批量创建多个用例
        cases = []
        for i in range(5):
            case_data = sample_pytest_case_data.copy()
            case_data["case_id"] = f"TC-{i+1:03d}"
            case_data["title"] = f"Test case {i+1}"
            cases.append(case_data)
        
        batch_create_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": cases}
        )
        assert batch_create_response.status_code == 200
        batch_data = batch_create_response.json()
        assert batch_data["data"]["created_count"] == 5
        
        # 2. 分页查询用例
        page1_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"page": 1, "limit": 3}
        )
        assert page1_response.status_code == 200
        page1_data = page1_response.json()["data"]
        assert page1_data["total"] == 5
        assert len(page1_data["items"]) == 3
        
        page2_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"page": 2, "limit": 3}
        )
        assert page2_response.status_code == 200
        page2_data = page2_response.json()["data"]
        assert len(page2_data["items"]) == 2
        
        # 3. 批量创建执行记录
        executions = []
        for i in range(5):
            exec_data = sample_execution_data.copy()
            exec_data["pytest_case_id"] = f"./case/test_{i+1}.py::TestCase::test_method"
            exec_data["status"] = "passed" if i % 2 == 0 else "failed"
            executions.append(exec_data)
        
        batch_exec_response = client.post(
            "/api/v1/executions/create",
            json={"executions": executions}
        )
        assert batch_exec_response.status_code == 200
        exec_batch_data = batch_exec_response.json()
        assert exec_batch_data["data"]["created_count"] == 5
        
        # 4. 按状态查询执行记录
        passed_response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"status": "passed"}}
        )
        assert passed_response.status_code == 200
        passed_data = passed_response.json()["data"]
        assert passed_data["total"] == 3  # 索引0,2,4为passed
        
        failed_response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"status": "failed"}}
        )
        assert failed_response.status_code == 200
        failed_data = failed_response.json()["data"]
        assert failed_data["total"] == 2  # 索引1,3为failed

    def test_error_handling_workflow(self, client, sample_pytest_case_data):
        """测试错误处理工作流程"""
        
        # 1. 创建用例
        create_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        assert create_response.status_code == 200
        case_id = create_response.json()["data"]["created_items"][0]["id"]
        
        # 2. 尝试创建重复用例
        duplicate_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        assert duplicate_response.status_code == 200
        duplicate_data = duplicate_response.json()
        assert duplicate_data["data"]["created_count"] == 0
        assert duplicate_data["data"]["failed_count"] == 1
        
        # 3. 尝试查询不存在的用例
        not_found_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"id": 99999}}
        )
        assert not_found_response.status_code == 404
        
        # 4. 尝试更新不存在的用例
        update_not_found_response = client.post(
            "/api/v1/pytest_cases/update",
            json={"id": 99999, "updates": {"title": "New title"}}
        )
        assert update_not_found_response.status_code == 404
        
        # 5. 尝试删除不存在的用例
        delete_not_found_response = client.post(
            "/api/v1/pytest_cases/delete",
            json={"id": 99999}
        )
        assert delete_not_found_response.status_code == 404
        
        # 6. 创建无效数据
        invalid_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [{"branch": "main"}]}  # 缺少必要字段
        )
        assert invalid_response.status_code == 422

    def test_search_and_filter_workflow(self, client, sample_pytest_case_data, sample_execution_data):
        """测试搜索和过滤工作流程"""
        
        # 1. 创建不同类型的用例
        test_cases = [
            {**sample_pytest_case_data, "case_id": "TC-001", "priority": "high", "epic": "Authentication", "title": "用户登录功能测试", "author": "张三"},
            {**sample_pytest_case_data, "case_id": "TC-002", "priority": "medium", "epic": "Authorization", "title": "权限验证测试", "author": "李四"},
            {**sample_pytest_case_data, "case_id": "TC-003", "priority": "low", "epic": "Authentication", "title": "密码重置功能", "author": "张三"},
            {**sample_pytest_case_data, "case_id": "TC-004", "priority": "high", "epic": "Payment", "title": "支付流程测试", "author": "王五"},
        ]
        
        client.post("/api/v1/pytest_cases/create", json={"cases": test_cases})
        
        # 2. 按优先级过滤
        high_priority_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"priority": "high"}}
        )
        assert high_priority_response.status_code == 200
        high_priority_data = high_priority_response.json()["data"]
        assert high_priority_data["total"] == 2
        
        # 3. 按Epic过滤
        auth_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"epic": "Authentication"}}
        )
        assert auth_response.status_code == 200
        auth_data = auth_response.json()["data"]
        assert auth_data["total"] == 2
        
        # 4. 关键词搜索测试
        # 按标题关键词搜索
        keyword_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"keyword": "登录"}}
        )
        assert keyword_response.status_code == 200
        keyword_data = keyword_response.json()["data"]
        assert keyword_data["total"] == 1
        assert "登录" in keyword_data["items"][0]["title"]
        
        # 按作者关键词搜索
        author_keyword_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"keyword": "张三"}}
        )
        assert author_keyword_response.status_code == 200
        author_keyword_data = author_keyword_response.json()["data"]
        assert author_keyword_data["total"] == 2
        
        # 按用例ID关键词搜索
        case_id_keyword_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"keyword": "TC-001"}}
        )
        assert case_id_keyword_response.status_code == 200
        case_id_keyword_data = case_id_keyword_response.json()["data"]
        assert case_id_keyword_data["total"] == 1
        assert case_id_keyword_data["items"][0]["case_id"] == "TC-001"
        
        # 组合搜索：关键词+筛选条件
        combined_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"keyword": "测试", "epic": "Authentication"}}
        )
        assert combined_response.status_code == 200
        combined_data = combined_response.json()["data"]
        assert combined_data["total"] == 1  # Authentication类别中包含"测试"的用例只有一个
        
        # 5. 创建不同状态的执行记录
        executions = [
            {**sample_execution_data, "pytest_case_id": "TC-001", "status": "passed"},
            {**sample_execution_data, "pytest_case_id": "TC-002", "status": "failed"},
            {**sample_execution_data, "pytest_case_id": "TC-003", "status": "passed"},
            {**sample_execution_data, "pytest_case_id": "TC-004", "status": "skipped"},
        ]
        
        client.post("/api/v1/executions/create", json={"executions": executions})
        
        # 6. 按状态过滤执行记录
        passed_exec_response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"status": "passed"}}
        )
        assert passed_exec_response.status_code == 200
        passed_exec_data = passed_exec_response.json()["data"]
        assert passed_exec_data["total"] == 2
        
        # 7. 排序测试
        sorted_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"sort": {"case_id": "desc"}}
        )
        assert sorted_response.status_code == 200
        sorted_data = sorted_response.json()["data"]
        case_ids = [item["case_id"] for item in sorted_data["items"]]
        assert case_ids == ["TC-004", "TC-003", "TC-002", "TC-001"]

    def test_crud_lifecycle(self, client, sample_pytest_case_data, sample_execution_data):
        """测试完整的CRUD生命周期"""
        
        # CREATE - 创建资源
        create_case_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        case_id = create_case_response.json()["data"]["created_items"][0]["id"]
        
        create_exec_response = client.post(
            "/api/v1/executions/create",
            json={"executions": [sample_execution_data]}
        )
        exec_id = create_exec_response.json()["data"]["created_items"][0]["id"]
        
        # READ - 读取资源
        read_case_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"id": case_id}}
        )
        assert read_case_response.status_code == 200
        
        read_exec_response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"id": exec_id}}
        )
        assert read_exec_response.status_code == 200
        
        # UPDATE - 更新资源
        update_case_response = client.post(
            "/api/v1/pytest_cases/update",
            json={"id": case_id, "updates": {"title": "Updated Test Case"}}
        )
        assert update_case_response.status_code == 200
        assert update_case_response.json()["data"]["title"] == "Updated Test Case"
        
        update_exec_response = client.post(
            "/api/v1/executions/update",
            json={"id": exec_id, "updates": {"status": "failed"}}
        )
        assert update_exec_response.status_code == 200
        assert update_exec_response.json()["data"]["status"] == "failed"
        
        # DELETE - 删除资源
        delete_exec_response = client.post(
            "/api/v1/executions/delete",
            json={"id": exec_id}
        )
        assert delete_exec_response.status_code == 200
        
        delete_case_response = client.post(
            "/api/v1/pytest_cases/delete",
            json={"id": case_id}
        )
        assert delete_case_response.status_code == 200
        
        # 验证删除
        verify_case_response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"id": case_id}}
        )
        assert verify_case_response.status_code == 404
        
        verify_exec_response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"id": exec_id}}
        )
        assert verify_exec_response.status_code == 404 