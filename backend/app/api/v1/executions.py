from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any

from ...core.database import get_db
from ...schemas.common import ResponseModel, QueryFilter
from ...schemas.execution import (
    ExecutionBatchCreate, ExecutionUpdate, ExecutionDelete, ExecutionStatsResponse,
    TaskGroupResponse, TaskGroupStatsResponse
)
from ...services.execution_service import ExecutionService

router = APIRouter(prefix="/executions", tags=["executions"])


@router.post("/create", response_model=ResponseModel)
async def create_executions(
    batch_data: ExecutionBatchCreate,
    db: Session = Depends(get_db)
):
    """创建执行记录（支持批量）"""
    try:
        service = ExecutionService(db)
        result = service.create_executions(batch_data)
        
        if result.failed_count > 0:
            message = f"{result.created_count} executions created, {result.failed_count} failed"
        else:
            message = f"{result.created_count} executions created successfully"
        
        return ResponseModel(
            status="success",
            message=message,
            data=result.model_dump()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/query", response_model=ResponseModel)
async def query_executions(
    query_filter: QueryFilter,
    db: Session = Depends(get_db)
):
    """查询执行记录"""
    try:
        service = ExecutionService(db)
        result = service.query_executions(query_filter)
        
        # 判断是单条查询还是列表查询
        if query_filter.filter and "id" in query_filter.filter:
            # 单条查询
            if result.items:
                return ResponseModel(
                    status="success",
                    data=result.items[0]
                )
            else:
                raise HTTPException(status_code=404, detail="Execution not found")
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


@router.post("/update", response_model=ResponseModel)
async def update_execution(
    update_data: ExecutionUpdate,
    db: Session = Depends(get_db)
):
    """更新执行记录"""
    try:
        service = ExecutionService(db)
        result = service.update_execution(update_data.id, update_data.updates)
        
        if result is None:
            raise HTTPException(status_code=404, detail="Execution not found")
        
        return ResponseModel(
            status="success",
            message="Execution updated",
            data=result
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/delete", response_model=ResponseModel)
async def delete_execution(
    delete_data: ExecutionDelete,
    db: Session = Depends(get_db)
):
    """删除执行记录"""
    try:
        service = ExecutionService(db)
        success = service.delete_execution(delete_data.id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Execution not found")
        
        return ResponseModel(
            status="success",
            message="Execution deleted"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats", response_model=ResponseModel)
async def stats_executions(db: Session = Depends(get_db)):
    """获取执行记录统计信息"""
    try:
        service = ExecutionService(db)
        stats = service.stats_executions()
        return ResponseModel(
            status="success",
            message="Stats fetched successfully",
            data=ExecutionStatsResponse(**stats).model_dump()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/task-groups", response_model=ResponseModel)
async def query_task_groups(
    query_filter: QueryFilter,
    db: Session = Depends(get_db)
):
    """按任务分组查询执行记录"""
    try:
        service = ExecutionService(db)
        result = service.query_task_groups(query_filter)
        
        return ResponseModel(
            status="success",
            message="Task groups query successful",
            data=TaskGroupResponse(**result).model_dump()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/task-groups/stats", response_model=ResponseModel)
async def stats_task_groups(db: Session = Depends(get_db)):
    """获取任务分组统计信息"""
    try:
        service = ExecutionService(db)
        stats = service.stats_task_groups()
        return ResponseModel(
            status="success",
            message="Task groups stats fetched successfully",
            data=TaskGroupStatsResponse(**stats).model_dump()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) 