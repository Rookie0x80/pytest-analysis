from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from ..models.execution import Execution
from ..schemas.execution import ExecutionCreate, ExecutionBatchCreate
from ..schemas.common import QueryFilter, BatchCreateResponse, QueryResponse


class ExecutionService:
    """执行记录服务"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def create_executions(self, batch_data: ExecutionBatchCreate) -> BatchCreateResponse:
        """批量创建执行记录"""
        created_items = []
        failed_items = []
        
        for execution_data in batch_data.executions:
            try:
                # 创建新执行记录
                db_execution = Execution(**execution_data.model_dump())
                self.db.add(db_execution)
                self.db.flush()  # 获取ID但不提交
                
                created_items.append(db_execution.to_dict())
                
            except Exception as e:
                failed_items.append({
                    "pytest_case_id": getattr(execution_data, 'pytest_case_id', 'unknown'),
                    "error": str(e)
                })
        
        # 提交所有成功的记录
        if created_items:
            self.db.commit()
        else:
            self.db.rollback()
        
        return BatchCreateResponse(
            created_count=len(created_items),
            failed_count=len(failed_items),
            created_items=created_items,
            failed_items=failed_items
        )
    
    def query_executions(self, query_filter: QueryFilter) -> QueryResponse:
        """查询执行记录"""
        query = self.db.query(Execution)
        
        # 应用过滤条件
        if query_filter.filter:
            for key, value in query_filter.filter.items():
                if hasattr(Execution, key):
                    if isinstance(value, list):
                        query = query.filter(getattr(Execution, key).in_(value))
                    else:
                        query = query.filter(getattr(Execution, key) == value)
        
        # 获取总数
        total = query.count()
        
        # 应用排序
        if query_filter.sort:
            for field, direction in query_filter.sort.items():
                if hasattr(Execution, field):
                    attr = getattr(Execution, field)
                    if direction.lower() == 'desc':
                        query = query.order_by(attr.desc())
                    else:
                        query = query.order_by(attr.asc())
        
        # 应用分页
        if query_filter.page and query_filter.limit:
            offset = (query_filter.page - 1) * query_filter.limit
            query = query.offset(offset).limit(query_filter.limit)
        
        items = [item.to_dict() for item in query.all()]
        
        return QueryResponse(total=total, items=items)
    
    def update_execution(self, execution_id: int, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """更新执行记录"""
        db_execution = self.db.query(Execution).filter(Execution.id == execution_id).first()
        if not db_execution:
            return None
        
        # 过滤不允许更新的字段
        excluded_fields = {'id', 'created_at', 'updated_at'}
        filtered_updates = {
            k: v for k, v in updates.items() 
            if k not in excluded_fields
        }
        
        for key, value in filtered_updates.items():
            if hasattr(db_execution, key):
                setattr(db_execution, key, value)
        
        self.db.commit()
        self.db.refresh(db_execution)
        
        return db_execution.to_dict()
    
    def delete_execution(self, execution_id: int) -> bool:
        """删除执行记录"""
        db_execution = self.db.query(Execution).filter(Execution.id == execution_id).first()
        if not db_execution:
            return False
        
        self.db.delete(db_execution)
        self.db.commit()
        
        return True 

    def stats_executions(self) -> dict:
        """统计执行记录"""
        from datetime import datetime
        query = self.db.query(Execution)
        executions = query.all()
        total = len(executions)
        by_status = {}
        success_count = 0
        total_duration = 0.0
        duration_count = 0
        today_count = 0
        today = datetime.now().date()
        for item in executions:
            # 按状态统计
            if item.status:
                by_status[item.status] = by_status.get(item.status, 0) + 1
            # 成功率
            if item.status == 'passed':
                success_count += 1
            # 平均耗时
            if item.duration:
                total_duration += item.duration
                duration_count += 1
            # 今日执行
            if item.start_time and item.start_time.date() == today:
                today_count += 1
        success_rate = (success_count / total * 100) if total > 0 else 0.0
        avg_duration = (total_duration / duration_count) if duration_count > 0 else 0.0
        return {
            'total': total,
            'by_status': by_status,
            'success_rate': success_rate,
            'avg_duration': avg_duration,
            'today_count': today_count
        } 