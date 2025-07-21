import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import get_db, Base
from app.models import PytestCase, Execution


# 测试数据库配置
SQLALCHEMY_DATABASE_URL = "postgresql://pytest:asdf123.@10.74.57.39:5432/test"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL
)

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    """覆盖数据库依赖"""
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


@pytest.fixture(scope="function")
def db_session():
    """数据库会话fixture"""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    """测试客户端fixture"""
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def sample_pytest_case_data():
    """测试用例数据fixture"""
    return {
        "branch": "main",
        "case_id": "TC-001",
        "priority": "high",
        "title": "Test login functionality",
        "description": "Verify user can login with valid credentials",
        "author": "Test User",
        "marks": ["smoke", "regression"],
        "epic": "User Management",
        "feature": "Authentication",
        "story": "Login",
        "tp_ids": ["TP-001", "TP-002"],
        "tp_desc": "Test plan for login functionality",
        "tp_title": "Login Test Plan"
    }


@pytest.fixture
def sample_execution_data():
    """执行记录数据fixture"""
    return {
        "pytest_case_id": "./case/test_login.py::TestAuth::test_login",
        "task_name": "登录功能测试",
        "status": "passed",
        "start_time": "2023-10-01T10:00:00",
        "end_time": "2023-10-01T10:05:00",
        "duration": 300.5,
        "report_url": "https://report.example.com/test-123",
        "devops_url": "https://devops.example.com/build-456"
    }


@pytest.fixture
def create_test_case(db_session, sample_pytest_case_data):
    """创建测试用例的fixture"""
    test_case = PytestCase(**sample_pytest_case_data)
    db_session.add(test_case)
    db_session.commit()
    db_session.refresh(test_case)
    return test_case


@pytest.fixture
def create_test_execution(db_session, sample_execution_data):
    """创建执行记录的fixture"""
    execution = Execution(**sample_execution_data)
    db_session.add(execution)
    db_session.commit()
    db_session.refresh(execution)
    return execution 