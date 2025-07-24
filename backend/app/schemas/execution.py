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


class TaskGroupItem(BaseModel):
    """任务分组项"""
    task_name: str = Field(..., description="任务名称")
    report_url: Optional[str] = Field(None, description="报告URL")
    devops_url: Optional[str] = Field(None, description="DevOps平台URL")
    case_count: int = Field(..., description="用例数量")
    start_time: datetime = Field(..., description="整体开始时间（最早）")
    end_time: Optional[datetime] = Field(None, description="整体结束时间（最晚）")
    failed_count: int = Field(..., description="失败用例数量")
    success_rate: float = Field(..., description="执行成功率(%)")


class TaskGroupResponse(BaseModel):
    """任务分组查询响应"""
    total: int = Field(..., description="总分组数")
    items: List[TaskGroupItem] = Field(..., description="分组项列表")


class TaskGroupStatsResponse(BaseModel):
    """任务分组统计响应"""
    total_tasks: int = Field(..., description="总任务数")
    total_cases: int = Field(..., description="总用例数")
    avg_success_rate: float = Field(..., description="平均成功率(%)")
    failed_tasks: int = Field(..., description="有失败的任务数")
    today_tasks: int = Field(..., description="今日执行的任务数")
    avg_duration: float = Field(..., description="平均任务执行时长(秒)") 