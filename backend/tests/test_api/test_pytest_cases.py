import pytest
import json


class TestPytestCasesAPI:
    """测试PytestCases API接口"""
    
    def test_create_single_case(self, client, sample_pytest_case_data):
        """测试创建单个用例"""
        response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert "1 cases created successfully" in data["message"]
        assert data["data"]["created_count"] == 1
        assert data["data"]["failed_count"] == 0

    def test_create_multiple_cases(self, client, sample_pytest_case_data):
        """测试批量创建用例"""
        case_data_1 = sample_pytest_case_data.copy()
        case_data_2 = sample_pytest_case_data.copy()
        case_data_2["case_id"] = "TC-002"
        case_data_2["title"] = "Test logout functionality"
        
        response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [case_data_1, case_data_2]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["data"]["created_count"] == 2
        assert data["data"]["failed_count"] == 0

    def test_create_duplicate_case(self, client, sample_pytest_case_data):
        """测试创建重复用例"""
        # 先创建一个用例
        client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        
        # 再次创建相同的用例
        response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["created_count"] == 0
        assert data["data"]["failed_count"] == 1

    def test_query_all_cases(self, client, sample_pytest_case_data):
        """测试查询所有用例"""
        # 先创建一个用例
        client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        
        # 查询所有用例
        response = client.post(
            "/api/v1/pytest_cases/query",
            json={}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["data"]["total"] == 1
        assert len(data["data"]["items"]) == 1
        assert data["data"]["items"][0]["case_id"] == "TC-001"

    def test_query_single_case(self, client, sample_pytest_case_data):
        """测试查询单个用例"""
        # 先创建一个用例
        create_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        case_id = create_response.json()["data"]["created_items"][0]["id"]
        
        # 查询单个用例
        response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"id": case_id}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["data"]["case_id"] == "TC-001"

    def test_query_with_filter(self, client, sample_pytest_case_data):
        """测试带过滤条件的查询"""
        # 创建两个不同优先级的用例
        case_data_1 = sample_pytest_case_data.copy()
        case_data_1["priority"] = "high"
        
        case_data_2 = sample_pytest_case_data.copy()
        case_data_2["case_id"] = "TC-002"
        case_data_2["priority"] = "low"
        
        client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [case_data_1, case_data_2]}
        )
        
        # 查询高优先级用例
        response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"priority": "high"}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["total"] == 1
        assert data["data"]["items"][0]["priority"] == "high"

    def test_query_with_pagination(self, client, sample_pytest_case_data):
        """测试分页查询"""
        # 创建3个用例
        cases = []
        for i in range(3):
            case_data = sample_pytest_case_data.copy()
            case_data["case_id"] = f"TC-00{i+1}"
            cases.append(case_data)
        
        client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": cases}
        )
        
        # 分页查询，每页2条
        response = client.post(
            "/api/v1/pytest_cases/query",
            json={"page": 1, "limit": 2}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["total"] == 3
        assert len(data["data"]["items"]) == 2

    def test_update_case(self, client, sample_pytest_case_data):
        """测试更新用例"""
        # 先创建一个用例
        create_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        case_id = create_response.json()["data"]["created_items"][0]["id"]
        
        # 更新用例
        response = client.post(
            "/api/v1/pytest_cases/update",
            json={
                "id": case_id,
                "updates": {
                    "title": "Updated title",
                    "priority": "medium"
                }
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["message"] == "Case updated"
        assert data["data"]["title"] == "Updated title"
        assert data["data"]["priority"] == "medium"

    def test_update_nonexistent_case(self, client):
        """测试更新不存在的用例"""
        response = client.post(
            "/api/v1/pytest_cases/update",
            json={
                "id": 999,
                "updates": {"title": "New title"}
            }
        )
        
        assert response.status_code == 404
        assert "Case not found" in response.json()["detail"]

    def test_delete_case(self, client, sample_pytest_case_data):
        """测试删除用例"""
        # 先创建一个用例
        create_response = client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [sample_pytest_case_data]}
        )
        case_id = create_response.json()["data"]["created_items"][0]["id"]
        
        # 删除用例
        response = client.post(
            "/api/v1/pytest_cases/delete",
            json={"id": case_id}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["message"] == "Case deleted"

    def test_delete_nonexistent_case(self, client):
        """测试删除不存在的用例"""
        response = client.post(
            "/api/v1/pytest_cases/delete",
            json={"id": 999}
        )
        
        assert response.status_code == 404
        assert "Case not found" in response.json()["detail"]

    def test_query_nonexistent_case(self, client):
        """测试查询不存在的用例"""
        response = client.post(
            "/api/v1/pytest_cases/query",
            json={"filter": {"id": 999}}
        )
        
        assert response.status_code == 404
        assert "Case not found" in response.json()["detail"]

    def test_create_invalid_data(self, client):
        """测试创建无效数据"""
        invalid_data = {
            "cases": [{
                "branch": "main",
                # 缺少必要字段
            }]
        }
        
        response = client.post(
            "/api/v1/pytest_cases/create",
            json=invalid_data
        )
        
        assert response.status_code == 422  # 验证错误

    def test_query_with_sort(self, client, sample_pytest_case_data):
        """测试排序查询"""
        # 创建两个用例，有不同的case_id
        case_data_1 = sample_pytest_case_data.copy()
        case_data_1["case_id"] = "TC-001"
        
        case_data_2 = sample_pytest_case_data.copy()
        case_data_2["case_id"] = "TC-002"
        
        client.post(
            "/api/v1/pytest_cases/create",
            json={"cases": [case_data_1, case_data_2]}
        )
        
        # 按case_id降序排列
        response = client.post(
            "/api/v1/pytest_cases/query",
            json={"sort": {"case_id": "desc"}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert len(data["data"]["items"]) == 2
        # 第一个应该是TC-002
        assert data["data"]["items"][0]["case_id"] == "TC-002" 