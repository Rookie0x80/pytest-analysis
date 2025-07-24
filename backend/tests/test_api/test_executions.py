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

    def test_task_groups_query_basic(self, client, sample_execution_data):
        """测试基本任务分组查询"""
        # 创建测试数据 - 同一任务不同用例
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["status"] = "passed"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["status"] = "failed"
        exec_data_2["devops_url"] = "http://devops1.com"
        
        # 创建执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2]}
        )
        
        # 查询任务分组
        response = client.post(
            "/api/v1/executions/task-groups",
            json={}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert "data" in data
        assert "total" in data["data"]
        assert "items" in data["data"]
        
        # 验证分组结果
        if data["data"]["total"] > 0:
            group = data["data"]["items"][0]
            assert "task_name" in group
            assert "devops_url" in group
            assert "case_count" in group
            assert "start_time" in group
            assert "failed_count" in group
            assert "success_rate" in group

    def test_task_groups_query_multiple_groups(self, client, sample_execution_data):
        """测试多任务分组查询"""
        # 创建不同任务的测试数据
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "任务A"
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["status"] = "passed"
        exec_data_1["report_url"] = "http://report1.com"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "任务A"
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["status"] = "failed"
        exec_data_2["report_url"] = "http://report1.com"
        exec_data_2["devops_url"] = "http://devops1.com"
        
        exec_data_3 = sample_execution_data.copy()
        exec_data_3["task_name"] = "任务B"
        exec_data_3["pytest_case_id"] = "test_case_3"
        exec_data_3["status"] = "passed"
        exec_data_3["report_url"] = "http://report2.com"
        exec_data_3["devops_url"] = "http://devops2.com"
        
        # 创建执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2, exec_data_3]}
        )
        
        # 查询任务分组
        response = client.post(
            "/api/v1/executions/task-groups",
            json={}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["data"]["total"] >= 2  # 至少有2个分组
        
        # 验证分组数据
        groups = data["data"]["items"]
        task_a_group = next((g for g in groups if g["task_name"] == "任务A"), None)
        task_b_group = next((g for g in groups if g["task_name"] == "任务B"), None)
        
        if task_a_group:
            assert task_a_group["case_count"] == 2
            assert task_a_group["failed_count"] == 1
            assert task_a_group["success_rate"] == 50.0
            assert task_a_group["devops_url"] == "http://devops1.com"
            
        if task_b_group:
            assert task_b_group["case_count"] == 1
            assert task_b_group["failed_count"] == 0
            assert task_b_group["success_rate"] == 100.0
            assert task_b_group["devops_url"] == "http://devops2.com"

    def test_task_groups_query_with_pagination(self, client, sample_execution_data):
        """测试任务分组查询分页功能"""
        # 创建多个不同任务的数据
        executions = []
        for i in range(5):
            exec_data = sample_execution_data.copy()
            exec_data["task_name"] = f"任务{i}"
            exec_data["pytest_case_id"] = f"test_case_{i}"
            exec_data["report_url"] = f"http://report{i}.com"
            exec_data["devops_url"] = f"http://devops{i}.com"
            executions.append(exec_data)
        
        # 创建执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": executions}
        )
        
        # 查询第一页（每页2条）
        response = client.post(
            "/api/v1/executions/task-groups",
            json={"page": 1, "limit": 2}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert len(data["data"]["items"]) <= 2
        assert data["data"]["total"] >= 5

    def test_task_groups_query_with_filter(self, client, sample_execution_data):
        """测试任务分组查询过滤功能"""
        # 创建测试数据
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "测试任务"
        exec_data_1["status"] = "passed"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "其他任务"
        exec_data_2["status"] = "failed"
        exec_data_2["devops_url"] = "http://devops2.com"
        
        # 创建执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2]}
        )
        
        # 按任务名称过滤
        response = client.post(
            "/api/v1/executions/task-groups",
            json={"filter": {"task_name": "测试任务"}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        
        # 验证过滤结果
        if data["data"]["total"] > 0:
            groups = data["data"]["items"]
            for group in groups:
                assert group["task_name"] == "测试任务"

    def test_task_groups_query_with_sort(self, client, sample_execution_data):
        """测试任务分组查询排序功能"""
        # 创建不同用例数量的任务
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "任务A"
        exec_data_1["pytest_case_id"] = "test_case_1"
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
        
        # 创建执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2, exec_data_3]}
        )
        
        # 按用例数量降序排序
        response = client.post(
            "/api/v1/executions/task-groups",
            json={"sort": {"case_count": "desc"}}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        
        # 验证排序结果
        if len(data["data"]["items"]) >= 2:
            items = data["data"]["items"]
            # 第一个应该是用例数量最多的
            assert items[0]["case_count"] >= items[1]["case_count"] 

    def test_task_groups_stats(self, client, sample_execution_data):
        """测试任务分组统计接口"""
        # 创建测试数据 - 不同任务和状态
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "任务A"
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["status"] = "passed"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "任务A"
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["status"] = "failed"
        exec_data_2["devops_url"] = "http://devops1.com"
        
        exec_data_3 = sample_execution_data.copy()
        exec_data_3["task_name"] = "任务B"
        exec_data_3["pytest_case_id"] = "test_case_3"
        exec_data_3["status"] = "passed"
        exec_data_3["devops_url"] = "http://devops2.com"
        
        # 创建执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2, exec_data_3]}
        )
        
        # 获取任务分组统计
        response = client.get("/api/v1/executions/task-groups/stats")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert "data" in data
        
        stats = data["data"]
        assert "total_tasks" in stats
        assert "total_cases" in stats
        assert "avg_success_rate" in stats
        assert "failed_tasks" in stats
        assert "today_tasks" in stats
        assert "avg_duration" in stats
        
        # 验证统计数据
        assert stats["total_tasks"] >= 2  # 至少有2个任务
        assert stats["total_cases"] >= 3  # 至少有3个用例
        assert stats["failed_tasks"] >= 1  # 至少有1个失败的任务
        assert 0 <= stats["avg_success_rate"] <= 100  # 成功率在0-100之间
    
    def test_task_groups_with_different_devops_url(self, client, sample_execution_data):
        """测试基于devops_url的分组逻辑"""
        # 创建相同task_name和report_url但不同devops_url的测试数据
        exec_data_1 = sample_execution_data.copy()
        exec_data_1["task_name"] = "相同任务"
        exec_data_1["pytest_case_id"] = "test_case_1"
        exec_data_1["status"] = "passed"
        exec_data_1["report_url"] = "http://report.com"
        exec_data_1["devops_url"] = "http://devops1.com"
        
        exec_data_2 = sample_execution_data.copy()
        exec_data_2["task_name"] = "相同任务"
        exec_data_2["pytest_case_id"] = "test_case_2"
        exec_data_2["status"] = "failed"
        exec_data_2["report_url"] = "http://report.com"
        exec_data_2["devops_url"] = "http://devops2.com"  # 不同的devops_url
        
        # 创建执行记录
        client.post(
            "/api/v1/executions/create",
            json={"executions": [exec_data_1, exec_data_2]}
        )
        
        # 查询任务分组
        response = client.post(
            "/api/v1/executions/task-groups",
            json={}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        
        # 验证分组结果 - 应该有两个不同的分组
        assert data["data"]["total"] == 2  # 即使task_name和report_url相同，devops_url不同应该产生2个分组
        
        groups = data["data"]["items"]
        devops_urls = [group["devops_url"] for group in groups]
        assert "http://devops1.com" in devops_urls
        assert "http://devops2.com" in devops_urls
        
        # 验证每个分组都只有一个用例
        for group in groups:
            assert group["case_count"] == 1
            assert group["task_name"] == "相同任务"
            assert group["report_url"] == "http://report.com" 