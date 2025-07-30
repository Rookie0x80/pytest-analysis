from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, case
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
                if key == 'pytest_case_id':
                    # 用例ID模糊搜索
                    if value and value.strip():
                        query = query.filter(Execution.pytest_case_id.ilike(f'%{value.strip()}%'))
                elif key == 'task_name':
                    # 任务名称模糊搜索
                    if value and value.strip():
                        query = query.filter(Execution.task_name.ilike(f'%{value.strip()}%'))
                elif key == 'start_time_start':
                    # 开始时间范围 - 起始时间
                    if value:
                        query = query.filter(Execution.start_time >= value)
                elif key == 'start_time_end':
                    # 开始时间范围 - 结束时间（设置为当天结束时间）
                    if value:
                        end_datetime = f"{value} 23:59:59"
                        query = query.filter(Execution.start_time <= end_datetime)
                elif key == 'duration_min':
                    # 执行时长范围 - 最小值
                    if value is not None:
                        query = query.filter(Execution.duration >= value)
                elif key == 'duration_max':
                    # 执行时长范围 - 最大值
                    if value is not None:
                        query = query.filter(Execution.duration <= value)
                elif hasattr(Execution, key):
                    # 其他字段的精确匹配筛选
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
    
    def query_task_groups(self, query_filter: QueryFilter) -> Dict[str, Any]:
        """按任务分组查询执行记录"""
        # 基础查询，按task_name、report_url和devops_url分组
        query = self.db.query(
            Execution.task_name,
            Execution.report_url,
            Execution.devops_url,
            func.count(Execution.id).label('case_count'),
            func.min(Execution.start_time).label('start_time'),
            func.max(Execution.end_time).label('end_time'),
            func.sum(case((Execution.status == 'failed', 1), else_=0)).label('failed_count'),
            func.sum(case((Execution.status.in_(['passed', 'success']), 1), else_=0)).label('success_count')
        ).group_by(Execution.task_name, Execution.report_url, Execution.devops_url)
        
        # 应用过滤条件
        if query_filter.filter:
            for key, value in query_filter.filter.items():
                if key == 'task_name':
                    # 任务名称模糊搜索
                    if value and value.strip():
                        query = query.filter(Execution.task_name.ilike(f'%{value.strip()}%'))
                elif key == 'start_time_start':
                    # 开始时间范围 - 起始时间
                    if value:
                        query = query.filter(Execution.start_time >= value)
                elif key == 'start_time_end':
                    # 开始时间范围 - 结束时间（设置为当天结束时间）
                    if value:
                        end_datetime = f"{value} 23:59:59"
                        query = query.filter(Execution.start_time <= end_datetime)
                elif hasattr(Execution, key):
                    # 其他字段的精确匹配筛选
                    if isinstance(value, list):
                        query = query.filter(getattr(Execution, key).in_(value))
                    else:
                        query = query.filter(getattr(Execution, key) == value)
        
        # 获取总数（不分页）
        total_query = query.statement.alias()
        total = self.db.query(func.count()).select_from(total_query).scalar()
        
        # 应用排序
        if query_filter.sort:
            for field, direction in query_filter.sort.items():
                if field == 'task_name':
                    attr = Execution.task_name
                elif field == 'duration':
                    attr = func.sum(Execution.duration)
                elif field == 'case_count':
                    attr = func.count(Execution.id)
                elif field == 'start_time':
                    attr = func.min(Execution.start_time)
                elif field == 'end_time':
                    attr = func.max(Execution.end_time)
                elif field == 'failed_count':
                    attr = func.sum(case((Execution.status == 'failed', 1), else_=0))
                elif field == 'success_rate':
                    # 按成功率排序，需要计算表达式
                    success_count = func.sum(case((Execution.status.in_(['passed', 'success']), 1), else_=0))
                    total_count = func.count(Execution.id)
                    attr = success_count * 100.0 / total_count
                else:
                    continue
                    
                if direction.lower() == 'desc':
                    query = query.order_by(attr.desc())
                else:
                    query = query.order_by(attr.asc())
        else:
            # 默认按开始时间降序排列
            query = query.order_by(func.min(Execution.start_time).desc())
        
        # 应用分页
        if query_filter.page and query_filter.limit:
            offset = (query_filter.page - 1) * query_filter.limit
            query = query.offset(offset).limit(query_filter.limit)
        
        # 执行查询并处理结果
        results = query.all()
        items = []
        
        for result in results:
            success_rate = (result.success_count / result.case_count * 100) if result.case_count > 0 else 0.0
            items.append({
                'task_name': result.task_name,
                'report_url': result.report_url,
                'devops_url': result.devops_url,
                'case_count': result.case_count,
                'start_time': result.start_time,
                'end_time': result.end_time,
                'failed_count': result.failed_count or 0,
                'success_rate': round(success_rate, 2)
            })
        
        return {
            'total': total,
            'items': items
        }
    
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

    def stats_task_groups(self) -> dict:
        """统计任务分组信息"""
        from datetime import datetime
        
        # 获取所有任务分组统计（不分页）
        query = self.db.query(
            Execution.task_name,
            Execution.report_url,
            Execution.devops_url,
            func.count(Execution.id).label('case_count'),
            func.min(Execution.start_time).label('start_time'),
            func.max(Execution.end_time).label('end_time'),
            func.sum(case((Execution.status == 'failed', 1), else_=0)).label('failed_count'),
            func.sum(case((Execution.status.in_(['passed', 'success']), 1), else_=0)).label('success_count')
        ).group_by(Execution.task_name, Execution.report_url, Execution.devops_url)
        
        results = query.all()
        
        # 计算统计指标
        total_tasks = len(results)
        total_cases = sum(result.case_count for result in results)
        failed_tasks = sum(1 for result in results if result.failed_count > 0)
        
        # 计算平均成功率（基于任务级别）
        if total_tasks > 0:
            success_rates = []
            for result in results:
                if result.case_count > 0:
                    success_rate = (result.success_count / result.case_count) * 100
                    success_rates.append(success_rate)
            avg_success_rate = sum(success_rates) / len(success_rates) if success_rates else 0.0
        else:
            avg_success_rate = 0.0
        
        # 计算今日执行的任务数
        today = datetime.now().date()
        today_tasks = sum(1 for result in results 
                         if result.start_time and result.start_time.date() == today)
        
        # 计算平均任务执行时长
        total_duration = 0.0
        duration_count = 0
        for result in results:
            if result.start_time and result.end_time:
                duration = (result.end_time - result.start_time).total_seconds()
                total_duration += duration
                duration_count += 1
        
        avg_duration = (total_duration / duration_count) if duration_count > 0 else 0.0
        
        return {
            'total_tasks': total_tasks,
            'total_cases': total_cases,
            'avg_success_rate': round(avg_success_rate, 2),
            'failed_tasks': failed_tasks,
            'today_tasks': today_tasks,
            'avg_duration': round(avg_duration, 2)
        } 