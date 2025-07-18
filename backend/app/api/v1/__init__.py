from fastapi import APIRouter
from .pytest_cases import router as pytest_cases_router
from .executions import router as executions_router

api_router = APIRouter()

api_router.include_router(pytest_cases_router)
api_router.include_router(executions_router) 