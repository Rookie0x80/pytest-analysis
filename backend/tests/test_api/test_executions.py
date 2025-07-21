import pytest
import json


class TestExecutionsAPI:
    """测试Executions API接口"""
    
    def test_create_single_execution(self, client, sample_execution_data):
        """测试创建单个执行记录"""
        response = client.post(
            "/api/v1/executions/create",
            json={"executions": [sample_execution_data]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert "1 executions created successfully" in data["message"]
        assert data["data"]["created_count"] == 1
        assert data["data"]["failed_count"] == 0

    def test_create_multiple_executions(self, client, sample_execution_data):
        """测试批量创建执行记录"""
        exec_data_1 = sample_execution_data.copy()
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "./case/test_logout.py::TestAuth::test_logout"
        exec_data_2["status"] = "failed"
        
        response = client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["data"]["created_count"] == 2
        assert data["data"]["failed_count"] == 0

    def test_query_all_executions(self, client, sample_execution_data):
        """测试查询所有执行记录"""
        # 先创建一个执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": [sample_execution_data]}
        )
        
        # 查询所有执行记录
        response = client.post(
            "/api/v1/executions/query",
            json={}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["data"]["total"] == 1
        assert len(data["data"]["items"]) == 1
        assert data["data"]["items"][0]["status"] == "passed"

    def test_query_single_execution(self, client, sample_execution_data):
        """测试查询单个执行记录"""
        # 先创建一个执行记录
        create_response = client.post(
            "/api/v1/executions/create",
            json={"executions": [sample_execution_data]}
        )
        execution_id = create_response.json()["data"]["created_items"][0]["id"]
        
        # 查询单个执行记录
        response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"id": execution_id}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["data"]["status"] == "passed"

    def test_query_with_filter(self, client, sample_execution_data):
        """测试带过滤条件的查询"""
        # 创建两个不同状态的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["status"] = "passed"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "./case/test_logout.py::TestAuth::test_logout"
        exec_data_2["status"] = "failed"
        
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2]}
        )
        
        # 查询失败的执行记录
        response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"status": "failed"}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["total"] == 1
        assert data["data"]["items"][0]["status"] == "failed"

    def test_query_with_pagination(self, client, sample_execution_data):
        """测试分页查询"""
        # 创建3个执行记录
        executions = []
        for i in range(3):
            exec_data = sample_execution_data.copy()
            exec_data["pytest_case_id"] = f"./case/test_{i}.py::TestCase::test_method"
            executions.append(exec_data)
        
        client.post(
            "/api/v1/executions/create",
            json={"executions": executions}
        )
        
        # 分页查询，每页2条
        response = client.post(
            "/api/v1/executions/query",
            json={"page": 1, "limit": 2}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["total"] == 3
        assert len(data["data"]["items"]) == 2

    def test_update_execution(self, client, sample_execution_data):
        """测试更新执行记录"""
        # 先创建一个执行记录
        create_response = client.post(
            "/api/v1/executions/create",
            json={"executions": [sample_execution_data]}
        )
        execution_id = create_response.json()["data"]["created_items"][0]["id"]
        
        # 更新执行记录
        response = client.post(
            "/api/v1/executions/update",
            json={
                "id": execution_id,
                "updates": {
                    "status": "failed",
                    "duration": 450.0
                }
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["message"] == "Execution updated"
        assert data["data"]["status"] == "failed"
        assert data["data"]["duration"] == 450.0

    def test_update_nonexistent_execution(self, client):
        """测试更新不存在的执行记录"""
        response = client.post(
            "/api/v1/executions/update",
            json={
                "id": 999,
                "updates": {"status": "failed"}
            }
        )
        
        assert response.status_code == 404
        assert "Execution not found" in response.json()["detail"]

    def test_delete_execution(self, client, sample_execution_data):
        """测试删除执行记录"""
        # 先创建一个执行记录
        create_response = client.post(
            "/api/v1/executions/create",
            json={"executions": [sample_execution_data]}
        )
        execution_id = create_response.json()["data"]["created_items"][0]["id"]
        
        # 删除执行记录
        response = client.post(
            "/api/v1/executions/delete",
            json={"id": execution_id}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["message"] == "Execution deleted"

    def test_delete_nonexistent_execution(self, client):
        """测试删除不存在的执行记录"""
        response = client.post(
            "/api/v1/executions/delete",
            json={"id": 999}
        )
        
        assert response.status_code == 404
        assert "Execution not found" in response.json()["detail"]

    def test_query_nonexistent_execution(self, client):
        """测试查询不存在的执行记录"""
        response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"id": 999}}
        )
        
        assert response.status_code == 404
        assert "Execution not found" in response.json()["detail"]

    def test_create_invalid_data(self, client):
        """测试创建无效数据"""
        invalid_data = {
            "executions": [{
                "pytest_case_id": "./test.py::test_func",
                # 缺少必要字段
            }]
        }
        
        response = client.post(
            "/api/v1/executions/create",
            json=invalid_data
        )
        
        assert response.status_code == 422  # 验证错误

    def test_create_execution_with_minimal_data(self, client):
        """测试创建包含最少必要字段的执行记录"""
        minimal_data = {
            "pytest_case_id": "./test_minimal.py::test_function",
            "task_name": "最小API测试",
            "status": "passed",
            "start_time": "2023-10-01T10:00:00"
        }
        
        response = client.post(
            "/api/v1/executions/create",
            json={"executions": [minimal_data]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["created_count"] == 1
        assert data["data"]["created_items"][0]["end_time"] is None
        assert data["data"]["created_items"][0]["duration"] is None

    def test_query_with_sort(self, client, sample_execution_data):
        """测试排序查询"""
        # 创建两个不同时间的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["start_time"] = "2023-10-01T10:00:00"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "./case/test_logout.py::TestAuth::test_logout"
        exec_data_2["start_time"] = "2023-10-01T11:00:00"
        
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2]}
        )
        
        # 按开始时间降序排列
        response = client.post(
            "/api/v1/executions/query",
            json={"sort": {"start_time": "desc"}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert len(data["data"]["items"]) == 2
        # 第一个应该是11点的记录
        assert "11:00:00" in data["data"]["items"][0]["start_time"]

    def test_query_by_pytest_case_id(self, client, sample_execution_data):
        """测试按pytest_case_id查询"""
        # 创建两个不同用例的执行记录
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["pytest_case_id"] = "./case/test_login.py::TestAuth::test_login"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "./case/test_logout.py::TestAuth::test_logout"
        
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2]}
        )
        
        # 查询特定用例的执行记录
        response = client.post(
            "/api/v1/executions/query",
            json={"filter": {"pytest_case_id": "./case/test_login.py::TestAuth::test_login"}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["total"] == 1
        assert data["data"]["items"][0]["pytest_case_id"] == "./case/test_login.py::TestAuth::test_login" 