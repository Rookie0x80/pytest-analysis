from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from ..models.pytest_case import PytestCase
from ..schemas.pytest_case import PytestCaseCreate, PytestCaseBatchCreate
from ..schemas.common import QueryFilter, BatchCreateResponse, QueryResponse


class PytestCaseService:
    """测试用例服务"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def create_cases(self, batch_data: PytestCaseBatchCreate) -> BatchCreateResponse:
        """批量创建测试用例"""
        created_items = []
        failed_items = []
        
        for case_data in batch_data.cases:
            try:
                # 检查是否已存在
                existing = self.db.query(PytestCase).filter(
                    PytestCase.case_id == case_data.case_id
                ).first()
                
                if existing:
                    failed_items.append({
                        "case_id": case_data.case_id,
                        "error": "Case already exists"
                    })
                    continue
                
                # 创建新用例
                db_case = PytestCase(**case_data.model_dump())
                self.db.add(db_case)
                self.db.flush()  # 获取ID但不提交
                
                created_items.append(db_case.to_dict())
                
            except Exception as e:
                failed_items.append({
                    "case_id": getattr(case_data, 'case_id', 'unknown'),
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
    
    def query_cases(self, query_filter: QueryFilter) -> QueryResponse:
        """查询测试用例"""
        query = self.db.query(PytestCase)
        
        # 应用过滤条件
        if query_filter.filter:
            for key, value in query_filter.filter.items():
                if hasattr(PytestCase, key):
                    if isinstance(value, list):
                        query = query.filter(getattr(PytestCase, key).in_(value))
                    else:
                        query = query.filter(getattr(PytestCase, key) == value)
        
        # 获取总数
        total = query.count()
        
        # 应用排序
        if query_filter.sort:
            for field, direction in query_filter.sort.items():
                if hasattr(PytestCase, field):
                    attr = getattr(PytestCase, field)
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
    
    def update_case(self, case_id: int, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """更新测试用例"""
        db_case = self.db.query(PytestCase).filter(PytestCase.id == case_id).first()
        if not db_case:
            return None
        
        # 过滤不允许更新的字段
        filtered_updates = {
            k: v for k, v in updates.items() 
            if k not in PytestCase.update_exclude_fields
        }
        
        for key, value in filtered_updates.items():
            if hasattr(db_case, key):
                setattr(db_case, key, value)
        
        self.db.commit()
        self.db.refresh(db_case)
        
        return db_case.to_dict()
    
    def delete_case(self, case_id: int) -> bool:
        """删除测试用例"""
        db_case = self.db.query(PytestCase).filter(PytestCase.id == case_id).first()
        if not db_case:
            return False
        
        self.db.delete(db_case)
        self.db.commit()
        
        return True 