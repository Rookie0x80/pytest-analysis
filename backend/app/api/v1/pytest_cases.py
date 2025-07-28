from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any

from ...core.database import get_db
from ...schemas.common import ResponseModel, QueryFilter
from ...schemas.pytest_case import (
    PytestCaseBatchCreate, PytestCaseUpdate, PytestCaseDelete, CategoryStatsResponse
)
from ...services.pytest_case_service import PytestCaseService

router = APIRouter(prefix="/pytest_cases", tags=["pytest_cases"])


@router.post("/create", response_model=ResponseModel)
async def create_pytest_cases(
    batch_data: PytestCaseBatchCreate,
    db: Session = Depends(get_db)
):
    """创建测试用例（支持批量）"""
    try:
        service = PytestCaseService(db)
        result = service.create_cases(batch_data)
        
        if result.failed_count > 0:
            message = f"{result.created_count} cases created, {result.failed_count} failed"
        else:
            message = f"{result.created_count} cases created successfully"
        
        return ResponseModel(
            status="success",
            message=message,
            data=result.model_dump()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/query", response_model=ResponseModel)
async def query_pytest_cases(
    query_filter: QueryFilter,
    db: Session = Depends(get_db)
):
    """查询测试用例"""
    try:
        service = PytestCaseService(db)
        result = service.query_cases(query_filter)
        
        # 判断是单条查询还是列表查询
        if query_filter.filter and "id" in query_filter.filter:
            # 单条查询
            if result.items:
                return ResponseModel(
                    status="success",
                    data=result.items[0]
                )
            else:
                raise HTTPException(status_code=404, detail="Case not found")
        else:
            # 列表查询
            return ResponseModel(
                status="success",
                message="Query successful",
                data=result.model_dump()
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/category_stats", response_model=ResponseModel)
async def get_category_stats(
    db: Session = Depends(get_db)
):
    """获取用例类别统计"""
    try:
        service = PytestCaseService(db)
        result = service.get_category_stats()
        
        return ResponseModel(
            status="success",
            message="Category statistics retrieved successfully",
            data=result.model_dump()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/update", response_model=ResponseModel)
async def update_pytest_case(
    update_data: PytestCaseUpdate,
    db: Session = Depends(get_db)
):
    """更新测试用例"""
    try:
        service = PytestCaseService(db)
        result = service.update_case(update_data.id, update_data.updates)
        
        if result is None:
            raise HTTPException(status_code=404, detail="Case not found")
        
        return ResponseModel(
            status="success",
            message="Case updated",
            data=result
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/delete", response_model=ResponseModel)
async def delete_pytest_case(
    delete_data: PytestCaseDelete,
    db: Session = Depends(get_db)
):
    """删除测试用例"""
    try:
        service = PytestCaseService(db)
        success = service.delete_case(delete_data.id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Case not found")
        
        return ResponseModel(
            status="success",
            message="Case deleted"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) 