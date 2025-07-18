from typing import Optional, List, Dict, Any, Union
from pydantic import BaseModel


class ResponseModel(BaseModel):
    """统一响应模型"""
    status: str = "success"
    message: Optional[str] = None
    data: Optional[Union[Dict[str, Any], List[Dict[str, Any]], Dict[str, Union[int, List[Dict[str, Any]]]]]] = None


class QueryFilter(BaseModel):
    """查询过滤器"""
    filter: Optional[Dict[str, Any]] = {}
    page: Optional[int] = 1
    limit: Optional[int] = 10
    sort: Optional[Dict[str, str]] = {}


class BatchCreateResponse(BaseModel):
    """批量创建响应"""
    created_count: int
    failed_count: int
    created_items: List[Dict[str, Any]]
    failed_items: List[Dict[str, Any]]


class QueryResponse(BaseModel):
    """查询响应"""
    total: int
    items: List[Dict[str, Any]] 