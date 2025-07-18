from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class PytestCaseBase(BaseModel):
    """测试用例基础模式"""
    branch: str = Field(..., description="分支")
    case_id: str = Field(..., description="用例ID") 
    priority: str = Field(..., description="优先级")
    title: str = Field(..., description="用例标题")
    description: str = Field(..., description="用例描述")
    author: str = Field(..., description="作者")
    marks: List[str] = Field(default=[], description="标记数组")
    epic: str = Field(..., description="一级目录名")
    feature: str = Field(..., description="二级目录")
    story: str = Field(..., description="三级目录")
    tp_ids: List[str] = Field(default=[], description="TP平台ID数组")
    tp_desc: str = Field(..., description="TP平台描述")
    tp_title: str = Field(..., description="TP平台标题")


class PytestCaseCreate(PytestCaseBase):
    """创建测试用例"""
    pass


class PytestCaseUpdate(BaseModel):
    """更新测试用例"""
    id: int = Field(..., description="主键ID")
    updates: dict = Field(..., description="更新字段")


class PytestCaseDelete(BaseModel):
    """删除测试用例"""
    id: int = Field(..., description="主键ID")


class PytestCaseBatchCreate(BaseModel):
    """批量创建测试用例"""
    cases: List[PytestCaseCreate] = Field(..., description="用例列表")


class PytestCaseResponse(PytestCaseBase):
    """测试用例响应"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True 