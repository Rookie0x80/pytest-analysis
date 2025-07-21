from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class ExecutionBase(BaseModel):
    """执行记录基础模式"""
    pytest_case_id: str = Field(..., description="关联测试用例ID")
    task_name: str = Field(..., description="任务名称")
    status: str = Field(..., description="执行状态")
    start_time: datetime = Field(..., description="开始时间")
    end_time: Optional[datetime] = Field(None, description="结束时间")
    duration: Optional[float] = Field(None, description="执行时长(秒)")
    report_url: Optional[str] = Field(None, description="报告URL")
    devops_url: Optional[str] = Field(None, description="DevOps平台URL")


class ExecutionCreate(ExecutionBase):
    """创建执行记录"""
    pass


class ExecutionUpdate(BaseModel):
    """更新执行记录"""
    id: int = Field(..., description="主键ID")
    updates: dict = Field(..., description="更新字段")


class ExecutionDelete(BaseModel):
    """删除执行记录"""
    id: int = Field(..., description="主键ID")


class ExecutionBatchCreate(BaseModel):
    """批量创建执行记录"""
    executions: List[ExecutionCreate] = Field(..., description="执行记录列表")


class ExecutionResponse(ExecutionBase):
    """执行记录响应"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True 


class ExecutionStatsResponse(BaseModel):
    total: int
    by_status: dict
    success_rate: float
    avg_duration: float
    today_count: int 